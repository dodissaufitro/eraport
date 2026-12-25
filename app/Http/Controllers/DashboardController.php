<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Models\Announcement;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\ReportCard;
use App\Models\ReportCardNote;
use App\Models\Student;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherSubject;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    use HasAcademicContext;

    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);
        $role = $user->primary_role ?? 'siswa';

        $announcements = Announcement::where('school_id', $schoolId)
            ->where('is_published', true)
            ->latest('published_at')
            ->take(5)
            ->get(['id', 'title', 'content', 'published_at']);

        $data = [
            'role' => $role,
            'announcements' => $announcements,
            'stats' => [],
            'charts' => [],
            'items' => [],
        ];

        if ($user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah'])) {
            $totalStudents = Student::where('school_id', $schoolId)->where('status', 'aktif')->count();
            $totalTeachers = Teacher::where('school_id', $schoolId)->where('is_active', true)->count();
            $totalClassrooms = Classroom::where('school_id', $schoolId)
                ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))
                ->count();
            $totalSubjects = Subject::where('school_id', $schoolId)->where('is_active', true)->count();

            $gradesFinal = Grade::when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                ->where('status', 'final')
                ->count();
            $gradesTotal = Grade::when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                ->count();

            $rcCounts = ReportCard::when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                ->selectRaw('status, count(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status');

            $subjectAverages = Subject::where('school_id', $schoolId)
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->get()
                ->map(function ($sub) use ($activeSemester) {
                    $avg = Grade::where('subject_id', $sub->id)
                        ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                        ->avg('final_score');

                    return [
                        'name' => $sub->code,
                        'fullName' => $sub->name,
                        'average' => $avg ? round((float) $avg, 1) : 0,
                        'kkm' => $sub->kkm,
                    ];
                });

            $data['stats'] = [
                'totalStudents' => $totalStudents,
                'totalTeachers' => $totalTeachers,
                'totalClassrooms' => $totalClassrooms,
                'totalSubjects' => $totalSubjects,
                'gradesFinal' => $gradesFinal,
                'gradesTotal' => $gradesTotal,
                'gradeCompletionRate' => $gradesTotal > 0 ? round(($gradesFinal / $gradesTotal) * 100) : 0,
                'reportDraft' => $rcCounts['draft'] ?? 0,
                'reportPending' => $rcCounts['pemeriksaan'] ?? 0,
                'reportApproved' => $rcCounts['disahkan'] ?? 0,
                'reportPublished' => $rcCounts['diterbitkan'] ?? 0,
            ];
            $data['charts'] = ['subjectAverages' => $subjectAverages];
        } elseif ($user->hasRole(['guru_mapel', 'wali_kelas']) && $user->teacher) {
            $teacher = $user->teacher;
            $assignments = TeacherSubject::where('teacher_id', $teacher->id)
                ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                ->with(['classroom', 'subject'])
                ->get()
                ->map(function ($ts) use ($activeSemester) {
                    $studentCount = $ts->classroom->students()->count();
                    $gradedCount = Grade::where('classroom_id', $ts->classroom_id)
                        ->where('subject_id', $ts->subject_id)
                        ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                        ->whereNotNull('final_score')
                        ->count();
                    $finalizedCount = Grade::where('classroom_id', $ts->classroom_id)
                        ->where('subject_id', $ts->subject_id)
                        ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                        ->where('status', 'final')
                        ->count();

                    return [
                        'id' => $ts->id,
                        'classroom_id' => $ts->classroom_id,
                        'classroom_name' => $ts->classroom->name,
                        'subject_id' => $ts->subject_id,
                        'subject_name' => $ts->subject->name,
                        'subject_code' => $ts->subject->code,
                        'student_count' => $studentCount,
                        'graded_count' => $gradedCount,
                        'finalized_count' => $finalizedCount,
                    ];
                });

            $homeroom = Classroom::where('homeroom_teacher_id', $teacher->id)
                ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))
                ->withCount('students')
                ->first();

            $data['stats'] = [
                'assignedClassesCount' => $assignments->pluck('classroom_id')->unique()->count(),
                'assignedSubjectsCount' => $assignments->pluck('subject_id')->unique()->count(),
                'totalStudentsHandled' => $assignments->sum('student_count'),
                'gradedProgress' => $assignments->sum('student_count') > 0
                    ? round(($assignments->sum('graded_count') / $assignments->sum('student_count')) * 100)
                    : 0,
                'homeroomClass' => $homeroom?->name,
                'homeroomStudentsCount' => $homeroom?->students_count ?? 0,
                'gradeDeadline' => $activeSemester?->grade_deadline?->format('d M Y'),
            ];
            $data['items'] = ['assignments' => $assignments];
        } elseif ($user->hasRole('siswa') && $user->student) {
            $student = $user->student;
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

            $data['stats'] = [
                'averageScore' => $grades->avg('final_score') ? round((float) $grades->avg('final_score'), 1) : 0,
                'subjectsCount' => $grades->count(),
                'presentDays' => $attendance?->present_days ?? 0,
                'absentTotal' => ($attendance?->sick_days ?? 0) + ($attendance?->permission_days ?? 0) + ($attendance?->absent_days ?? 0),
                'reportCardStatus' => $reportCard?->status ?? 'belum_diproses',
                'reportCardId' => $reportCard?->id,
            ];
            $data['charts'] = [
                'grades' => $grades->map(fn ($g) => [
                    'name' => $g->subject?->code ?? '-',
                    'fullName' => $g->subject?->name ?? '-',
                    'score' => $g->final_score ?? 0,
                    'kkm' => $g->subject?->kkm ?? 75,
                    'predicate' => $g->predicate,
                ]),
            ];
        } elseif ($user->hasRole('orang_tua') && $user->parentProfile) {
            $children = $user->parentProfile->students()->get()->map(function ($child) use ($activeSemester) {
                $grades = Grade::where('student_id', $child->id)
                    ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                    ->with('subject:id,code,name,kkm')
                    ->get();

                $attendance = Attendance::where('student_id', $child->id)
                    ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                    ->first();

                $rc = ReportCard::where('student_id', $child->id)
                    ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                    ->first();

                $note = ReportCardNote::where('student_id', $child->id)
                    ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                    ->latest('id')
                    ->first();

                return [
                    'id' => $child->id,
                    'name' => $child->name,
                    'nis' => $child->nis,
                    'averageScore' => $grades->avg('final_score') ? round((float) $grades->avg('final_score'), 1) : 0,
                    'attendance' => $attendance,
                    'reportCardId' => $rc?->id,
                    'reportCardStatus' => $rc?->status ?? 'belum_diproses',
                    'latestNote' => $note?->content,
                    'grades' => $grades->map(fn ($g) => [
                        'name' => $g->subject?->code ?? '-',
                        'score' => $g->final_score ?? 0,
                        'kkm' => $g->subject?->kkm ?? 75,
                    ]),
                ];
            });

            $data['items'] = ['children' => $children];
        }

        return Inertia::render('dashboard', $data);
    }
}
