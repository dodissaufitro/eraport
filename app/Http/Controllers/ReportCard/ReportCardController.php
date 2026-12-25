<?php

namespace App\Http\Controllers\ReportCard;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\AppNotification;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\ReportCard;
use App\Models\ReportCardApproval;
use App\Models\ReportCardNote;
use App\Models\ReportCardSubject;
use App\Models\School;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentExtracurricular;
use App\Services\AuditService;
use Barryvdh\DomPDF\Facade\Pdf;
use chillerlan\QRCode\Output\QROutputInterface;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ReportCardController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        $semesters = Semester::whereHas('schoolYear', fn ($q) => $q->where('school_id', $schoolId))
            ->with('schoolYear:id,name')
            ->orderByDesc('id')
            ->get();

        $selectedSemesterId = $request->integer('semester_id') ?: ($activeSemester?->id ?? 0);
        $statusFilter = $request->string('status')->toString();
        $search = $request->string('search')->toString();

        // Siswa & Orang Tua view
        if ($user->hasRole(['siswa', 'orang_tua']) && ! $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah', 'wali_kelas', 'guru_mapel'])) {
            $studentIds = [];
            if ($user->student) {
                $studentIds[] = $user->student->id;
            }
            if ($user->parentProfile) {
                $studentIds = array_merge($studentIds, $user->parentProfile->students()->pluck('students.id')->toArray());
            }

            $reportCards = ReportCard::whereIn('student_id', $studentIds)
                ->whereIn('status', ['disahkan', 'diterbitkan'])
                ->with(['student:id,nis,nisn,name', 'classroom:id,name', 'semester.schoolYear'])
                ->orderByDesc('semester_id')
                ->get();

            return Inertia::render('report-cards/index', [
                'isStudentView' => true,
                'reportCards' => $reportCards,
                'classrooms' => [],
                'semesters' => $semesters,
                'filters' => [
                    'semester_id' => $selectedSemesterId,
                    'classroom_id' => 0,
                    'status' => $statusFilter,
                    'search' => $search,
                ],
            ]);
        }

        $classroomQuery = Classroom::where('school_id', $schoolId)
            ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))
            ->orderBy('name');

        if ($user->hasRole('wali_kelas') && ! $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah']) && $user->teacher) {
            $classroomQuery->where('homeroom_teacher_id', $user->teacher->id);
        }

        $classrooms = $classroomQuery->get(['id', 'name', 'grade_level']);
        $selectedClassroomId = $request->integer('classroom_id') ?: 0;

        $query = ReportCard::query()
            ->when($selectedSemesterId, fn ($q) => $q->where('semester_id', $selectedSemesterId))
            ->when($selectedClassroomId, fn ($q) => $q->where('classroom_id', $selectedClassroomId))
            ->when($statusFilter !== '', fn ($q) => $q->where('status', $statusFilter))
            ->when($search, fn ($q) => $q->whereHas('student', fn ($sq) => $sq
                ->where('name', 'like', "%{$search}%")
                ->orWhere('nis', 'like', "%{$search}%")))
            ->with(['student:id,nis,nisn,name', 'classroom:id,name', 'semester.schoolYear']);

        if ($user->hasRole('wali_kelas') && ! $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah'])) {
            $allowedClassroomIds = $classrooms->pluck('id')->toArray();
            $query->whereIn('classroom_id', $allowedClassroomIds);
        }

        $reportCards = $query->orderBy('classroom_id')->orderBy('class_rank')->paginate(15)->withQueryString();

        return Inertia::render('report-cards/index', [
            'isStudentView' => false,
            'reportCards' => $reportCards,
            'classrooms' => $classrooms,
            'semesters' => $semesters,
            'filters' => [
                'semester_id' => $selectedSemesterId,
                'classroom_id' => $selectedClassroomId,
                'status' => $statusFilter,
                'search' => $search,
            ],
        ]);
    }

    public function generateClass(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $school = School::findOrFail($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        $validated = $request->validate([
            'classroom_id' => ['required', 'exists:classrooms,id'],
            'semester_id' => ['nullable', 'exists:semesters,id'],
        ]);

        $semester = ! empty($validated['semester_id'])
            ? Semester::with('schoolYear')->findOrFail($validated['semester_id'])
            : $activeSemester;

        if (! $semester) {
            return back()->with('error', 'Semester aktif tidak ditemukan.');
        }

        $classroom = Classroom::with('homeroomTeacher')->findOrFail($validated['classroom_id']);
        $students = Student::whereHas('studentClassrooms', fn ($q) => $q
            ->where('classroom_id', $classroom->id)
            ->where('school_year_id', $classroom->school_year_id))
            ->orderBy('name')
            ->get();

        $generatedCount = 0;

        DB::transaction(function () use ($students, $classroom, $semester, $school, &$generatedCount) {
            $averages = [];

            foreach ($students as $student) {
                $existing = ReportCard::where('student_id', $student->id)
                    ->where('classroom_id', $classroom->id)
                    ->where('semester_id', $semester->id)
                    ->first();

                if ($existing && $existing->is_locked) {
                    $averages[$student->id] = $existing->average_score ?? 0;

                    continue;
                }

                $grades = Grade::where('student_id', $student->id)
                    ->where('classroom_id', $classroom->id)
                    ->where('semester_id', $semester->id)
                    ->with('subject')
                    ->get();

                $attendance = Attendance::where('student_id', $student->id)
                    ->where('classroom_id', $classroom->id)
                    ->where('semester_id', $semester->id)
                    ->first();

                $avg = $grades->whereNotNull('final_score')->avg('final_score');
                $avgRounded = $avg !== null ? round((float) $avg, 2) : null;
                $averages[$student->id] = $avgRounded ?? 0;

                $rc = ReportCard::updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'classroom_id' => $classroom->id,
                        'semester_id' => $semester->id,
                    ],
                    [
                        'school_year_id' => $classroom->school_year_id,
                        'homeroom_teacher_id' => $classroom->homeroom_teacher_id,
                        'homeroom_teacher_name' => $classroom->homeroomTeacher?->name,
                        'homeroom_teacher_nip' => $classroom->homeroomTeacher?->nip,
                        'principal_name' => $school->principal_name,
                        'principal_nip' => $school->principal_nip,
                        'average_score' => $avgRounded,
                        'sick_days' => $attendance?->sick_days ?? 0,
                        'permission_days' => $attendance?->permission_days ?? 0,
                        'absent_days' => $attendance?->absent_days ?? 0,
                        'issued_place' => $semester->report_place ?? $school->city ?? 'Jakarta',
                        'issued_date' => $semester->report_date ?? now()->toDateString(),
                        'verification_code' => $existing?->verification_code ?? Str::upper(Str::random(12)),
                        'status' => $existing?->status ?? 'draft',
                    ]
                );

                foreach ($grades as $g) {
                    if (! $g->subject) {
                        continue;
                    }
                    ReportCardSubject::updateOrCreate(
                        ['report_card_id' => $rc->id, 'subject_id' => $g->subject_id],
                        [
                            'subject_name' => $g->subject->name,
                            'subject_category' => $g->subject->category,
                            'kkm' => $g->subject->kkm,
                            'final_score' => $g->final_score,
                            'predicate' => $g->predicate,
                            'description' => $g->description,
                            'sort_order' => $g->subject->sort_order,
                        ]
                    );
                }

                $generatedCount++;
            }

            // Update class ranks
            arsort($averages);
            $rank = 1;
            foreach ($averages as $studentId => $score) {
                ReportCard::where('student_id', $studentId)
                    ->where('classroom_id', $classroom->id)
                    ->where('semester_id', $semester->id)
                    ->update(['class_rank' => $rank]);
                $rank++;
            }
        });

        AuditService::log('report_card.class_generated', $classroom, null, ['generated' => $generatedCount]);

        return back()->with('success', "Berhasil memproses {$generatedCount} rapor siswa kelas {$classroom->name}.");
    }

    public function show(Request $request, ReportCard $reportCard): Response
    {
        $this->authorizeReportCardView($request, $reportCard);
        $data = $this->loadReportCardPayload($reportCard);

        return Inertia::render('report-cards/show', $data);
    }

    public function updateDetails(Request $request, ReportCard $reportCard): RedirectResponse
    {
        if ($reportCard->is_locked) {
            return back()->with('error', 'Rapor sudah disahkan dan terkunci. Ajukan revisi resmi ke Kepala Sekolah untuk mengubah.');
        }

        $validated = $request->validate([
            'promotion_status' => ['required', 'in:belum_ditentukan,naik_kelas,tinggal_kelas,lulus'],
            'achievements' => ['nullable', 'string', 'max:2000'],
            'wali_note' => ['nullable', 'string', 'max:2000'],
        ]);

        $reportCard->update([
            'promotion_status' => $validated['promotion_status'],
            'achievements' => $validated['achievements'] ?? null,
        ]);

        if (! empty($validated['wali_note'])) {
            ReportCardNote::updateOrCreate(
                [
                    'student_id' => $reportCard->student_id,
                    'classroom_id' => $reportCard->classroom_id,
                    'semester_id' => $reportCard->semester_id,
                    'note_type' => 'wali_kelas',
                ],
                [
                    'report_card_id' => $reportCard->id,
                    'author_id' => $request->user()->id,
                    'content' => $validated['wali_note'],
                ]
            );
        }

        return back()->with('success', 'Detail rapor berhasil diperbarui.');
    }

    public function transition(Request $request, ReportCard $reportCard): RedirectResponse
    {
        $user = $request->user();
        $validated = $request->validate([
            'action' => ['required', 'in:submit,approve,publish,reopen'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $action = $validated['action'];

        if (in_array($action, ['approve', 'publish', 'reopen'], true) && ! $user->hasRole(['super_admin', 'kepala_sekolah'])) {
            abort(403, 'Hanya Kepala Sekolah yang dapat melakukan pengesahan atau pembukaan revisi rapor.');
        }

        if ($action === 'reopen' && empty(trim((string) ($validated['notes'] ?? '')))) {
            return back()->with('error', 'Alasan revisi resmi wajib diisi saat membuka rapor yang sudah disahkan.');
        }

        DB::transaction(function () use ($reportCard, $action, $user, $validated) {
            if ($action === 'submit') {
                $reportCard->update(['status' => 'pemeriksaan']);
            } elseif ($action === 'approve') {
                $reportCard->update([
                    'status' => 'disahkan',
                    'is_locked' => true,
                    'approved_by' => $user->id,
                    'approved_at' => now(),
                ]);
            } elseif ($action === 'publish') {
                $reportCard->update([
                    'status' => 'diterbitkan',
                    'is_locked' => true,
                    'approved_by' => $reportCard->approved_by ?? $user->id,
                    'approved_at' => $reportCard->approved_at ?? now(),
                    'published_at' => now(),
                ]);

                if ($reportCard->student?->user_id) {
                    AppNotification::create([
                        'user_id' => $reportCard->student->user_id,
                        'title' => 'Rapor Digital Telah Diterbitkan',
                        'message' => 'Rapor semester Anda telah disahkan dan siap dilihat/diunduh.',
                        'type' => 'success',
                        'link' => '/report-cards/'.$reportCard->id,
                    ]);
                }
            } elseif ($action === 'reopen') {
                $reportCard->update([
                    'status' => 'draft',
                    'is_locked' => false,
                    'revision_reason' => $validated['notes'],
                ]);
            }

            ReportCardApproval::create([
                'report_card_id' => $reportCard->id,
                'action' => $action,
                'acted_by' => $user->id,
                'notes' => $validated['notes'] ?? null,
                'acted_at' => now(),
            ]);

            AuditService::log("report_card.{$action}", $reportCard, null, ['notes' => $validated['notes'] ?? null]);
        });

        return back()->with('success', 'Status rapor berhasil diperbarui.');
    }

    public function downloadPdf(Request $request, ReportCard $reportCard): HttpResponse
    {
        $this->authorizeReportCardView($request, $reportCard);
        $data = $this->loadReportCardPayload($reportCard);

        $pdf = Pdf::loadView('pdf.report-card', [
            'items' => [$data],
        ])->setPaper('a4', 'portrait');

        $filename = 'Rapor_'.$reportCard->student->nis.'_'.Str::slug($reportCard->student->name).'.pdf';

        return $pdf->download($filename);
    }

    public function downloadClassPdf(Request $request): HttpResponse
    {
        $classroomId = $request->integer('classroom_id');
        $semesterId = $request->integer('semester_id');

        $reportCards = ReportCard::where('classroom_id', $classroomId)
            ->when($semesterId, fn ($q) => $q->where('semester_id', $semesterId))
            ->orderBy('class_rank')
            ->get();

        $items = $reportCards->map(fn ($rc) => $this->loadReportCardPayload($rc))->all();
        $classroom = Classroom::findOrFail($classroomId);

        $pdf = Pdf::loadView('pdf.report-card', [
            'items' => $items,
        ])->setPaper('a4', 'portrait');

        return $pdf->download('Rapor_Kelas_'.Str::slug($classroom->name).'.pdf');
    }

    public function verify(string $code): Response
    {
        $reportCard = ReportCard::where('verification_code', $code)
            ->with(['student:id,nis,nisn,name', 'classroom.school', 'semester.schoolYear'])
            ->first();

        return Inertia::render('report-cards/verify', [
            'valid' => (bool) $reportCard && in_array($reportCard->status, ['disahkan', 'diterbitkan'], true),
            'code' => $code,
            'reportCard' => $reportCard,
        ]);
    }

    private function loadReportCardPayload(ReportCard $reportCard): array
    {
        $reportCard->load([
            'student',
            'classroom.school',
            'semester.schoolYear',
            'subjects',
            'approvals.actor:id,name',
        ]);

        $extracurriculars = StudentExtracurricular::where('student_id', $reportCard->student_id)
            ->where('semester_id', $reportCard->semester_id)
            ->with('extracurricular:id,name')
            ->get();

        $waliNote = ReportCardNote::where('student_id', $reportCard->student_id)
            ->where('semester_id', $reportCard->semester_id)
            ->where('note_type', 'wali_kelas')
            ->first();

        $verifyUrl = url('/verify/'.$reportCard->verification_code);
        $qrSvg = (new QRCode)->render($verifyUrl);

        return [
            'reportCard' => $reportCard,
            'school' => $reportCard->classroom->school,
            'extracurriculars' => $extracurriculars,
            'waliNote' => $waliNote?->content ?? '',
            'qrSvg' => $qrSvg,
            'verifyUrl' => $verifyUrl,
        ];
    }

    private function authorizeReportCardView(Request $request, ReportCard $reportCard): void
    {
        $user = $request->user();
        if ($user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah', 'wali_kelas', 'guru_mapel'])) {
            return;
        }

        if ($user->hasRole('siswa') && $user->student?->id === $reportCard->student_id) {
            if (! in_array($reportCard->status, ['disahkan', 'diterbitkan'], true)) {
                abort(403, 'Rapor belum disahkan atau diterbitkan.');
            }

            return;
        }

        if ($user->hasRole('orang_tua') && $user->parentProfile) {
            $childIds = $user->parentProfile->students()->pluck('students.id')->toArray();
            if (in_array($reportCard->student_id, $childIds, true) && in_array($reportCard->status, ['disahkan', 'diterbitkan'], true)) {
                return;
            }
        }

        abort(403, 'Anda tidak berhak mengakses rapor ini.');
    }
}
