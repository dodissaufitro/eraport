<?php

namespace App\Http\Controllers\Cat;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\CatAnswer;
use App\Models\CatAttempt;
use App\Models\CatExam;
use App\Models\CatQuestion;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\GradeComponent;
use App\Models\GradeDetail;
use App\Models\ReportCard;
use App\Models\StudentClassroom;
use App\Models\Subject;
use App\Models\TeacherSubject;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CatExamController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $user = $request->user();
        $schoolId = $this->resolveSchoolId($request);
        $activeYear = $this->resolveActiveSchoolYear($schoolId);
        $activeSemester = $this->resolveActiveSemester($schoolId);

        // Student View: show published CAT exams for their active classroom
        if ($user->hasRole('siswa') && ! $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah', 'guru_mapel', 'wali_kelas'])) {
            $student = $user->student;
            $classroomId = $student
                ? StudentClassroom::where('student_id', $student->id)
                    ->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))
                    ->value('classroom_id')
                : null;

            $exams = CatExam::query()
                ->when($classroomId, fn ($q) => $q->where('classroom_id', $classroomId), fn ($q) => $q->whereRaw('1 = 0'))
                ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                ->where('status', 'published')
                ->with(['subject:id,code,name', 'classroom:id,name', 'teacher:id,name'])
                ->withCount('questions')
                ->latest('id')
                ->get()
                ->map(function (CatExam $exam) use ($student) {
                    $attempt = $student
                        ? CatAttempt::where('cat_exam_id', $exam->id)->where('student_id', $student->id)->first()
                        : null;

                    return [
                        'id' => $exam->id,
                        'title' => $exam->title,
                        'description' => $exam->description,
                        'subject' => $exam->subject,
                        'classroom' => $exam->classroom,
                        'teacher' => $exam->teacher,
                        'duration_minutes' => $exam->duration_minutes,
                        'passing_score' => $exam->passing_score,
                        'questions_count' => $exam->questions_count,
                        'target_component_code' => $exam->target_component_code,
                        'show_result_to_student' => $exam->show_result_to_student,
                        'requires_token' => ! empty($exam->exam_token),
                        'attempt' => $attempt ? [
                            'id' => $attempt->id,
                            'status' => $attempt->status,
                            'score' => $attempt->score,
                            'submitted_at' => $attempt->submitted_at?->format('d M Y H:i'),
                            'synced_to_grade_at' => $attempt->synced_to_grade_at?->format('d M Y H:i'),
                        ] : null,
                    ];
                });

            return Inertia::render('cat/student-index', [
                'exams' => $exams,
                'activeSemester' => $activeSemester,
            ]);
        }

        // Teacher / Admin / Kepsek View
        $isFullAccess = $user->hasRole(['super_admin', 'admin_sekolah', 'kepala_sekolah']);

        $examsQuery = CatExam::where('school_id', $schoolId)
            ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
            ->with(['subject:id,code,name', 'classroom:id,name', 'teacher:id,name'])
            ->withCount(['questions', 'attempts']);

        if (! $isFullAccess && $user->teacher) {
            $examsQuery->where('teacher_id', $user->teacher->id);
        }

        $exams = $examsQuery->latest('id')->paginate(12)->withQueryString();
        $exams->getCollection()->each(function (CatExam $exam) {
            $exam->refreshTokenIfExpired(10);
        });

        $assignments = ! $isFullAccess && $user->teacher
            ? TeacherSubject::where('teacher_id', $user->teacher->id)
                ->when($activeSemester, fn ($q) => $q->where('semester_id', $activeSemester->id))
                ->with(['classroom:id,name', 'subject:id,code,name'])
                ->get()
            : collect();

        $classrooms = $isFullAccess
            ? Classroom::where('school_id', $schoolId)->when($activeYear, fn ($q) => $q->where('school_year_id', $activeYear->id))->orderBy('name')->get(['id', 'name'])
            : $assignments->pluck('classroom')->unique('id')->values();

        $subjects = $isFullAccess
            ? Subject::where('school_id', $schoolId)->where('is_active', true)->orderBy('sort_order')->get(['id', 'code', 'name', 'kkm'])
            : $assignments->pluck('subject')->unique('id')->values();

        $components = GradeComponent::where('school_id', $schoolId)
            ->whereNull('subject_id')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get(['code', 'name', 'weight']);

        return Inertia::render('cat/index', [
            'exams' => $exams,
            'classrooms' => $classrooms,
            'subjects' => $subjects,
            'components' => $components,
            'activeSemester' => $activeSemester,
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
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'exam_token' => ['nullable', 'string', 'max:12'],
            'subject_id' => ['required', 'exists:subjects,id'],
            'classroom_id' => ['required', 'exists:classrooms,id'],
            'target_component_code' => ['required', 'string', 'max:30'],
            'duration_minutes' => ['required', 'integer', 'min:5', 'max:300'],
            'passing_score' => ['required', 'integer', 'min:0', 'max:100'],
            'shuffle_questions' => ['boolean'],
            'show_result_to_student' => ['boolean'],
            'auto_sync_to_grade' => ['boolean'],
        ]);

        $token = strtoupper(trim((string) ($validated['exam_token'] ?? '')));
        $validated['exam_token'] = $token !== '' ? $token : strtoupper(Str::random(6));
        $validated['token_expires_at'] = now()->addMinutes(10);

        $exam = CatExam::create(array_merge($validated, [
            'school_id' => $schoolId,
            'semester_id' => $activeSemester->id,
            'teacher_id' => $user->teacher?->id,
            'status' => 'draft',
        ]));

        AuditService::log('cat_exam.created', $exam);

        return redirect()->route('cat.manage', $exam)->with('success', 'Ujian CAT berhasil dibuat. Silakan tambahkan soal.');
    }

    public function update(Request $request, CatExam $catExam): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'exam_token' => ['sometimes', 'nullable', 'string', 'max:12'],
            'target_component_code' => ['sometimes', 'required', 'string', 'max:30'],
            'duration_minutes' => ['sometimes', 'required', 'integer', 'min:5', 'max:300'],
            'passing_score' => ['sometimes', 'required', 'integer', 'min:0', 'max:100'],
            'auto_sync_to_grade' => ['boolean'],
            'show_result_to_student' => ['boolean'],
            'status' => ['sometimes', 'required', 'in:draft,published,closed'],
        ]);

        if (array_key_exists('exam_token', $validated)) {
            $token = strtoupper(trim((string) ($validated['exam_token'] ?? '')));
            $validated['exam_token'] = $token !== '' ? $token : strtoupper(Str::random(6));
            $validated['token_expires_at'] = now()->addMinutes(10);
        }

        if (($validated['status'] ?? null) === 'published' && $catExam->questions()->count() === 0) {
            return back()->with('error', 'Tambahkan minimal 1 soal sebelum mempublikasikan ujian CAT.');
        }

        $catExam->update($validated);
        AuditService::log('cat_exam.updated', $catExam);

        return back()->with('success', 'Pengaturan ujian CAT diperbarui.');
    }

    public function destroy(CatExam $catExam): RedirectResponse
    {
        $catExam->delete();
        AuditService::log('cat_exam.deleted', $catExam);

        return redirect()->route('cat.index')->with('success', 'Ujian CAT berhasil dihapus.');
    }

    public function manage(CatExam $catExam): Response
    {
        $catExam->refreshTokenIfExpired(10);
        $catExam->load([
            'subject:id,code,name,kkm',
            'classroom:id,name',
            'semester:id,name',
            'questions',
            'attempts.student:id,nis,name',
        ]);

        $components = GradeComponent::where('school_id', $catExam->school_id)
            ->whereNull('subject_id')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get(['code', 'name', 'weight']);

        return Inertia::render('cat/manage', [
            'exam' => $catExam,
            'components' => $components,
        ]);
    }

    public function storeQuestion(Request $request, CatExam $catExam): RedirectResponse
    {
        $validated = $request->validate([
            'question_text' => ['required', 'string'],
            'option_a' => ['required', 'string'],
            'option_b' => ['required', 'string'],
            'option_c' => ['required', 'string'],
            'option_d' => ['required', 'string'],
            'correct_option' => ['required', 'in:A,B,C,D'],
            'points' => ['required', 'integer', 'min:1', 'max:100'],
        ]);

        $nextOrder = ($catExam->questions()->max('sort_order') ?? 0) + 1;

        CatQuestion::create([
            'cat_exam_id' => $catExam->id,
            'question_text' => $validated['question_text'],
            'question_type' => 'multiple_choice',
            'options' => [
                ['key' => 'A', 'text' => $validated['option_a']],
                ['key' => 'B', 'text' => $validated['option_b']],
                ['key' => 'C', 'text' => $validated['option_c']],
                ['key' => 'D', 'text' => $validated['option_d']],
            ],
            'correct_option' => $validated['correct_option'],
            'points' => $validated['points'],
            'sort_order' => $nextOrder,
        ]);

        return back()->with('success', 'Soal CAT berhasil ditambahkan.');
    }

    public function destroyQuestion(CatQuestion $question): RedirectResponse
    {
        $question->delete();

        return back()->with('success', 'Soal berhasil dihapus.');
    }

    public function regenerateToken(CatExam $catExam): RedirectResponse
    {
        $newToken = $catExam->rotateToken(10);
        AuditService::log('cat_exam.token_regenerated', $catExam);

        return back()->with('success', 'Token ujian baru berhasil dibuat (berlaku 10 menit): '.$newToken);
    }

    public function start(Request $request, CatExam $catExam): RedirectResponse
    {
        $student = $request->user()->student;
        if (! $student) {
            abort(403, 'Hanya akun siswa yang dapat mengerjakan ujian CAT.');
        }

        if ($catExam->status !== 'published') {
            return back()->with('error', 'Ujian CAT belum dibuka atau sudah ditutup.');
        }

        $existing = CatAttempt::where('cat_exam_id', $catExam->id)
            ->where('student_id', $student->id)
            ->first();

        if ($existing && $existing->status !== 'in_progress') {
            return redirect()->route('cat.result', $catExam);
        }

        $catExam->refreshTokenIfExpired(10);

        if (! empty($catExam->exam_token)) {
            $inputToken = strtoupper(trim((string) $request->input('exam_token', '')));
            if ($inputToken === '' || $inputToken !== strtoupper($catExam->exam_token)) {
                return back()->withErrors([
                    'exam_token' => 'Token ujian tidak valid. Silakan minta token kepada guru/pengawas.',
                ]);
            }
        }

        $attempt = $existing ?? CatAttempt::create([
            'cat_exam_id' => $catExam->id,
            'student_id' => $student->id,
            'started_at' => now(),
            'total_points' => $catExam->questions()->sum('points'),
            'status' => 'in_progress',
        ]);

        $request->session()->put("cat_unlocked_{$catExam->id}", true);

        return redirect()->route('cat.take', $catExam);
    }

    public function lock(Request $request, CatExam $catExam): JsonResponse
    {
        $request->session()->forget("cat_unlocked_{$catExam->id}");

        return response()->json(['locked' => true]);
    }

    public function unlock(Request $request, CatExam $catExam): JsonResponse
    {
        $student = $request->user()->student;
        if (! $student) {
            abort(403);
        }

        $catExam->refreshTokenIfExpired(10);

        if (! empty($catExam->exam_token)) {
            $inputToken = strtoupper(trim((string) $request->input('exam_token', '')));
            if ($inputToken === '' || $inputToken !== strtoupper($catExam->exam_token)) {
                return response()->json([
                    'message' => 'Token ujian tidak valid. Silakan minta token terbaru kepada guru/pengawas.',
                ], 422);
            }
        }

        $request->session()->put("cat_unlocked_{$catExam->id}", true);

        return response()->json(['unlocked' => true]);
    }

    public function take(Request $request, CatExam $catExam): Response|RedirectResponse
    {
        $student = $request->user()->student;
        if (! $student) {
            abort(403);
        }

        $attempt = CatAttempt::where('cat_exam_id', $catExam->id)
            ->where('student_id', $student->id)
            ->first();

        if (! $attempt) {
            return redirect()->route('cat.index');
        }

        if ($attempt->status !== 'in_progress') {
            return redirect()->route('cat.result', $catExam);
        }

        if (! empty($catExam->exam_token) && ! $request->session()->get("cat_unlocked_{$catExam->id}")) {
            return redirect()->route('cat.index')->with('error', 'Sesi ujian terkunci karena Anda keluar atau meminimalkan aplikasi. Silakan masukkan token kembali.');
        }

        $catExam->load(['subject:id,code,name', 'classroom:id,name']);

        $questions = $catExam->questions()
            ->get(['id', 'question_text', 'question_type', 'options', 'points', 'sort_order']);

        $answers = CatAnswer::where('cat_attempt_id', $attempt->id)
            ->pluck('selected_option', 'cat_question_id');

        $expiresAt = $attempt->started_at->copy()->addMinutes($catExam->duration_minutes);
        $remainingSeconds = (int) floor(max(0, now()->diffInSeconds($expiresAt, false)));

        return Inertia::render('cat/take', [
            'exam' => $catExam,
            'attempt' => $attempt,
            'questions' => $questions,
            'answers' => $answers,
            'remainingSeconds' => $remainingSeconds,
        ]);
    }

    public function saveAnswer(Request $request, CatExam $catExam): JsonResponse
    {
        $student = $request->user()->student;
        if (! $student) {
            abort(403);
        }

        $attempt = CatAttempt::where('cat_exam_id', $catExam->id)
            ->where('student_id', $student->id)
            ->where('status', 'in_progress')
            ->firstOrFail();

        $validated = $request->validate([
            'question_id' => ['required', 'exists:cat_questions,id'],
            'selected_option' => ['required', 'in:A,B,C,D'],
        ]);

        $question = CatQuestion::where('cat_exam_id', $catExam->id)
            ->findOrFail($validated['question_id']);

        $isCorrect = $question->correct_option === $validated['selected_option'];

        CatAnswer::updateOrCreate(
            ['cat_attempt_id' => $attempt->id, 'cat_question_id' => $question->id],
            [
                'selected_option' => $validated['selected_option'],
                'is_correct' => $isCorrect,
                'points_earned' => $isCorrect ? $question->points : 0,
            ]
        );

        return response()->json(['saved' => true]);
    }

    public function submitAttempt(Request $request, CatExam $catExam): RedirectResponse
    {
        $student = $request->user()->student;
        if (! $student) {
            abort(403);
        }

        $attempt = CatAttempt::where('cat_exam_id', $catExam->id)
            ->where('student_id', $student->id)
            ->firstOrFail();

        if ($attempt->status === 'in_progress') {
            $submittedAnswers = $request->input('answers', []);

            DB::transaction(function () use ($attempt, $catExam, $submittedAnswers) {
                if (is_array($submittedAnswers) && count($submittedAnswers) > 0) {
                    $questions = $catExam->questions()->get()->keyBy('id');
                    foreach ($submittedAnswers as $qId => $opt) {
                        $question = $questions->get((int) $qId);
                        if (! $question || ! in_array($opt, ['A', 'B', 'C', 'D'], true)) {
                            continue;
                        }
                        $isCorrect = $question->correct_option === $opt;
                        CatAnswer::updateOrCreate(
                            ['cat_attempt_id' => $attempt->id, 'cat_question_id' => $question->id],
                            [
                                'selected_option' => $opt,
                                'is_correct' => $isCorrect,
                                'points_earned' => $isCorrect ? $question->points : 0,
                            ]
                        );
                    }
                }

                $totalPoints = (int) $catExam->questions()->sum('points');
                $earnedPoints = (int) $attempt->answers()->sum('points_earned');
                $score = $totalPoints > 0 ? round(($earnedPoints / $totalPoints) * 100, 2) : 0;

                $attempt->update([
                    'submitted_at' => now(),
                    'total_points' => $totalPoints,
                    'earned_points' => $earnedPoints,
                    'score' => $score,
                    'status' => 'graded',
                ]);

                if ($catExam->auto_sync_to_grade) {
                    $this->syncAttemptToGrade($catExam, $attempt);
                }
            });
        }

        $request->session()->forget("cat_unlocked_{$catExam->id}");

        return redirect()->route('cat.result', $catExam)->with('success', 'Ujian CAT selesai! Nilai otomatis masuk ke nilai akademik Anda.');
    }

    public function result(Request $request, CatExam $catExam): Response
    {
        $student = $request->user()->student;
        if (! $student) {
            abort(403);
        }

        $attempt = CatAttempt::where('cat_exam_id', $catExam->id)
            ->where('student_id', $student->id)
            ->firstOrFail();

        $catExam->load(['subject:id,code,name,kkm', 'classroom:id,name']);

        return Inertia::render('cat/result', [
            'exam' => $catExam,
            'attempt' => $attempt,
            'correctCount' => $attempt->answers()->where('is_correct', true)->count(),
            'totalQuestions' => $catExam->questions()->count(),
        ]);
    }

    public function syncGrades(CatExam $catExam): RedirectResponse
    {
        $attempts = CatAttempt::where('cat_exam_id', $catExam->id)
            ->whereIn('status', ['submitted', 'graded'])
            ->get();

        $synced = 0;
        DB::transaction(function () use ($attempts, $catExam, &$synced) {
            foreach ($attempts as $attempt) {
                if ($this->syncAttemptToGrade($catExam, $attempt)) {
                    $synced++;
                }
            }
        });

        AuditService::log('cat_exam.grades_synced', $catExam, null, ['synced' => $synced]);

        return back()->with('success', "Berhasil menyinkronkan {$synced} nilai CAT ke komponen nilai siswa.");
    }

    private function syncAttemptToGrade(CatExam $catExam, CatAttempt $attempt): bool
    {
        $isLocked = ReportCard::where('student_id', $attempt->student_id)
            ->where('classroom_id', $catExam->classroom_id)
            ->where('semester_id', $catExam->semester_id)
            ->where('is_locked', true)
            ->exists();

        if ($isLocked || $attempt->score === null) {
            return false;
        }

        $subject = Subject::find($catExam->subject_id);
        if (! $subject) {
            return false;
        }

        $components = GradeComponent::where('school_id', $catExam->school_id)
            ->where('subject_id', $subject->id)
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        if ($components->isEmpty()) {
            $components = GradeComponent::where('school_id', $catExam->school_id)
                ->whereNull('subject_id')
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->get();
        }

        $targetComp = $components->firstWhere('code', $catExam->target_component_code)
            ?? $components->first();

        if (! $targetComp) {
            return false;
        }

        $grade = Grade::firstOrCreate(
            [
                'student_id' => $attempt->student_id,
                'subject_id' => $catExam->subject_id,
                'classroom_id' => $catExam->classroom_id,
                'semester_id' => $catExam->semester_id,
            ],
            [
                'teacher_id' => $catExam->teacher_id,
                'status' => 'draft',
            ]
        );

        GradeDetail::updateOrCreate(
            ['grade_id' => $grade->id, 'grade_component_id' => $targetComp->id],
            [
                'component_code' => $targetComp->code,
                'score' => $attempt->score,
                'notes' => 'Nilai otomatis dari CAT: '.$catExam->title,
            ]
        );

        // Recalculate weighted final score across all filled details
        $details = $grade->details()->get()->keyBy('grade_component_id');
        $weighted = 0.0;
        $weightUsed = 0.0;
        foreach ($components as $comp) {
            $det = $details->get($comp->id);
            if ($det && $det->score !== null) {
                $weighted += ((float) $det->score) * ((float) $comp->weight);
                $weightUsed += (float) $comp->weight;
            }
        }

        $finalScore = $weightUsed > 0 ? round($weighted / $weightUsed, 2) : (float) $attempt->score;
        $predicate = $finalScore >= 90 ? 'A' : ($finalScore >= 80 ? 'B' : ($finalScore >= $subject->kkm ? 'C' : 'D'));

        $grade->update([
            'teacher_id' => $grade->teacher_id ?? $catExam->teacher_id,
            'final_score' => $finalScore,
            'predicate' => $predicate,
            'description' => $grade->description ?: "Menunjukkan penguasaan yang {$this->predicateWord($predicate)} dalam capaian pembelajaran mata pelajaran {$subject->name}.",
        ]);

        $attempt->update(['synced_to_grade_at' => now()]);

        return true;
    }

    private function predicateWord(string $predicate): string
    {
        return match ($predicate) {
            'A' => 'sangat baik',
            'B' => 'baik',
            'C' => 'cukup',
            default => 'perlu bimbingan',
        };
    }
}
