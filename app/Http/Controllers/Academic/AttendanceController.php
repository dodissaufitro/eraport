<?php

namespace App\Http\Controllers\Academic;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Student;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        // Siswa / Orang tua view
        if ($user->hasRole(['siswa', 'orang_tua']) && ! $user->hasRole(['super_admin', 'admin_sekolah', 'wali_kelas', 'kepala_sekolah'])) {
            $studentIds = [];
            if ($user->student) {
                $studentIds[] = $user->student->id;
            }
            if ($user->parentProfile) {
                $studentIds = array_merge($studentIds, $user->parentProfile->students()->pluck('students.id')->toArray());
            }
            $records = Attendance::whereIn('student_id', $studentIds)
                ->with(['student:id,nis,name', 'classroom:id,name', 'semester.schoolYear'])
                ->latest('id')
                ->get();

            return Inertia::render('academic/attendance/index', [
                'isStudentView' => true,
                'studentAttendances' => $records,
                'classrooms' => [],
                'selectedClassroomId' => null,
                'rows' => [],
                'activeSemester' => $activeSemester,
            ]);
        }

        $classroomQuery = Classroom::where('school_id', $schoolId)
            ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))
            ->orderBy('name');

        if ($user->hasRole('wali_kelas') && ! $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah']) && $user->teacher) {
            $classroomQuery->where('homeroom_teacher_id', $user->teacher->id);
        }

        $classrooms = $classroomQuery->get(['id', 'name', 'grade_level']);
        $selectedClassroomId = $request->integer('classroom_id') ?: ($classrooms->first()?->id ?? 0);

        $rows = [];
        if ($selectedClassroomId && $activeSemester && $activeYear) {
            $students = Student::whereHas('studentClassrooms', fn ($q) => $q
                ->where('classroom_id', $selectedClassroomId)
                ->where('school_year_id', $activeYear->id))
                ->orderBy('name')
                ->get(['id', 'nis', 'nisn', 'name']);

            $existing = Attendance::where('classroom_id', $selectedClassroomId)
                ->where('semester_id', $activeSemester->id)
                ->get()
                ->keyBy('student_id');

            $rows = $students->map(function ($student) use ($existing) {
                $att = $existing->get($student->id);

                return [
                    'student_id' => $student->id,
                    'nis' => $student->nis,
                    'name' => $student->name,
                    'present_days' => $att?->present_days ?? 0,
                    'sick_days' => $att?->sick_days ?? 0,
                    'permission_days' => $att?->permission_days ?? 0,
                    'absent_days' => $att?->absent_days ?? 0,
                    'late_days' => $att?->late_days ?? 0,
                    'notes' => $att?->notes ?? '',
                ];
            })->values();
        }

        return Inertia::render('academic/attendance/index', [
            'isStudentView' => false,
            'studentAttendances' => [],
            'classrooms' => $classrooms,
            'selectedClassroomId' => $selectedClassroomId,
            'rows' => $rows,
            'activeSemester' => $activeSemester,
        ]);
    }

    public function storeBulk(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        if (! $activeSemester) {
            return back()->with('error', 'Semester aktif tidak ditemukan.');
        }

        $validated = $request->validate([
            'classroom_id' => ['required', 'exists:classrooms,id'],
            'records' => ['required', 'array'],
            'records.*.student_id' => ['required', 'exists:students,id'],
            'records.*.present_days' => ['required', 'integer', 'min:0', 'max:365'],
            'records.*.sick_days' => ['required', 'integer', 'min:0', 'max:365'],
            'records.*.permission_days' => ['required', 'integer', 'min:0', 'max:365'],
            'records.*.absent_days' => ['required', 'integer', 'min:0', 'max:365'],
            'records.*.late_days' => ['nullable', 'integer', 'min:0', 'max:365'],
            'records.*.notes' => ['nullable', 'string', 'max:500'],
        ]);

        DB::transaction(function () use ($validated, $activeSemester, $request) {
            foreach ($validated['records'] as $rec) {
                Attendance::updateOrCreate(
                    [
                        'student_id' => $rec['student_id'],
                        'classroom_id' => $validated['classroom_id'],
                        'semester_id' => $activeSemester->id,
                    ],
                    [
                        'present_days' => $rec['present_days'],
                        'sick_days' => $rec['sick_days'],
                        'permission_days' => $rec['permission_days'],
                        'absent_days' => $rec['absent_days'],
                        'late_days' => $rec['late_days'] ?? 0,
                        'notes' => $rec['notes'] ?? null,
                        'recorded_by' => $request->user()->id,
                    ]
                );
            }
        });

        AuditService::log('attendance.bulk_saved', null, null, [
            'classroom_id' => $validated['classroom_id'],
            'count' => count($validated['records']),
        ]);

        return back()->with('success', 'Data absensi kelas berhasil disimpan.');
    }
}
