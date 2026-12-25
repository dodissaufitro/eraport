<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\ReportCard;
use App\Models\ReportCardNote;
use App\Models\ReportCardSubject;
use App\Models\Role;
use App\Models\School;
use App\Models\Student;
use App\Models\StudentClassroom;
use App\Models\StudentExtracurricular;
use App\Models\User;
use App\Services\AuditService;
use chillerlan\QRCode\QRCode;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $schoolYear = $this->resolveActiveSchoolYear($schoolId);
        $search = $request->string('search')->toString();
        $classroomId = $request->string('classroom_id')->toString();
        $status = $request->string('status')->toString();

        $students = Student::where('school_id', $schoolId)
            ->with([
                'studentClassrooms' => fn ($q) => $q->when($schoolYear, fn ($sq) => $sq->where('school_year_id', $schoolYear->id))->with('classroom'),
                'parents',
            ])
            ->when($search, fn ($q) => $q->where(fn ($sub) => $sub
                ->where('name', 'like', "%{$search}%")
                ->orWhere('nis', 'like', "%{$search}%")
                ->orWhere('nisn', 'like', "%{$search}%")))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($classroomId !== '', fn ($q) => $q->whereHas('studentClassrooms', fn ($sc) => $sc
                ->where('classroom_id', $classroomId)
                ->when($schoolYear, fn ($sq) => $sq->where('school_year_id', $schoolYear->id))))
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString();

        $classrooms = Classroom::where('school_id', $schoolId)
            ->when($schoolYear, fn ($q) => $q->where('school_year_id', $schoolYear->id))
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level']);

        return Inertia::render('master/students/index', [
            'students' => $students,
            'classrooms' => $classrooms,
            'filters' => [
                'search' => $search,
                'classroom_id' => $classroomId,
                'status' => $status,
            ],
        ]);
    }

    public function show(Request $request, Student $student): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        $student->load([
            'studentClassrooms' => fn ($q) => $q->when($activeYear, fn ($sq) => $sq->where('school_year_id', $activeYear->id))->with('classroom'),
        ]);

        $grades = Grade::where('student_id', $student->id)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->with('subject:id,code,name,kkm')
            ->get();

        $attendance = Attendance::where('student_id', $student->id)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->first();

        $reportCard = ReportCard::where('student_id', $student->id)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->first();

        $note = ReportCardNote::where('student_id', $student->id)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->where('note_type', 'wali_kelas')
            ->latest('id')
            ->first();

        $present = $attendance?->present_days ?? 0;
        $totalDays = $present + ($attendance?->sick_days ?? 0) + ($attendance?->permission_days ?? 0) + ($attendance?->absent_days ?? 0);
        $attendancePct = $totalDays > 0 ? round(($present / $totalDays) * 100) : 100;

        return Inertia::render('master/students/show', [
            'student' => $student,
            'classroomName' => $student->studentClassrooms->first()?->classroom?->name ?? '-',
            'averageScore' => $grades->avg('final_score') ? round((float) $grades->avg('final_score'), 2) : 0,
            'attendancePct' => $attendancePct,
            'semesterName' => $activeSemester ? "Semester {$activeSemester->semester_number}" : 'Semester 1',
            'reportCard' => $reportCard ? [
                'id' => $reportCard->id,
                'status' => $reportCard->status,
            ] : null,
            'waliNote' => $note?->content ?? 'Siswa aktif dan berprestasi',
            'grades' => $grades,
        ]);
    }

    public function grades(Request $request, Student $student): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        $grades = Grade::where('student_id', $student->id)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->with(['student:id,nis,name', 'subject:id,code,name,kkm', 'classroom:id,name', 'details'])
            ->orderBy('subject_id')
            ->get();

        return Inertia::render('grading/student-grades', [
            'grades' => $grades,
            'activeSemester' => $activeSemester,
        ]);
    }

    public function reportCard(Request $request, Student $student): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $school = School::findOrFail($schoolId);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        $sc = StudentClassroom::where('student_id', $student->id)
            ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))
            ->with('classroom.homeroomTeacher')
            ->first();

        $classroom = $sc?->classroom ?? Classroom::where('school_id', $schoolId)->firstOrFail();

        $reportCard = ReportCard::where('student_id', $student->id)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->first();

        if (! $reportCard && $activeSemester && $activeYear) {
            $grades = Grade::where('student_id', $student->id)
                ->where('semester_id', $activeSemester->id)
                ->with('subject')
                ->get();

            $attendance = Attendance::where('student_id', $student->id)
                ->where('semester_id', $activeSemester->id)
                ->first();

            $avg = $grades->whereNotNull('final_score')->avg('final_score');

            $reportCard = ReportCard::create([
                'student_id' => $student->id,
                'classroom_id' => $classroom->id,
                'semester_id' => $activeSemester->id,
                'school_year_id' => $activeYear->id,
                'homeroom_teacher_id' => $classroom->homeroom_teacher_id,
                'homeroom_teacher_name' => $classroom->homeroomTeacher?->name,
                'homeroom_teacher_nip' => $classroom->homeroomTeacher?->nip,
                'principal_name' => $school->principal_name,
                'principal_nip' => $school->principal_nip,
                'average_score' => $avg !== null ? round((float) $avg, 2) : null,
                'sick_days' => $attendance?->sick_days ?? 0,
                'permission_days' => $attendance?->permission_days ?? 0,
                'absent_days' => $attendance?->absent_days ?? 0,
                'issued_place' => $activeSemester->report_place ?? $school->city ?? 'Jakarta',
                'issued_date' => $activeSemester->report_date ?? now()->toDateString(),
                'verification_code' => Str::upper(Str::random(12)),
                'status' => 'draft',
            ]);

            foreach ($grades as $g) {
                if (! $g->subject) {
                    continue;
                }
                ReportCardSubject::updateOrCreate(
                    ['report_card_id' => $reportCard->id, 'subject_id' => $g->subject_id],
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
        }

        $reportCard->load(['student', 'classroom.school', 'semester.schoolYear', 'subjects', 'approvals.actor:id,name']);

        $extracurriculars = StudentExtracurricular::where('student_id', $student->id)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->with('extracurricular:id,name')
            ->get();

        $waliNote = ReportCardNote::where('student_id', $student->id)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->where('note_type', 'wali_kelas')
            ->first();

        $verifyUrl = url('/verify/'.$reportCard->verification_code);
        $qrSvg = (new QRCode)->render($verifyUrl);

        return Inertia::render('report-cards/show', [
            'reportCard' => $reportCard,
            'school' => $school,
            'extracurriculars' => $extracurriculars,
            'waliNote' => $waliNote?->content ?? '',
            'qrSvg' => $qrSvg,
            'verifyUrl' => $verifyUrl,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $schoolYear = $this->resolveActiveSchoolYear($schoolId);

        $validated = $request->validate([
            'nis' => ['required', 'string', 'max:30'],
            'nisn' => ['nullable', 'string', 'max:20'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'birth_place' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date'],
            'religion' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'status' => ['required', 'in:aktif,lulus,pindah,keluar'],
            'classroom_id' => ['nullable', 'exists:classrooms,id'],
            'create_account' => ['boolean'],
        ]);

        DB::transaction(function () use ($schoolId, $schoolYear, $validated) {
            $userId = null;
            if (! empty($validated['create_account']) && ! empty($validated['email'])) {
                $user = User::firstOrCreate(
                    ['email' => $validated['email']],
                    [
                        'school_id' => $schoolId,
                        'name' => $validated['name'],
                        'phone' => $validated['phone'] ?? null,
                        'password' => Hash::make('password'),
                        'is_active' => true,
                    ]
                );
                $siswaRole = Role::where('name', 'siswa')->first();
                if ($siswaRole) {
                    $user->roles()->syncWithoutDetaching([$siswaRole->id]);
                }
                $userId = $user->id;
            }

            $classroomId = $validated['classroom_id'] ?? null;
            unset($validated['classroom_id'], $validated['create_account']);

            $student = Student::create(array_merge($validated, [
                'school_id' => $schoolId,
                'user_id' => $userId,
            ]));

            if ($classroomId && $schoolYear) {
                StudentClassroom::updateOrCreate(
                    ['student_id' => $student->id, 'school_year_id' => $schoolYear->id],
                    ['classroom_id' => $classroomId, 'status' => 'aktif']
                );
            }

            AuditService::log('student.created', $student);
        });

        return back()->with('success', 'Data siswa berhasil ditambahkan.');
    }

    public function update(Request $request, Student $student): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $schoolYear = $this->resolveActiveSchoolYear($schoolId);

        $validated = $request->validate([
            'nis' => ['required', 'string', 'max:30'],
            'nisn' => ['nullable', 'string', 'max:20'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'birth_place' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date'],
            'religion' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'status' => ['required', 'in:aktif,lulus,pindah,keluar'],
            'classroom_id' => ['nullable', 'exists:classrooms,id'],
        ]);

        $classroomId = $validated['classroom_id'] ?? null;
        unset($validated['classroom_id']);

        $student->update($validated);
        if ($student->user) {
            $student->user->update(['name' => $validated['name']]);
        }

        if ($classroomId && $schoolYear) {
            StudentClassroom::updateOrCreate(
                ['student_id' => $student->id, 'school_year_id' => $schoolYear->id],
                ['classroom_id' => $classroomId, 'status' => 'aktif']
            );
        }

        AuditService::log('student.updated', $student);

        return back()->with('success', 'Data siswa berhasil diperbarui.');
    }

    public function destroy(Student $student): RedirectResponse
    {
        $student->delete();
        AuditService::log('student.deleted', $student);

        return back()->with('success', 'Data siswa berhasil dihapus.');
    }

    public function downloadTemplate(): StreamedResponse
    {
        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $headers = ['NIS', 'NISN', 'Nama Lengkap', 'L/P', 'Tempat Lahir', 'Tanggal Lahir (YYYY-MM-DD)', 'Agama', 'Email', 'Nama Kelas'];
        $sheet->fromArray($headers, null, 'A1');
        $sheet->fromArray(['2025099', '0099999901', 'Bintang Pratama', 'L', 'Jakarta', '2009-05-12', 'Islam', 'bintang@siswa.sch.id', 'X-1'], null, 'A2');

        return response()->streamDownload(function () use ($spreadsheet) {
            (new Xlsx($spreadsheet))->save('php://output');
        }, 'template_import_siswa.xlsx');
    }

    public function import(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:5120']]);
        $schoolId = $this->resolveSchoolId($request);
        $schoolYear = $this->resolveActiveSchoolYear($schoolId);

        $spreadsheet = IOFactory::load($request->file('file')->getRealPath());
        $rows = $spreadsheet->getActiveSheet()->toArray();
        $imported = 0;

        DB::transaction(function () use ($rows, $schoolId, $schoolYear, &$imported) {
            foreach (array_slice($rows, 1) as $row) {
                $nis = trim((string) ($row[0] ?? ''));
                $name = trim((string) ($row[2] ?? ''));
                if ($nis === '' || $name === '') {
                    continue;
                }
                $student = Student::updateOrCreate(
                    ['school_id' => $schoolId, 'nis' => $nis],
                    [
                        'nisn' => trim((string) ($row[1] ?? '')) ?: null,
                        'name' => $name,
                        'gender' => strtoupper(trim((string) ($row[3] ?? 'L'))) === 'P' ? 'P' : 'L',
                        'birth_place' => trim((string) ($row[4] ?? '')) ?: null,
                        'birth_date' => trim((string) ($row[5] ?? '')) ?: null,
                        'religion' => trim((string) ($row[6] ?? '')) ?: 'Islam',
                        'email' => trim((string) ($row[7] ?? '')) ?: null,
                        'status' => 'aktif',
                    ]
                );

                $className = trim((string) ($row[8] ?? ''));
                if ($className !== '' && $schoolYear) {
                    $classroom = Classroom::where('school_id', $schoolId)
                        ->where('school_year_id', $schoolYear->id)
                        ->where('name', $className)
                        ->first();
                    if ($classroom) {
                        StudentClassroom::updateOrCreate(
                            ['student_id' => $student->id, 'school_year_id' => $schoolYear->id],
                            ['classroom_id' => $classroom->id, 'status' => 'aktif']
                        );
                    }
                }
                $imported++;
            }
        });

        return back()->with('success', "Berhasil mengimpor {$imported} data siswa.");
    }
}
