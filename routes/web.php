<?php

use App\Http\Controllers\Academic\AttendanceController;
use App\Http\Controllers\Academic\HomeroomController;
use App\Http\Controllers\Academic\TahfidzController;
use App\Http\Controllers\Cat\CatExamController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Grading\GradeController;
use App\Http\Controllers\Master\ClassroomController;
use App\Http\Controllers\Master\CurriculumController;
use App\Http\Controllers\Master\ExtracurricularController;
use App\Http\Controllers\Master\ParentController;
use App\Http\Controllers\Master\SchoolController;
use App\Http\Controllers\Master\SchoolYearController;
use App\Http\Controllers\Master\StudentController;
use App\Http\Controllers\Master\SubjectController;
use App\Http\Controllers\Master\TeacherController;
use App\Http\Controllers\Master\UserController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\ReportCard\ReportCardController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('dashboard')
        : redirect()->route('login');
})->name('home');

// Public QR Code Report Card Verification
Route::get('/verify/{code}', [ReportCardController::class, 'verify'])->name('report-cards.verify');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::get('students/{student}', [StudentController::class, 'show'])->name('students.show');
    Route::get('students/{student}/grades', [StudentController::class, 'grades'])->name('students.grades');
    Route::get('students/{student}/report-card', [StudentController::class, 'reportCard'])->name('students.report-card');

    // Notifications
    Route::get('notifications', [NotificationController::class, 'index'])->name('notifications.index');
    Route::post('notifications/{notification}/read', [NotificationController::class, 'markRead'])->name('notifications.read');
    Route::post('notifications/read-all', [NotificationController::class, 'markAllRead'])->name('notifications.read-all');
    Route::post('announcements', [NotificationController::class, 'storeAnnouncement'])
        ->middleware('role:super_admin,admin_sekolah,kepala_sekolah')
        ->name('announcements.store');
    Route::get('audit-logs', [NotificationController::class, 'auditLogs'])
        ->middleware('role:super_admin,admin_sekolah,kepala_sekolah')
        ->name('audit-logs.index');

    // Master Data Routes (Admin Sekolah & Super Admin)
    Route::prefix('master')->name('master.')->middleware('role:super_admin,admin_sekolah')->group(function () {
        Route::get('schools', [SchoolController::class, 'index'])->name('schools.index');
        Route::post('schools/{school}', [SchoolController::class, 'update'])->name('schools.update');

        Route::get('school-years', [SchoolYearController::class, 'index'])->name('school-years.index');
        Route::post('school-years', [SchoolYearController::class, 'store'])->name('school-years.store');
        Route::put('school-years/{schoolYear}', [SchoolYearController::class, 'update'])->name('school-years.update');
        Route::post('school-years/{schoolYear}/activate', [SchoolYearController::class, 'activate'])->name('school-years.activate');
        Route::put('semesters/{semester}', [SchoolYearController::class, 'updateSemester'])->name('semesters.update');
        Route::delete('school-years/{schoolYear}', [SchoolYearController::class, 'destroy'])->name('school-years.destroy');

        Route::get('curriculums', [CurriculumController::class, 'index'])->name('curriculums.index');
        Route::post('curriculums', [CurriculumController::class, 'store'])->name('curriculums.store');
        Route::put('curriculums/{curriculum}', [CurriculumController::class, 'update'])->name('curriculums.update');
        Route::delete('curriculums/{curriculum}', [CurriculumController::class, 'destroy'])->name('curriculums.destroy');

        Route::get('teachers', [TeacherController::class, 'index'])->name('teachers.index');
        Route::post('teachers', [TeacherController::class, 'store'])->name('teachers.store');
        Route::put('teachers/{teacher}', [TeacherController::class, 'update'])->name('teachers.update');
        Route::delete('teachers/{teacher}', [TeacherController::class, 'destroy'])->name('teachers.destroy');
        Route::get('teachers/template', [TeacherController::class, 'downloadTemplate'])->name('teachers.template');
        Route::post('teachers/import', [TeacherController::class, 'import'])->name('teachers.import');

        Route::get('students', [StudentController::class, 'index'])->name('students.index');
        Route::post('students', [StudentController::class, 'store'])->name('students.store');
        Route::put('students/{student}', [StudentController::class, 'update'])->name('students.update');
        Route::delete('students/{student}', [StudentController::class, 'destroy'])->name('students.destroy');
        Route::get('students/template', [StudentController::class, 'downloadTemplate'])->name('students.template');
        Route::post('students/import', [StudentController::class, 'import'])->name('students.import');

        Route::get('parents', [ParentController::class, 'index'])->name('parents.index');
        Route::post('parents', [ParentController::class, 'store'])->name('parents.store');
        Route::put('parents/{parent}', [ParentController::class, 'update'])->name('parents.update');
        Route::delete('parents/{parent}', [ParentController::class, 'destroy'])->name('parents.destroy');

        Route::get('classrooms', [ClassroomController::class, 'index'])->name('classrooms.index');
        Route::post('classrooms', [ClassroomController::class, 'store'])->name('classrooms.store');
        Route::put('classrooms/{classroom}', [ClassroomController::class, 'update'])->name('classrooms.update');
        Route::post('classrooms/{classroom}/students', [ClassroomController::class, 'syncStudents'])->name('classrooms.sync-students');
        Route::delete('classrooms/{classroom}', [ClassroomController::class, 'destroy'])->name('classrooms.destroy');

        Route::get('subjects', [SubjectController::class, 'index'])->name('subjects.index');
        Route::post('subjects', [SubjectController::class, 'store'])->name('subjects.store');
        Route::put('subjects/{subject}', [SubjectController::class, 'update'])->name('subjects.update');
        Route::delete('subjects/{subject}', [SubjectController::class, 'destroy'])->name('subjects.destroy');
        Route::post('subjects/assign', [SubjectController::class, 'assignTeacher'])->name('subjects.assign');
        Route::delete('subjects/assign/{teacherSubject}', [SubjectController::class, 'removeAssignment'])->name('subjects.remove-assignment');

        Route::get('extracurriculars', [ExtracurricularController::class, 'index'])->name('extracurriculars.index');
        Route::post('extracurriculars', [ExtracurricularController::class, 'store'])->name('extracurriculars.store');
        Route::put('extracurriculars/{extracurricular}', [ExtracurricularController::class, 'update'])->name('extracurriculars.update');
        Route::delete('extracurriculars/{extracurricular}', [ExtracurricularController::class, 'destroy'])->name('extracurriculars.destroy');

        Route::get('users', [UserController::class, 'index'])->name('users.index');
        Route::post('users', [UserController::class, 'store'])->name('users.store');
        Route::put('users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    });

    // Academic Hub & Modules (Attendance & Homeroom)
    Route::get('academic', function (\Illuminate\Http\Request $request) {
        $user = $request->user();
        $schoolId = $user->school_id ?: 1;
        $activeYear = \App\Models\SchoolYear::where('school_id', $schoolId)->where('is_active', true)->first();
        $activeSemester = $activeYear
            ? \App\Models\Semester::where('school_year_id', $activeYear->id)->where('is_active', true)->first()
            : null;

        $gradesFinal = \App\Models\Grade::when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->where('status', 'final')->count();
        $gradesTotal = \App\Models\Grade::when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))->count();

        return \Inertia\Inertia::render('academic/index', [
            'stats' => [
                'classroomsCount' => \App\Models\Classroom::where('school_id', $schoolId)
                    ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))->count(),
                'subjectsCount' => \App\Models\Subject::where('school_id', $schoolId)->where('is_active', true)->count(),
                'gradeCompletionRate' => $gradesTotal > 0 ? round(($gradesFinal / $gradesTotal) * 100, 2) : 0,
            ],
        ]);
    })->name('academic.index');

    Route::get('attendance', [AttendanceController::class, 'index'])->name('attendance.index');
    Route::post('attendance/bulk', [AttendanceController::class, 'storeBulk'])
        ->middleware('role:super_admin,admin_sekolah,wali_kelas')
        ->name('attendance.bulk');

    Route::get('homeroom', [HomeroomController::class, 'index'])
        ->middleware('role:super_admin,admin_sekolah,kepala_sekolah,wali_kelas')
        ->name('homeroom.index');
    Route::post('homeroom/notes', [HomeroomController::class, 'saveNote'])
        ->middleware('role:super_admin,admin_sekolah,wali_kelas')
        ->name('homeroom.notes');
    Route::post('homeroom/extracurriculars', [HomeroomController::class, 'saveExtracurricular'])
        ->middleware('role:super_admin,admin_sekolah,wali_kelas')
        ->name('homeroom.extracurriculars');
    Route::delete('homeroom/extracurriculars/{studentExtracurricular}', [HomeroomController::class, 'removeExtracurricular'])
        ->middleware('role:super_admin,admin_sekolah,wali_kelas')
        ->name('homeroom.extracurriculars.destroy');

    // Grading (Spreadsheet Input & Excel)
    Route::get('grades', [GradeController::class, 'index'])->name('grades.index');
    Route::post('grades/bulk', [GradeController::class, 'storeBulk'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel')
        ->name('grades.bulk');
    Route::post('grades/weights', [GradeController::class, 'updateWeights'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel')
        ->name('grades.weights');
    Route::get('grades/export', [GradeController::class, 'exportExcel'])
        ->middleware('role:super_admin,admin_sekolah,kepala_sekolah,guru_mapel,wali_kelas')
        ->name('grades.export');
    Route::post('grades/import', [GradeController::class, 'importExcel'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel')
        ->name('grades.import');

    // CAT (Computer Assisted Test)
    Route::get('cat', [CatExamController::class, 'index'])->name('cat.index');
    Route::post('cat', [CatExamController::class, 'store'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel')
        ->name('cat.store');
    Route::put('cat/{catExam}', [CatExamController::class, 'update'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel')
        ->name('cat.update');
    Route::delete('cat/{catExam}', [CatExamController::class, 'destroy'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel')
        ->name('cat.destroy');
    Route::get('cat/{catExam}/manage', [CatExamController::class, 'manage'])
        ->middleware('role:super_admin,admin_sekolah,kepala_sekolah,guru_mapel')
        ->name('cat.manage');
    Route::post('cat/{catExam}/questions', [CatExamController::class, 'storeQuestion'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel')
        ->name('cat.questions.store');
    Route::delete('cat/questions/{question}', [CatExamController::class, 'destroyQuestion'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel')
        ->name('cat.questions.destroy');
    Route::post('cat/{catExam}/sync-grades', [CatExamController::class, 'syncGrades'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel')
        ->name('cat.sync-grades');
    Route::post('cat/{catExam}/regenerate-token', [CatExamController::class, 'regenerateToken'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel')
        ->name('cat.regenerate-token');

    // CAT Student Exam Runner
    Route::post('cat/{catExam}/start', [CatExamController::class, 'start'])->name('cat.start');
    Route::post('cat/{catExam}/lock', [CatExamController::class, 'lock'])->name('cat.lock');
    Route::post('cat/{catExam}/unlock', [CatExamController::class, 'unlock'])->name('cat.unlock');
    Route::get('cat/{catExam}/take', [CatExamController::class, 'take'])->name('cat.take');
    Route::post('cat/{catExam}/answer', [CatExamController::class, 'saveAnswer'])->name('cat.answer');
    Route::post('cat/{catExam}/submit', [CatExamController::class, 'submitAttempt'])->name('cat.submit');
    Route::get('cat/{catExam}/result', [CatExamController::class, 'result'])->name('cat.result');

    // Penilaian & Rapor Tahfidz
    Route::get('tahfidz', [TahfidzController::class, 'index'])->name('tahfidz.index');
    Route::post('tahfidz', [TahfidzController::class, 'store'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel,wali_kelas')
        ->name('tahfidz.store');
    Route::put('tahfidz/{assessment}', [TahfidzController::class, 'update'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel,wali_kelas')
        ->name('tahfidz.update');
    Route::post('tahfidz/note', [TahfidzController::class, 'updateNote'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel,wali_kelas')
        ->name('tahfidz.note');
    Route::delete('tahfidz/{assessment}', [TahfidzController::class, 'destroy'])
        ->middleware('role:super_admin,admin_sekolah,guru_mapel,wali_kelas')
        ->name('tahfidz.destroy');
    Route::get('tahfidz/{student}/pdf', [TahfidzController::class, 'pdf'])->name('tahfidz.pdf');

    // E-Rapor
    Route::get('report-cards', [ReportCardController::class, 'index'])->name('report-cards.index');
    Route::post('report-cards/generate-class', [ReportCardController::class, 'generateClass'])
        ->middleware('role:super_admin,admin_sekolah,wali_kelas')
        ->name('report-cards.generate-class');
    Route::get('report-cards/class-pdf', [ReportCardController::class, 'downloadClassPdf'])
        ->middleware('role:super_admin,admin_sekolah,kepala_sekolah,wali_kelas')
        ->name('report-cards.class-pdf');
    Route::get('report-cards/{reportCard}', [ReportCardController::class, 'show'])->name('report-cards.show');
    Route::put('report-cards/{reportCard}', [ReportCardController::class, 'updateDetails'])
        ->middleware('role:super_admin,admin_sekolah,wali_kelas')
        ->name('report-cards.update');
    Route::post('report-cards/{reportCard}/transition', [ReportCardController::class, 'transition'])
        ->middleware('role:super_admin,admin_sekolah,kepala_sekolah,wali_kelas')
        ->name('report-cards.transition');
    Route::get('report-cards/{reportCard}/pdf', [ReportCardController::class, 'downloadPdf'])->name('report-cards.pdf');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
