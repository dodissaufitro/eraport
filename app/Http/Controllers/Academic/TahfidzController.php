<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\School;
use App\Models\Student;
use App\Models\StudentClassroom;
use App\Models\TahfidzAssessment;
use App\Models\TahfidzNote;
use App\Services\AuditService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class TahfidzController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        $isStaff = $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah', 'guru_mapel', 'wali_kelas']);

        // Student / Parent View
        if (! $isStaff) {
            $students = collect();
            if ($user->student) {
                $students->push($user->student);
            }
            if ($user->parentProfile) {
                $students = $students->merge($user->parentProfile->students()->get());
            }
            $students = $students->unique('id')->values();
            $selectedStudentId = $request->integer('student_id') ?: ($students->first()?->id ?? 0);
            $selectedStudent = $students->firstWhere('id', $selectedStudentId) ?? $students->first();

            $assessments = $selectedStudent && $activeSemester
                ? TahfidzAssessment::where('student_id', $selectedStudent->id)
                    ->where('semester_id', $activeSemester->id)
                    ->orderBy('juz')
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->get()
                : collect();

            $note = $selectedStudent && $activeSemester
                ? TahfidzNote::with('teacher:id,name')
                    ->where('student_id', $selectedStudent->id)
                    ->where('semester_id', $activeSemester->id)
                    ->first()
                : null;

            return Inertia::render('tahfidz/index', [
                'isStudentView' => true,
                'classrooms' => [],
                'students' => $students->map(fn ($s) => ['id' => $s->id, 'nis' => $s->nis, 'name' => $s->name]),
                'selectedClassroomId' => 0,
                'selectedStudent' => $selectedStudent ? ['id' => $selectedStudent->id, 'nis' => $selectedStudent->nis, 'name' => $selectedStudent->name] : null,
                'assessments' => $assessments,
                'note' => $note,
                'activeSemester' => $activeSemester,
                'activeYear' => $activeYear,
            ]);
        }

        // Staff / Guru View
        $classrooms = Classroom::where('school_id', $schoolId)
            ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))
            ->orderBy('name')
            ->get(['id', 'name']);

        $selectedClassroomId = $request->integer('classroom_id') ?: ($classrooms->first()?->id ?? 0);

        $students = Student::whereHas('classrooms', fn ($q) => $q->where('classrooms.id', $selectedClassroomId))
            ->orderBy('name')
            ->get(['id', 'nis', 'name']);

        $selectedStudentId = $request->integer('student_id');
        $selectedStudent = $students->firstWhere('id', $selectedStudentId) ?? $students->first();

        $assessments = $selectedStudent && $activeSemester
            ? TahfidzAssessment::where('student_id', $selectedStudent->id)
                ->where('semester_id', $activeSemester->id)
                ->orderBy('juz')
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get()
            : collect();

        $note = $selectedStudent && $activeSemester
            ? TahfidzNote::with('teacher:id,name')
                ->where('student_id', $selectedStudent->id)
                ->where('semester_id', $activeSemester->id)
                ->first()
            : null;

        return Inertia::render('tahfidz/index', [
            'isStudentView' => false,
            'classrooms' => $classrooms,
            'students' => $students,
            'selectedClassroomId' => $selectedClassroomId,
            'selectedStudent' => $selectedStudent,
            'assessments' => $assessments,
            'note' => $note,
            'activeSemester' => $activeSemester,
            'activeYear' => $activeYear,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        if (! $activeSemester) {
            return back()->with('error', 'Semester aktif tidak ditemukan.');
        }

        $validated = $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'classroom_id' => ['required', 'exists:classrooms,id'],
            'juz' => ['required', 'integer', 'min:1', 'max:30'],
            'surah_name' => ['required', 'string', 'max:255'],
            'kelancaran' => ['required', 'numeric', 'min:0', 'max:100'],
            'makhraj' => ['required', 'numeric', 'min:0', 'max:100'],
            'tajwid' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $nilai = round(($validated['kelancaran'] + $validated['makhraj'] + $validated['tajwid']) / 3);
        $nextOrder = (TahfidzAssessment::where('student_id', $validated['student_id'])
            ->where('semester_id', $activeSemester->id)
            ->where('juz', $validated['juz'])
            ->max('sort_order') ?? 0) + 1;

        $row = TahfidzAssessment::create([
            'school_id' => $schoolId,
            'student_id' => $validated['student_id'],
            'classroom_id' => $validated['classroom_id'],
            'semester_id' => $activeSemester->id,
            'teacher_id' => $user->teacher?->id,
            'juz' => $validated['juz'],
            'surah_name' => $validated['surah_name'],
            'kelancaran' => $validated['kelancaran'],
            'makhraj' => $validated['makhraj'],
            'tajwid' => $validated['tajwid'],
            'nilai' => $nilai,
            'sort_order' => $nextOrder,
        ]);

        AuditService::log('tahfidz.created', $row);

        return back()->with('success', 'Nilai Tahfidz surat berhasil ditambahkan.');
    }

    public function update(Request $request, TahfidzAssessment $assessment): RedirectResponse|\Illuminate\Http\JsonResponse
    {
        $validated = $request->validate([
            'juz' => ['required', 'integer', 'min:1', 'max:30'],
            'surah_name' => ['required', 'string', 'max:255'],
            'kelancaran' => ['required', 'numeric', 'min:0', 'max:100'],
            'makhraj' => ['required', 'numeric', 'min:0', 'max:100'],
            'tajwid' => ['required', 'numeric', 'min:0', 'max:100'],
        ]);

        $nilai = round(($validated['kelancaran'] + $validated['makhraj'] + $validated['tajwid']) / 3);

        $assessment->update([
            'juz' => $validated['juz'],
            'surah_name' => $validated['surah_name'],
            'kelancaran' => $validated['kelancaran'],
            'makhraj' => $validated['makhraj'],
            'tajwid' => $validated['tajwid'],
            'nilai' => $nilai,
        ]);

        AuditService::log('tahfidz.updated', $assessment);

        if ($request->expectsJson()) {
            return response()->json([
                'saved' => true,
                'assessment' => $assessment->fresh(),
            ]);
        }

        return back()->with('success', 'Nilai Tahfidz berhasil diperbarui.');
    }

    public function updateNote(Request $request): RedirectResponse
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);
        $activeSemester = $this->resolveActiveSemester($schoolId);
        $school = School::find($schoolId);

        if (! $activeSemester) {
            return back()->with('error', 'Semester aktif tidak ditemukan.');
        }

        $validated = $request->validate([
            'student_id' => ['required', 'exists:students,id'],
            'classroom_id' => ['required', 'exists:classrooms,id'],
            'teacher_note' => ['nullable', 'string'],
            'issued_place' => ['nullable', 'string', 'max:100'],
            'issued_date' => ['nullable', 'date'],
        ]);

        TahfidzNote::updateOrCreate(
            ['student_id' => $validated['student_id'], 'semester_id' => $activeSemester->id],
            [
                'classroom_id' => $validated['classroom_id'],
                'teacher_id' => $user->teacher?->id,
                'teacher_note' => $validated['teacher_note'],
                'issued_place' => $validated['issued_place'] ?: ($school?->city ?? 'Surau Kamba'),
                'issued_date' => $validated['issued_date'] ?: now()->toDateString(),
            ]
        );

        return back()->with('success', 'Catatan Guru Tahfidz berhasil disimpan.');
    }

    public function destroy(TahfidzAssessment $assessment): RedirectResponse
    {
        $assessment->delete();

        return back()->with('success', 'Baris penilaian Tahfidz dihapus.');
    }

    public function pdf(Request $request, Student $student): HttpResponse
    {
        $user = $request->user();
        if ($user->hasRole('siswa') && ! $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah', 'guru_mapel', 'wali_kelas'])) {
            if ($user->student?->id !== $student->id) {
                abort(403);
            }
        }
        if ($user->hasRole('orang_tua') && ! $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah', 'guru_mapel', 'wali_kelas', 'siswa'])) {
            $childIds = $user->parentProfile?->students()->pluck('students.id')->toArray() ?? [];
            if (! in_array($student->id, $childIds, true)) {
                abort(403);
            }
        }

        $schoolId = $student->school_id ?: $this->resolveSchoolId($request);
        $school = School::find($schoolId) ?? School::where('is_active', true)->first() ?? School::firstOrFail();
        $activeYear = $this->resolveActiveSchoolYear($school->id);
        $activeSemester = $this->resolveActiveSemester($school->id);

        $classroomId = StudentClassroom::where('student_id', $student->id)
            ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))
            ->value('classroom_id');
        $classroom = $classroomId ? Classroom::find($classroomId) : null;

        $assessments = TahfidzAssessment::where('student_id', $student->id)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->orderBy('juz')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $groupedByJuz = $assessments->groupBy('juz');

        $note = TahfidzNote::with('teacher:id,name')
            ->where('student_id', $student->id)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->first();

        $logoPath = public_path('images/logo-mahad.png');
        $logoBase64 = extension_loaded('gd') && file_exists($logoPath)
            ? 'data:image/png;base64,'.base64_encode(file_get_contents($logoPath))
            : null;

        $semesterNum = $activeSemester?->semester_number ?? 1;
        $semesterRoman = $semesterNum === 2 ? 'II' : 'I';
        $semesterLabel = $semesterNum === 2 ? 'Dua' : 'Satu';

        $pdf = Pdf::loadView('pdf.tahfidz-report', [
            'school' => $school,
            'student' => $student,
            'classroom' => $classroom,
            'activeYear' => $activeYear,
            'activeSemester' => $activeSemester,
            'semesterRoman' => $semesterRoman,
            'semesterLabel' => $semesterLabel,
            'groupedByJuz' => $groupedByJuz,
            'note' => $note,
            'logoBase64' => $logoBase64,
        ])->setPaper('a4', 'portrait');

        $filename = 'Rapor-Tahfidz-'.Str::slug($student->name).'-'.$student->nis.'.pdf';

        return $pdf->download($filename);
    }
}
