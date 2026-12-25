<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\Curriculum;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherSubject;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SubjectController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $activeSemester = $this->resolveActiveSemester($schoolId);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $search = $request->string('search')->toString();
        $category = $request->string('category')->toString();

        $subjects = Subject::where('school_id', $schoolId)
            ->with(['curriculum:id,name', 'learningObjectives'])
            ->when($search, fn ($q) => $q->where(fn ($sub) => $sub
                ->where('name', 'like', "%{$search}%")
                ->orWhere('code', 'like', "%{$search}%")))
            ->when($category !== '', fn ($q) => $q->where('category', $category))
            ->orderBy('sort_order')
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString();

        $assignments = TeacherSubject::with(['teacher:id,name', 'subject:id,code,name', 'classroom:id,name'])
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->latest('id')
            ->get();

        return Inertia::render('master/subjects/index', [
            'subjects' => $subjects,
            'assignments' => $assignments,
            'curriculums' => Curriculum::where('school_id', $schoolId)->where('is_active', true)->get(['id', 'name']),
            'teachers' => Teacher::where('school_id', $schoolId)->where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'classrooms' => Classroom::where('school_id', $schoolId)
                ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))
                ->orderBy('name')
                ->get(['id', 'name']),
            'filters' => ['search' => $search, 'category' => $category],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $validated = $request->validate([
            'curriculum_id' => ['nullable', 'exists:curriculums,id'],
            'code' => ['required', 'string', 'max:20'],
            'name' => ['required', 'string', 'max:150'],
            'category' => ['required', 'string', 'max:50'],
            'kkm' => ['required', 'integer', 'min:0', 'max:100'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $subject = Subject::create(array_merge($validated, [
            'school_id' => $schoolId,
            'sort_order' => $validated['sort_order'] ?? 0,
        ]));
        AuditService::log('subject.created', $subject);

        return back()->with('success', 'Mata pelajaran berhasil ditambahkan.');
    }

    public function update(Request $request, Subject $subject): RedirectResponse
    {
        $validated = $request->validate([
            'curriculum_id' => ['nullable', 'exists:curriculums,id'],
            'code' => ['required', 'string', 'max:20'],
            'name' => ['required', 'string', 'max:150'],
            'category' => ['required', 'string', 'max:50'],
            'kkm' => ['required', 'integer', 'min:0', 'max:100'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['boolean'],
        ]);

        $subject->update($validated);
        AuditService::log('subject.updated', $subject);

        return back()->with('success', 'Mata pelajaran berhasil diperbarui.');
    }

    public function destroy(Subject $subject): RedirectResponse
    {
        $subject->delete();
        AuditService::log('subject.deleted', $subject);

        return back()->with('success', 'Mata pelajaran berhasil dihapus.');
    }

    public function assignTeacher(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        if (! $activeYear || ! $activeSemester) {
            return back()->with('error', 'Aktifkan Tahun Ajaran dan Semester terlebih dahulu.');
        }

        $validated = $request->validate([
            'teacher_id' => ['required', 'exists:teachers,id'],
            'subject_id' => ['required', 'exists:subjects,id'],
            'classroom_id' => ['required', 'exists:classrooms,id'],
        ]);

        TeacherSubject::updateOrCreate(
            [
                'teacher_id' => $validated['teacher_id'],
                'subject_id' => $validated['subject_id'],
                'classroom_id' => $validated['classroom_id'],
                'semester_id' => $activeSemester->id,
            ],
            ['school_year_id' => $activeYear->id]
        );

        AuditService::log('teacher_subject.assigned', null, null, $validated);

        return back()->with('success', 'Guru pengampu berhasil ditugaskan.');
    }

    public function removeAssignment(TeacherSubject $teacherSubject): RedirectResponse
    {
        $teacherSubject->delete();

        return back()->with('success', 'Penugasan guru pengampu dihapus.');
    }
}
