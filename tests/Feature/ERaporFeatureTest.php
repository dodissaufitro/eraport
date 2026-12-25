<?php

namespace Tests\Feature;

use App\Models\Classroom;
use App\Models\Grade;
use App\Models\GradeComponent;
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
}
