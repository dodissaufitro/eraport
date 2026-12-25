<?php

namespace App\Http\Controllers\Grading;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\GradeComponent;
use App\Models\GradeDetail;
use App\Models\ReportCard;
use App\Models\Student;
use App\Models\Subject;
use App\Models\TeacherSubject;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class GradeController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        // Student / Parent Read-Only Grades View
        if ($user->hasRole(['siswa', 'orang_tua']) && ! $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah', 'guru_mapel', 'wali_kelas'])) {
            $studentIds = [];
            if ($user->student) {
                $studentIds[] = $user->student->id;
            }
            if ($user->parentProfile) {
                $studentIds = array_merge($studentIds, $user->parentProfile->students()->pluck('students.id')->toArray());
            }

            $grades = Grade::whereIn('student_id', $studentIds)
                ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                ->with(['student:id,nis,name', 'subject:id,code,name,kkm', 'classroom:id,name', 'details'])
                ->orderBy('subject_id')
                ->get();

            return Inertia::render('grading/student-grades', [
                'grades' => $grades,
                'activeSemester' => $activeSemester,
            ]);
        }

        // Teacher / Admin / Kepsek Grade Input View
        $isFullAccess = $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah']);

        $assignmentsQuery = TeacherSubject::with(['classroom:id,name,grade_level', 'subject:id,code,name,kkm', 'teacher:id,name'])
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id));

        if (! $isFullAccess && $user->teacher) {
            $assignmentsQuery->where('teacher_id', $user->teacher->id);
        }

        $assignments = $assignmentsQuery->get();

        $classrooms = $isFullAccess
            ? Classroom::where('school_id', $schoolId)->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))->orderBy('name')->get(['id', 'name', 'grade_level'])
            : $assignments->pluck('classroom')->unique('id')->values();

        $selectedClassroomId = $request->integer('classroom_id') ?: ($classrooms->first()?->id ?? 0);

        $subjects = $isFullAccess
            ? Subject::where('school_id', $schoolId)->where('is_active', true)->orderBy('sort_order')->get(['id', 'code', 'name', 'kkm'])
            : $assignments->where('classroom_id', $selectedClassroomId)->pluck('subject')->unique('id')->values();

        $selectedSubjectId = $request->integer('subject_id') ?: ($subjects->first()?->id ?? 0);

        $components = $this->getComponentsFor($schoolId, $selectedSubjectId ?: null, $activeSemester?->id);

        $rows = [];
        $isLocked = false;

        if ($selectedClassroomId && $selectedSubjectId && $activeSemester && $activeYear) {
            $students = Student::whereHas('studentClassrooms', fn ($q) => $q
                ->where('classroom_id', $selectedClassroomId)
                ->where('school_year_id', $activeYear->id))
                ->orderBy('name')
                ->get(['id', 'nis', 'nisn', 'name']);

            $grades = Grade::where('classroom_id', $selectedClassroomId)
                ->where('subject_id', $selectedSubjectId)
                ->where('semester_id', $activeSemester->id)
                ->with('details')
                ->get()
                ->keyBy('student_id');

            $lockedStudentIds = ReportCard::where('classroom_id', $selectedClassroomId)
                ->where('semester_id', $activeSemester->id)
                ->where('is_locked', true)
                ->pluck('student_id')
                ->toArray();

            $isLocked = count($lockedStudentIds) > 0 && count($lockedStudentIds) === $students->count();

            $rows = $students->map(function ($student) use ($grades, $components, $lockedStudentIds) {
                $grade = $grades->get($student->id);
                $scores = [];
                foreach ($components as $comp) {
                    $detail = $grade?->details->firstWhere('grade_component_id', $comp->id);
                    $scores[$comp->code] = $detail?->score;
                }

                return [
                    'student_id' => $student->id,
                    'nis' => $student->nis,
                    'name' => $student->name,
                    'scores' => $scores,
                    'remedial_score' => $grade?->remedial_score,
                    'enrichment_score' => $grade?->enrichment_score,
                    'final_score' => $grade?->final_score,
                    'predicate' => $grade?->predicate,
                    'description' => $grade?->description ?? '',
                    'status' => $grade?->status ?? 'draft',
                    'is_locked' => in_array($student->id, $lockedStudentIds, true),
                ];
            })->values();
        }

        return Inertia::render('grading/index', [
            'classrooms' => $classrooms,
            'subjects' => $subjects,
            'selectedClassroomId' => $selectedClassroomId,
            'selectedSubjectId' => $selectedSubjectId,
            'components' => $components,
            'rows' => $rows,
            'isLocked' => $isLocked,
            'activeSemester' => $activeSemester,
        ]);
    }

    public function storeBulk(Request $request): RedirectResponse
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        if (! $activeSemester) {
            return back()->with('error', 'Semester aktif tidak ditemukan.');
        }

        $validated = $request->validate([
            'classroom_id' => ['required', 'exists:classrooms,id'],
            'subject_id' => ['required', 'exists:subjects,id'],
            'status' => ['required', 'in:draft,final'],
            'records' => ['required', 'array'],
            'records.*.student_id' => ['required', 'exists:students,id'],
            'records.*.scores' => ['array'],
            'records.*.remedial_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'records.*.enrichment_score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'records.*.description' => ['nullable', 'string', 'max:2000'],
        ]);

        // Authorization check for Guru Mapel
        if (! $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah'])) {
            $teacherId = $user->teacher?->id;
            $allowed = TeacherSubject::where('teacher_id', $teacherId)
                ->where('classroom_id', $validated['classroom_id'])
                ->where('subject_id', $validated['subject_id'])
                ->where('semester_id', $activeSemester->id)
                ->exists();

            if (! $allowed) {
                abort(403, 'Anda tidak ditugaskan mengampu mata pelajaran ini di kelas tersebut.');
            }
        }

        $subject = Subject::findOrFail($validated['subject_id']);
        $components = $this->getComponentsFor($schoolId, $subject->id, $activeSemester->id);
        $teacherId = $user->teacher?->id;

        DB::transaction(function () use ($validated, $activeSemester, $subject, $components, $teacherId) {
            foreach ($validated['records'] as $rec) {
                $isLocked = ReportCard::where('student_id', $rec['student_id'])
                    ->where('classroom_id', $validated['classroom_id'])
                    ->where('semester_id', $activeSemester->id)
                    ->where('is_locked', true)
                    ->exists();

                if ($isLocked) {
                    continue;
                }

                $scores = $rec['scores'] ?? [];
                $finalScore = $this->calculateFinalScore($components, $scores, $rec['remedial_score'] ?? null, $subject->kkm);
                $predicate = $this->calculatePredicate($finalScore, $subject->kkm);
                $description = trim((string) ($rec['description'] ?? ''));

                if ($description === '' && $finalScore !== null) {
                    $description = $this->generateDefaultDescription($subject->name, $predicate);
                }

                $grade = Grade::updateOrCreate(
                    [
                        'student_id' => $rec['student_id'],
                        'subject_id' => $subject->id,
                        'classroom_id' => $validated['classroom_id'],
                        'semester_id' => $activeSemester->id,
                    ],
                    [
                        'teacher_id' => $teacherId,
                        'final_score' => $finalScore,
                        'predicate' => $predicate,
                        'description' => $description,
                        'remedial_score' => $rec['remedial_score'] ?? null,
                        'enrichment_score' => $rec['enrichment_score'] ?? null,
                        'status' => $validated['status'],
                        'finalized_at' => $validated['status'] === 'final' ? now() : null,
                    ]
                );

                foreach ($components as $comp) {
                    $val = $scores[$comp->code] ?? null;
                    $val = ($val === '' || $val === null) ? null : max(0, min(100, (float) $val));

                    GradeDetail::updateOrCreate(
                        ['grade_id' => $grade->id, 'grade_component_id' => $comp->id],
                        ['component_code' => $comp->code, 'score' => $val]
                    );
                }
            }
        });

        AuditService::log('grades.bulk_saved', null, null, [
            'classroom_id' => $validated['classroom_id'],
            'subject_id' => $validated['subject_id'],
            'status' => $validated['status'],
            'count' => count($validated['records']),
        ]);

        return back()->with('success', $validated['status'] === 'final' ? 'Nilai berhasil difinalisasi.' : 'Draft nilai berhasil disimpan.');
    }

    public function updateWeights(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $validated = $request->validate([
            'subject_id' => ['nullable', 'exists:subjects,id'],
            'components' => ['required', 'array', 'min:1'],
            'components.*.code' => ['required', 'string', 'max:30'],
            'components.*.name' => ['required', 'string', 'max:100'],
            'components.*.weight' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $totalWeight = collect($validated['components'])->sum('weight');
        if (abs($totalWeight - 100) > 0.01) {
            return back()->with('error', "Total bobot harus 100% (saat ini {$totalWeight}%).");
        }

        foreach ($validated['components'] as $idx => $comp) {
            GradeComponent::updateOrCreate(
                [
                    'school_id' => $schoolId,
                    'subject_id' => $validated['subject_id'] ?? null,
                    'semester_id' => null,
                    'code' => $comp['code'],
                ],
                [
                    'name' => $comp['name'],
                    'weight' => $comp['weight'],
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ]
            );
        }

        AuditService::log('grade_components.updated', null, null, $validated);

        return back()->with('success', 'Konfigurasi bobot nilai berhasil disimpan.');
    }

    public function exportExcel(Request $request): StreamedResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);
        $classroomId = $request->integer('classroom_id');
        $subjectId = $request->integer('subject_id');

        $classroom = Classroom::findOrFail($classroomId);
        $subject = Subject::findOrFail($subjectId);
        $components = $this->getComponentsFor($schoolId, $subject->id, $activeSemester?->id);

        $students = Student::whereHas('studentClassrooms', fn ($q) => $q
            ->where('classroom_id', $classroomId)
            ->when($activeYear, fn ($sq) => $sq->where('school_year_id', $activeYear->id)))
            ->orderBy('name')
            ->get();

        $grades = Grade::where('classroom_id', $classroomId)
            ->where('subject_id', $subjectId)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->with('details')
            ->get()
            ->keyBy('student_id');

        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();

        $headers = ['NIS', 'Nama Siswa'];
        foreach ($components as $c) {
            $headers[] = $c->name.' ('.$c->weight.'%)';
        }
        $headers = array_merge($headers, ['Remedial', 'Pengayaan', 'Nilai Akhir', 'Predikat', 'Deskripsi Capaian']);
        $sheet->fromArray($headers, null, 'A1');

        $rowNum = 2;
        foreach ($students as $student) {
            $grade = $grades->get($student->id);
            $row = [$student->nis, $student->name];
            foreach ($components as $c) {
                $detail = $grade?->details->firstWhere('grade_component_id', $c->id);
                $row[] = $detail?->score ?? '';
            }
            $row[] = $grade?->remedial_score ?? '';
            $row[] = $grade?->enrichment_score ?? '';
            $row[] = $grade?->final_score ?? '';
            $row[] = $grade?->predicate ?? '';
            $row[] = $grade?->description ?? '';
            $sheet->fromArray($row, null, 'A'.$rowNum);
            $rowNum++;
        }

        $filename = 'nilai_'.$classroom->name.'_'.$subject->code.'.xlsx';

        return response()->streamDownload(function () use ($spreadsheet) {
            (new Xlsx($spreadsheet))->save('php://output');
        }, $filename);
    }

    public function importExcel(Request $request): RedirectResponse
    {
        $request->validate([
            'classroom_id' => ['required', 'exists:classrooms,id'],
            'subject_id' => ['required', 'exists:subjects,id'],
            'file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:5120'],
        ]);

        $schoolId = $this->resolveSchoolId($request);
        $activeSemester = $this->resolveActiveSemester($schoolId);
        if (! $activeSemester) {
            return back()->with('error', 'Semester aktif tidak ditemukan.');
        }

        $subject = Subject::findOrFail($request->integer('subject_id'));
        $components = $this->getComponentsFor($schoolId, $subject->id, $activeSemester->id);
        $rows = IOFactory::load($request->file('file')->getRealPath())->getActiveSheet()->toArray();

        $imported = 0;
        $teacherId = $request->user()->teacher?->id;

        DB::transaction(function () use ($rows, $schoolId, $request, $subject, $components, $activeSemester, $teacherId, &$imported) {
            foreach (array_slice($rows, 1) as $row) {
                $nis = trim((string) ($row[0] ?? ''));
                if ($nis === '') {
                    continue;
                }
                $student = Student::where('school_id', $schoolId)->where('nis', $nis)->first();
                if (! $student) {
                    continue;
                }

                $scores = [];
                $colIdx = 2;
                foreach ($components as $c) {
                    $val = $row[$colIdx] ?? null;
                    $scores[$c->code] = ($val !== null && $val !== '') ? (float) $val : null;
                    $colIdx++;
                }

                $remedial = ($row[$colIdx] ?? '') !== '' ? (float) $row[$colIdx] : null;
                $enrichment = ($row[$colIdx + 1] ?? '') !== '' ? (float) $row[$colIdx + 1] : null;
                $description = trim((string) ($row[$colIdx + 4] ?? ''));

                $finalScore = $this->calculateFinalScore($components, $scores, $remedial, $subject->kkm);
                $predicate = $this->calculatePredicate($finalScore, $subject->kkm);
                if ($description === '' && $finalScore !== null) {
                    $description = $this->generateDefaultDescription($subject->name, $predicate);
                }

                $grade = Grade::updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'subject_id' => $subject->id,
                        'classroom_id' => $request->integer('classroom_id'),
                        'semester_id' => $activeSemester->id,
                    ],
                    [
                        'teacher_id' => $teacherId,
                        'final_score' => $finalScore,
                        'predicate' => $predicate,
                        'description' => $description,
                        'remedial_score' => $remedial,
                        'enrichment_score' => $enrichment,
                        'status' => 'draft',
                    ]
                );

                foreach ($components as $c) {
                    GradeDetail::updateOrCreate(
                        ['grade_id' => $grade->id, 'grade_component_id' => $c->id],
                        ['component_code' => $c->code, 'score' => $scores[$c->code]]
                    );
                }
                $imported++;
            }
        });

        return back()->with('success', "Berhasil mengimpor {$imported} nilai siswa dari Excel.");
    }

    private function getComponentsFor(int $schoolId, ?int $subjectId, ?int $semesterId)
    {
        if ($subjectId) {
            $subjectSpecific = GradeComponent::where('school_id', $schoolId)
                ->where('subject_id', $subjectId)
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->get();

            if ($subjectSpecific->isNotEmpty()) {
                return $subjectSpecific;
            }
        }

        return GradeComponent::where('school_id', $schoolId)
            ->whereNull('subject_id')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();
    }

    private function calculateFinalScore($components, array $scores, ?float $remedial, int $kkm): ?float
    {
        $totalWeighted = 0.0;
        $totalWeightUsed = 0.0;

        foreach ($components as $comp) {
            $val = $scores[$comp->code] ?? null;
            if ($val !== null && $val !== '') {
                $totalWeighted += ((float) $val) * ((float) $comp->weight);
                $totalWeightUsed += (float) $comp->weight;
            }
        }

        if ($totalWeightUsed <= 0) {
            return $remedial !== null ? round($remedial, 2) : null;
        }

        $baseScore = $totalWeighted / $totalWeightUsed;

        if ($remedial !== null && $remedial > $baseScore) {
            $baseScore = min($remedial, max($kkm, $baseScore));
        }

        return round($baseScore, 2);
    }

    private function calculatePredicate(?float $score, int $kkm): ?string
    {
        if ($score === null) {
            return null;
        }
        if ($score >= 90) {
            return 'A';
        }
        if ($score >= 80) {
            return 'B';
        }
        if ($score >= $kkm) {
            return 'C';
        }

        return 'D';
    }

    private function generateDefaultDescription(string $subjectName, ?string $predicate): string
    {
        return match ($predicate) {
            'A' => "Menunjukkan penguasaan yang sangat baik dalam seluruh capaian pembelajaran mata pelajaran {$subjectName}.",
            'B' => "Menunjukkan penguasaan yang baik dalam capaian pembelajaran mata pelajaran {$subjectName}.",
            'C' => "Menunjukkan penguasaan yang cukup dalam mata pelajaran {$subjectName}, perlu penguatan pada beberapa materi.",
            default => "Perlu bimbingan dan pendampingan lebih lanjut untuk mencapai ketuntasan pada mata pelajaran {$subjectName}.",
        };
    }
}
