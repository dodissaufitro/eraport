<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\Curriculum;
use App\Models\Role;
use App\Models\SchoolYear;
use App\Models\Student;
use App\Models\StudentClassroom;
use App\Models\Teacher;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ClassroomController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $search = $request->string('search')->toString();
        $schoolYearId = $request->integer('school_year_id') ?: ($activeYear?->id ?? 0);

        $classrooms = Classroom::where('school_id', $schoolId)
            ->when($schoolYearId, fn ($q) => $q->where('school_year_id', $schoolYearId))
            ->when($search, fn ($q) => $q->where('name', 'like', "%{$search}%"))
            ->with(['homeroomTeacher:id,name,nip', 'curriculum:id,name', 'schoolYear:id,name'])
            ->withCount('students')
            ->orderBy('grade_level')
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('master/classrooms/index', [
            'classrooms' => $classrooms,
            'teachers' => Teacher::where('school_id', $schoolId)->where('is_active', true)->orderBy('name')->get(['id', 'name', 'nip']),
            'curriculums' => Curriculum::where('school_id', $schoolId)->where('is_active', true)->get(['id', 'name']),
            'schoolYears' => SchoolYear::where('school_id', $schoolId)->orderByDesc('name')->get(['id', 'name', 'is_active']),
            'students' => Student::where('school_id', $schoolId)->where('status', 'aktif')->orderBy('name')->get(['id', 'nis', 'name']),
            'filters' => ['search' => $search, 'school_year_id' => $schoolYearId],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $validated = $request->validate([
            'school_year_id' => ['required', 'exists:school_years,id'],
            'curriculum_id' => ['nullable', 'exists:curriculums,id'],
            'homeroom_teacher_id' => ['nullable', 'exists:teachers,id'],
            'name' => ['required', 'string', 'max:50'],
            'grade_level' => ['required', 'string', 'max:10'],
            'major' => ['nullable', 'string', 'max:50'],
            'capacity' => ['required', 'integer', 'min:1', 'max:60'],
            'room_number' => ['nullable', 'string', 'max:30'],
        ]);

        $classroom = Classroom::create(array_merge($validated, ['school_id' => $schoolId]));
        $this->syncWaliRole($classroom->homeroom_teacher_id);
        AuditService::log('classroom.created', $classroom);

        return back()->with('success', 'Data kelas berhasil ditambahkan.');
    }

    public function update(Request $request, Classroom $classroom): RedirectResponse
    {
        $validated = $request->validate([
            'school_year_id' => ['required', 'exists:school_years,id'],
            'curriculum_id' => ['nullable', 'exists:curriculums,id'],
            'homeroom_teacher_id' => ['nullable', 'exists:teachers,id'],
            'name' => ['required', 'string', 'max:50'],
            'grade_level' => ['required', 'string', 'max:10'],
            'major' => ['nullable', 'string', 'max:50'],
            'capacity' => ['required', 'integer', 'min:1', 'max:60'],
            'room_number' => ['nullable', 'string', 'max:30'],
        ]);

        $classroom->update($validated);
        $this->syncWaliRole($classroom->homeroom_teacher_id);
        AuditService::log('classroom.updated', $classroom);

        return back()->with('success', 'Data kelas berhasil diperbarui.');
    }

    public function syncStudents(Request $request, Classroom $classroom): RedirectResponse
    {
        $validated = $request->validate([
            'student_ids' => ['array'],
            'student_ids.*' => ['exists:students,id'],
        ]);

        $studentIds = $validated['student_ids'] ?? [];
        StudentClassroom::where('classroom_id', $classroom->id)
            ->where('school_year_id', $classroom->school_year_id)
            ->whereNotIn('student_id', $studentIds)
            ->delete();

        foreach ($studentIds as $sid) {
            StudentClassroom::updateOrCreate(
                ['student_id' => $sid, 'school_year_id' => $classroom->school_year_id],
                ['classroom_id' => $classroom->id, 'status' => 'aktif']
            );
        }

        AuditService::log('classroom.students_synced', $classroom, null, ['count' => count($studentIds)]);

        return back()->with('success', 'Daftar siswa rombel berhasil diperbarui.');
    }

    public function destroy(Classroom $classroom): RedirectResponse
    {
        $classroom->delete();
        AuditService::log('classroom.deleted', $classroom);

        return back()->with('success', 'Data kelas berhasil dihapus.');
    }

    private function syncWaliRole(?int $teacherId): void
    {
        if (! $teacherId) {
            return;
        }
        $teacher = Teacher::with('user')->find($teacherId);
        $waliRole = Role::where('name', 'wali_kelas')->first();
        if ($teacher?->user && $waliRole) {
            $teacher->user->roles()->syncWithoutDetaching([$waliRole->id]);
        }
    }
}
