<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\Extracurricular;
use App\Models\Grade;
use App\Models\ReportCardNote;
use App\Models\Student;
use App\Models\StudentExtracurricular;
use App\Models\Subject;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeroomController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        $classroomQuery = Classroom::where('school_id', $schoolId)
            ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))
            ->orderBy('name');

        if ($user->hasRole('wali_kelas') && ! $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah']) && $user->teacher) {
            $classroomQuery->where('homeroom_teacher_id', $user->teacher->id);
        }

        $classrooms = $classroomQuery->get(['id', 'name', 'grade_level']);
        $selectedClassroomId = $request->integer('classroom_id') ?: ($classrooms->first()?->id ?? 0);

        $students = collect();
        $subjects = Subject::where('school_id', $schoolId)->where('is_active', true)->orderBy('sort_order')->get(['id', 'code', 'name', 'kkm']);
        $gradeMatrix = [];
        $notes = collect();
        $studentExtras = collect();

        if ($selectedClassroomId && $activeSemester && $activeYear) {
            $students = Student::whereHas('studentClassrooms', fn ($q) => $q
                ->where('classroom_id', $selectedClassroomId)
                ->where('school_year_id', $activeYear->id))
                ->orderBy('name')
                ->get(['id', 'nis', 'nisn', 'name']);

            $grades = Grade::where('classroom_id', $selectedClassroomId)
                ->where('semester_id', $activeSemester->id)
                ->get();

            foreach ($grades as $g) {
                $gradeMatrix[$g->student_id][$g->subject_id] = [
                    'final_score' => $g->final_score,
                    'predicate' => $g->predicate,
                    'status' => $g->status,
                ];
            }

            $notes = ReportCardNote::where('classroom_id', $selectedClassroomId)
                ->where('semester_id', $activeSemester->id)
                ->with('author:id,name')
                ->get()
                ->groupBy('student_id');

            $studentExtras = StudentExtracurricular::where('classroom_id', $selectedClassroomId)
                ->where('semester_id', $activeSemester->id)
                ->with('extracurricular:id,name')
                ->get()
                ->groupBy('student_id');
        }

        return Inertia::render('academic/homeroom/index', [
            'classrooms' => $classrooms,
            'selectedClassroomId' => $selectedClassroomId,
            'students' => $students,
            'subjects' => $subjects,
            'gradeMatrix' => $gradeMatrix,
            'notesByStudent' => $notes,
            'extrasByStudent' => $studentExtras,
            'extracurriculars' => Extracurricular::where('school_id', $schoolId)->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'activeSemester' => $activeSemester,
        ]);
    }

    public function saveNote(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $activeSemester = $this->resolveActiveSemester($schoolId);
        if (! $activeSemester) {
            return back()->with('error', 'Semester aktif tidak ditemukan.');
        }

        $validated = $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'classroom_id' => ['required', 'exists:classrooms,id'],
            'note_type' => ['required', 'in:wali_kelas,guru,prestasi'],
            'content' => ['required', 'string', 'max:2000'],
        ]);

        ReportCardNote::updateOrCreate(
            [
                'student_id' => $validated['student_id'],
                'classroom_id' => $validated['classroom_id'],
                'semester_id' => $activeSemester->id,
                'note_type' => $validated['note_type'],
            ],
            [
                'author_id' => $request->user()->id,
                'content' => $validated['content'],
            ]
        );

        AuditService::log('homeroom.note_saved', null, null, $validated);

        return back()->with('success', 'Catatan berhasil disimpan.');
    }

    public function saveExtracurricular(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $activeSemester = $this->resolveActiveSemester($schoolId);
        if (! $activeSemester) {
            return back()->with('error', 'Semester aktif tidak ditemukan.');
        }

        $validated = $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'classroom_id' => ['required', 'exists:classrooms,id'],
            'extracurricular_id' => ['required', 'exists:extracurriculars,id'],
            'grade' => ['required', 'in:Sangat Baik,Baik,Cukup,Kurang'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        StudentExtracurricular::updateOrCreate(
            [
                'student_id' => $validated['student_id'],
                'extracurricular_id' => $validated['extracurricular_id'],
                'semester_id' => $activeSemester->id,
            ],
            [
                'classroom_id' => $validated['classroom_id'],
                'grade' => $validated['grade'],
                'description' => $validated['description'] ?? null,
            ]
        );

        return back()->with('success', 'Nilai ekstrakurikuler siswa disimpan.');
    }

    public function removeExtracurricular(StudentExtracurricular $studentExtracurricular): RedirectResponse
    {
        $studentExtracurricular->delete();

        return back()->with('success', 'Data ekstrakurikuler siswa dihapus.');
    }
}
