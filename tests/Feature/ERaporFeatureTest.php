<?php

namespace Tests\Feature;

use App\Models\CatAttempt;
use App\Models\CatExam;
use App\Models\Classroom;
use App\Models\Grade;
use App\Models\GradeComponent;
use App\Models\GradeDetail;
use App\Models\ReportCard;
use App\Models\Semester;
use App\Models\Student;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ERaporFeatureTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_login_page_renders_successfully(): void
    {
        $response = $this->get('/login');
        $response->assertStatus(200);
    }

    public function test_admin_can_access_dashboard_and_master_data(): void
    {
        $admin = User::where('email', 'admin@sman1nusantara.sch.id')->firstOrFail();

        $this->actingAs($admin)->get('/dashboard')->assertStatus(200);
        $this->actingAs($admin)->get('/master/students')->assertStatus(200);
        $this->actingAs($admin)->get('/master/teachers')->assertStatus(200);
        $this->actingAs($admin)->get('/master/classrooms')->assertStatus(200);
        $this->actingAs($admin)->get('/master/subjects')->assertStatus(200);
    }

    public function test_siswa_cannot_access_master_data_or_other_routes(): void
    {
        $siswa = User::where('email', 'siswa@sman1nusantara.sch.id')->firstOrFail();

        $this->actingAs($siswa)->get('/dashboard')->assertStatus(200);
        $this->actingAs($siswa)->get('/master/students')->assertStatus(403);
        $this->actingAs($siswa)->get('/grades')->assertStatus(200);
        $this->actingAs($siswa)->get('/report-cards')->assertStatus(200);
    }

    public function test_guru_can_save_grades_without_duplication_and_calculate_final_score(): void
    {
        $guru = User::where('email', 'budi.guru@sman1nusantara.sch.id')->firstOrFail();
        $classroom = Classroom::where('name', 'X-2')->firstOrFail();
        $subject = Subject::where('code', 'PAI')->firstOrFail();
        $student = Student::where('nis', '2025006')->firstOrFail();
        $semester = Semester::where('is_active', true)->firstOrFail();

        $components = GradeComponent::whereNull('subject_id')->get();
        $scores = [];
        foreach ($components as $c) {
            $scores[$c->code] = 85;
        }

        $payload = [
            'classroom_id' => $classroom->id,
            'subject_id' => $subject->id,
            'status' => 'draft',
            'records' => [
                [
                    'student_id' => $student->id,
                    'scores' => $scores,
                    'remedial_score' => null,
                    'enrichment_score' => null,
                    'description' => 'Capaian sangat baik',
                ],
            ],
        ];

        $this->actingAs($guru)->post('/grades/bulk', $payload)->assertRedirect();
        $this->actingAs($guru)->post('/grades/bulk', $payload)->assertRedirect();

        $count = Grade::where('student_id', $student->id)
            ->where('subject_id', $subject->id)
            ->where('classroom_id', $classroom->id)
            ->where('semester_id', $semester->id)
            ->count();

        $this->assertEquals(1, $count);
        $grade = Grade::where('student_id', $student->id)->where('subject_id', $subject->id)->first();
        $this->assertEquals(85.0, $grade->final_score);
        $this->assertEquals('B', $grade->predicate);
    }

    public function test_report_card_pdf_and_public_verification_work(): void
    {
        $kepsek = User::where('email', 'kepsek@sman1nusantara.sch.id')->firstOrFail();
        $rc = ReportCard::firstOrFail();

        $this->actingAs($kepsek)->get("/report-cards/{$rc->id}")->assertStatus(200);
        $this->actingAs($kepsek)->get("/report-cards/{$rc->id}/pdf")
            ->assertStatus(200)
            ->assertHeader('content-type', 'application/pdf');

        $this->get("/verify/{$rc->verification_code}")->assertStatus(200);
    }

    public function test_student_can_take_cat_exam_and_score_auto_syncs_to_grade(): void
    {
        $guru = User::where('email', 'budi.guru@sman1nusantara.sch.id')->firstOrFail();
        $siswa = User::where('email', 'siswa@sman1nusantara.sch.id')->firstOrFail();
        $student = Student::where('user_id', $siswa->id)->firstOrFail();
        $exam = CatExam::with('questions')->firstOrFail();

        // Ensure report card is not locked so auto-sync can update the grade
        ReportCard::where('student_id', $student->id)->update(['is_locked' => false]);

        // Teacher can view CAT list and manage page
        $this->actingAs($guru)->get('/cat')->assertStatus(200);
        $this->actingAs($guru)->get("/cat/{$exam->id}/manage")->assertStatus(200);

        // Student cannot start exam without valid token
        $this->actingAs($siswa)->get('/cat')->assertStatus(200);
        $this->actingAs($siswa)->post("/cat/{$exam->id}/start", ['exam_token' => 'SALAH'])
            ->assertSessionHasErrors('exam_token');

        // Student can start exam with valid token
        $this->actingAs($siswa)->post("/cat/{$exam->id}/start", ['exam_token' => $exam->exam_token])
            ->assertRedirect("/cat/{$exam->id}/take");
        $this->actingAs($siswa)->get("/cat/{$exam->id}/take")->assertStatus(200);

        // Locking exam (when minimized/exited) requires re-entering token
        $this->actingAs($siswa)->postJson("/cat/{$exam->id}/lock")->assertStatus(200);
        $this->actingAs($siswa)->get("/cat/{$exam->id}/take")->assertRedirect('/cat');
        $this->actingAs($siswa)->postJson("/cat/{$exam->id}/unlock", ['exam_token' => 'SALAH'])->assertStatus(422);
        $this->actingAs($siswa)->postJson("/cat/{$exam->id}/unlock", ['exam_token' => $exam->exam_token])->assertStatus(200);
        $this->actingAs($siswa)->get("/cat/{$exam->id}/take")->assertStatus(200);

        // Teacher can regenerate token and expired token auto-rotates after 10 minutes
        $oldToken = $exam->exam_token;
        $this->actingAs($guru)->post("/cat/{$exam->id}/regenerate-token")->assertRedirect();
        $rotatedToken = $exam->fresh()->exam_token;
        $this->assertNotEquals($oldToken, $rotatedToken);

        $exam->forceFill(['token_expires_at' => now()->subSecond()])->save();
        $this->actingAs($guru)->get("/cat/{$exam->id}/manage")->assertStatus(200);
        $this->assertNotEquals($rotatedToken, $exam->fresh()->exam_token);

        // Answer all seeded questions correctly
        foreach ($exam->questions as $question) {
            $this->actingAs($siswa)->postJson("/cat/{$exam->id}/answer", [
                'question_id' => $question->id,
                'selected_option' => $question->correct_option,
            ])->assertStatus(200)->assertJson(['saved' => true]);
        }

        // Submit exam
        $this->actingAs($siswa)->post("/cat/{$exam->id}/submit")
            ->assertRedirect("/cat/{$exam->id}/result");

        $attempt = CatAttempt::where('cat_exam_id', $exam->id)
            ->where('student_id', $student->id)
            ->firstOrFail();

        $this->assertEquals('graded', $attempt->status);
        $this->assertEquals(100.0, (float) $attempt->score);
        $this->assertNotNull($attempt->synced_to_grade_at);

        // Verify score synced into GradeDetail for target_component_code
        $grade = Grade::where('student_id', $student->id)
            ->where('classroom_id', $exam->classroom_id)
            ->where('subject_id', $exam->subject_id)
            ->where('semester_id', $exam->semester_id)
            ->firstOrFail();

        $component = GradeComponent::where('code', $exam->target_component_code)->firstOrFail();
        $detail = GradeDetail::where('grade_id', $grade->id)
            ->where('grade_component_id', $component->id)
            ->firstOrFail();

        $this->assertEquals(100.0, (float) $detail->score);
        $this->actingAs($siswa)->get("/cat/{$exam->id}/result")->assertStatus(200);
    }

    public function test_tahfidz_report_and_pdf_work(): void
    {
        $guru = User::where('email', 'budi.guru@sman1nusantara.sch.id')->firstOrFail();
        $siswa = User::where('email', 'siswa@sman1nusantara.sch.id')->firstOrFail();
        $student = Student::where('user_id', $siswa->id)->firstOrFail();

        $this->actingAs($guru)->get('/tahfidz')->assertStatus(200);
        $assessment = \App\Models\TahfidzAssessment::where('student_id', $student->id)->firstOrFail();
        $this->actingAs($guru)->put("/tahfidz/{$assessment->id}", [
            'juz' => $assessment->juz,
            'surah_name' => $assessment->surah_name,
            'kelancaran' => 99,
            'makhraj' => 98,
            'tajwid' => 97,
        ])->assertRedirect();
        $this->assertEquals(98.0, (float) $assessment->fresh()->nilai);

        $this->actingAs($siswa)->get('/tahfidz')->assertStatus(200);
        $this->actingAs($siswa)->get("/tahfidz/{$student->id}/pdf")
            ->assertStatus(200)
            ->assertHeader('content-type', 'application/pdf');
    }
}
