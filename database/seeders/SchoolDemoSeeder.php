<?php

namespace Database\Seeders;

use App\Models\Announcement;
use App\Models\AppNotification;
use App\Models\Attendance;
use App\Models\Classroom;
use App\Models\Curriculum;
use App\Models\Extracurricular;
use App\Models\Grade;
use App\Models\GradeComponent;
use App\Models\GradeDetail;
use App\Models\LearningObjective;
use App\Models\ParentModel;
use App\Models\ReportCard;
use App\Models\ReportCardApproval;
use App\Models\ReportCardNote;
use App\Models\ReportCardSubject;
use App\Models\Role;
use App\Models\School;
use App\Models\SchoolYear;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentClassroom;
use App\Models\StudentExtracurricular;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TeacherSubject;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class SchoolDemoSeeder extends Seeder
{
    public function run(): void
    {
        $password = Hash::make('password');

        // 1. School
        $school = School::updateOrCreate(
            ['npsn' => '20219876'],
            [
                'name' => "Ma'had Shahibul Qur'an wa Sunnah",
                'nss' => '301020304001',
                'education_level' => 'SMA',
                'accreditation' => 'A',
                'address' => 'Jl. Pendidikan Merdeka No. 45, Kebayoran Baru',
                'village' => 'Senayan',
                'district' => 'Kebayoran Baru',
                'city' => 'Jakarta Selatan',
                'province' => 'DKI Jakarta',
                'postal_code' => '12190',
                'phone' => '(021) 7201234',
                'email' => 'info@sman1nusantara.sch.id',
                'website' => 'https://sman1nusantara.sch.id',
                'principal_name' => 'Dr. H. Ahmad Fauzi, M.Pd.',
                'principal_nip' => '196805121994031004',
                'is_active' => true,
            ]
        );

        // 2. School Year & Semesters
        $schoolYear = SchoolYear::updateOrCreate(
            ['school_id' => $school->id, 'name' => '2025/2026'],
            ['start_date' => '2025-07-14', 'end_date' => '2026-06-20', 'is_active' => true]
        );

        $semGanjil = Semester::updateOrCreate(
            ['school_year_id' => $schoolYear->id, 'semester_number' => 1],
            [
                'name' => 'Ganjil',
                'start_date' => '2025-07-14',
                'end_date' => '2025-12-20',
                'grade_deadline' => '2025-12-15',
                'report_date' => '2025-12-20',
                'report_place' => 'Jakarta Selatan',
                'is_active' => true,
            ]
        );

        Semester::updateOrCreate(
            ['school_year_id' => $schoolYear->id, 'semester_number' => 2],
            [
                'name' => 'Genap',
                'start_date' => '2026-01-05',
                'end_date' => '2026-06-20',
                'grade_deadline' => '2026-06-15',
                'report_date' => '2026-06-20',
                'report_place' => 'Jakarta Selatan',
                'is_active' => false,
            ]
        );

        // 3. Curriculum
        $curriculum = Curriculum::updateOrCreate(
            ['school_id' => $school->id, 'code' => 'KURMER'],
            [
                'name' => 'Kurikulum Merdeka',
                'description' => 'Kurikulum Merdeka berbasis capaian pembelajaran dan penguatan Profil Pelajar Pancasila.',
                'is_active' => true,
            ]
        );

        // 4. Users for Admin, Kepala Sekolah
        $superAdmin = User::updateOrCreate(
            ['email' => 'superadmin@eraport.sch.id'],
            ['school_id' => $school->id, 'name' => 'Super Admin Sistem', 'phone' => '08110000001', 'password' => $password, 'is_active' => true]
        );
        $superAdmin->roles()->sync([Role::where('name', 'super_admin')->first()->id]);

        $adminSekolah = User::updateOrCreate(
            ['email' => 'admin@sman1nusantara.sch.id'],
            ['school_id' => $school->id, 'name' => 'Siti Aminah, S.Kom.', 'phone' => '08110000002', 'password' => $password, 'is_active' => true]
        );
        $adminSekolah->roles()->sync([Role::where('name', 'admin_sekolah')->first()->id]);

        $kepalaSekolah = User::updateOrCreate(
            ['email' => 'kepsek@sman1nusantara.sch.id'],
            ['school_id' => $school->id, 'name' => 'Dr. H. Ahmad Fauzi, M.Pd.', 'phone' => '08110000003', 'password' => $password, 'is_active' => true]
        );
        $kepalaSekolah->roles()->sync([Role::where('name', 'kepala_sekolah')->first()->id]);

        // 5. Teachers (including Wali Kelas + Guru Mapel)
        $teacherData = [
            ['name' => 'Budi Santoso, S.Pd.', 'email' => 'budi.guru@sman1nusantara.sch.id', 'nip' => '198503102010011001', 'gender' => 'L', 'is_wali' => true],
            ['name' => 'Dewi Lestari, M.Pd.', 'email' => 'dewi.guru@sman1nusantara.sch.id', 'nip' => '198707152011012002', 'gender' => 'P', 'is_wali' => true],
            ['name' => 'Rudi Hartono, S.Si.', 'email' => 'rudi.guru@sman1nusantara.sch.id', 'nip' => '199001202014021003', 'gender' => 'L', 'is_wali' => false],
            ['name' => 'Nurul Hidayah, S.Pd.', 'email' => 'nurul.guru@sman1nusantara.sch.id', 'nip' => '199205052015022004', 'gender' => 'P', 'is_wali' => false],
            ['name' => 'Agus Pratama, S.Kom.', 'email' => 'agus.guru@sman1nusantara.sch.id', 'nip' => '199311122018011005', 'gender' => 'L', 'is_wali' => false],
        ];

        $guruRoleId = Role::where('name', 'guru_mapel')->first()->id;
        $waliRoleId = Role::where('name', 'wali_kelas')->first()->id;

        $teachers = [];
        foreach ($teacherData as $idx => $td) {
            $tUser = User::updateOrCreate(
                ['email' => $td['email']],
                ['school_id' => $school->id, 'name' => $td['name'], 'phone' => '081200000'.($idx + 1), 'password' => $password, 'is_active' => true]
            );
            $roleIds = $td['is_wali'] ? [$guruRoleId, $waliRoleId] : [$guruRoleId];
            $tUser->roles()->sync($roleIds);

            $teachers[] = Teacher::updateOrCreate(
                ['school_id' => $school->id, 'nip' => $td['nip']],
                [
                    'user_id' => $tUser->id,
                    'nuptk' => '453276'.($idx + 1000000000),
                    'name' => $td['name'],
                    'gender' => $td['gender'],
                    'phone' => '081200000'.($idx + 1),
                    'email' => $td['email'],
                    'education' => 'S1/S2 Pendidikan',
                    'employment_status' => 'PNS',
                    'is_active' => true,
                ]
            );
        }

        // 6. Classrooms
        $classrooms = [
            Classroom::updateOrCreate(
                ['school_id' => $school->id, 'school_year_id' => $schoolYear->id, 'name' => 'X-1'],
                ['curriculum_id' => $curriculum->id, 'homeroom_teacher_id' => $teachers[0]->id, 'grade_level' => '10', 'major' => 'Umum', 'capacity' => 36, 'room_number' => 'R.101']
            ),
            Classroom::updateOrCreate(
                ['school_id' => $school->id, 'school_year_id' => $schoolYear->id, 'name' => 'X-2'],
                ['curriculum_id' => $curriculum->id, 'homeroom_teacher_id' => $teachers[1]->id, 'grade_level' => '10', 'major' => 'Umum', 'capacity' => 36, 'room_number' => 'R.102']
            ),
        ];

        // 7. Subjects
        $subjectList = [
            ['code' => 'PAI', 'name' => 'Pendidikan Agama dan Budi Pekerti', 'category' => 'Wajib', 'kkm' => 75, 'sort_order' => 1],
            ['code' => 'PKN', 'name' => 'Pendidikan Pancasila', 'category' => 'Wajib', 'kkm' => 75, 'sort_order' => 2],
            ['code' => 'IND', 'name' => 'Bahasa Indonesia', 'category' => 'Wajib', 'kkm' => 75, 'sort_order' => 3],
            ['code' => 'MTK', 'name' => 'Matematika', 'category' => 'Wajib', 'kkm' => 75, 'sort_order' => 4],
            ['code' => 'ING', 'name' => 'Bahasa Inggris', 'category' => 'Wajib', 'kkm' => 75, 'sort_order' => 5],
            ['code' => 'INF', 'name' => 'Informatika', 'category' => 'Wajib', 'kkm' => 75, 'sort_order' => 6],
        ];

        $subjects = [];
        foreach ($subjectList as $s) {
            $subjects[] = Subject::updateOrCreate(
                ['school_id' => $school->id, 'code' => $s['code']],
                array_merge($s, ['curriculum_id' => $curriculum->id, 'is_active' => true])
            );
        }

        // Learning Objectives
        foreach ($subjects as $sub) {
            LearningObjective::updateOrCreate(
                ['subject_id' => $sub->id, 'grade_level' => '10', 'code' => $sub->code.'-CP1'],
                [
                    'curriculum_id' => $curriculum->id,
                    'semester_number' => 1,
                    'description' => 'Memahami konsep dasar dan penerapan materi '.$sub->name.' secara kritis dan kreatif.',
                ]
            );
        }

        // 8. Teacher-Subject Assignments
        foreach ($classrooms as $classroom) {
            foreach ($subjects as $sIdx => $subject) {
                $teacher = $teachers[$sIdx % count($teachers)];
                TeacherSubject::updateOrCreate(
                    [
                        'teacher_id' => $teacher->id,
                        'subject_id' => $subject->id,
                        'classroom_id' => $classroom->id,
                        'semester_id' => $semGanjil->id,
                    ],
                    ['school_year_id' => $schoolYear->id]
                );
            }
        }

        // 9. Grade Components (Default School)
        $componentsData = [
            ['code' => 'tugas', 'name' => 'Tugas', 'weight' => 15, 'sort_order' => 1],
            ['code' => 'formatif', 'name' => 'Formatif', 'weight' => 20, 'sort_order' => 2],
            ['code' => 'sumatif', 'name' => 'Sumatif', 'weight' => 25, 'sort_order' => 3],
            ['code' => 'praktik', 'name' => 'Praktik', 'weight' => 15, 'sort_order' => 4],
            ['code' => 'proyek', 'name' => 'Proyek', 'weight' => 10, 'sort_order' => 5],
            ['code' => 'ujian', 'name' => 'Ujian Akhir', 'weight' => 15, 'sort_order' => 6],
        ];

        $gradeComponents = [];
        foreach ($componentsData as $comp) {
            $gradeComponents[] = GradeComponent::updateOrCreate(
                ['school_id' => $school->id, 'subject_id' => null, 'semester_id' => null, 'code' => $comp['code']],
                array_merge($comp, ['is_active' => true])
            );
        }

        // 10. Extracurriculars
        $ekskulPramuka = Extracurricular::updateOrCreate(
            ['school_id' => $school->id, 'name' => 'Pramuka'],
            ['description' => 'Kegiatan kepramukaan wajib untuk pembentukan karakter dan kemandirian.', 'coach_name' => 'Kak Hendra Wijaya', 'schedule' => 'Jumat, 15:00 WIB', 'is_active' => true]
        );
        $ekskulRobotik = Extracurricular::updateOrCreate(
            ['school_id' => $school->id, 'name' => 'Robotika & Coding'],
            ['description' => 'Pengembangan teknologi mikrokontroler dan pemrograman.', 'coach_name' => 'Agus Pratama, S.Kom.', 'schedule' => 'Sabtu, 09:00 WIB', 'is_active' => true]
        );

        // 11. Students & Parents
        $siswaRoleId = Role::where('name', 'siswa')->first()->id;
        $ortuRoleId = Role::where('name', 'orang_tua')->first()->id;

        $studentNames = [
            ['nis' => '2025001', 'nisn' => '0091234501', 'name' => 'Andi Wijaya', 'gender' => 'L', 'class_idx' => 0],
            ['nis' => '2025002', 'nisn' => '0091234502', 'name' => 'Siti Rahmawati', 'gender' => 'P', 'class_idx' => 0],
            ['nis' => '2025003', 'nisn' => '0091234503', 'name' => 'Dimas Saputra', 'gender' => 'L', 'class_idx' => 0],
            ['nis' => '2025004', 'nisn' => '0091234504', 'name' => 'Aulia Putri', 'gender' => 'P', 'class_idx' => 0],
            ['nis' => '2025005', 'nisn' => '0091234505', 'name' => 'Fajar Nugroho', 'gender' => 'L', 'class_idx' => 0],
            ['nis' => '2025006', 'nisn' => '0091234506', 'name' => 'Nadia Kusuma', 'gender' => 'P', 'class_idx' => 1],
            ['nis' => '2025007', 'nisn' => '0091234507', 'name' => 'Reza Mahendra', 'gender' => 'L', 'class_idx' => 1],
            ['nis' => '2025008', 'nisn' => '0091234508', 'name' => 'Citra Melati', 'gender' => 'P', 'class_idx' => 1],
        ];

        $students = [];
        foreach ($studentNames as $idx => $sn) {
            $sEmail = $idx === 0 ? 'siswa@sman1nusantara.sch.id' : 'siswa'.($idx + 1).'@sman1nusantara.sch.id';
            $sUser = User::updateOrCreate(
                ['email' => $sEmail],
                ['school_id' => $school->id, 'name' => $sn['name'], 'password' => $password, 'is_active' => true]
            );
            $sUser->roles()->sync([$siswaRoleId]);

            $student = Student::updateOrCreate(
                ['school_id' => $school->id, 'nis' => $sn['nis']],
                [
                    'user_id' => $sUser->id,
                    'nisn' => $sn['nisn'],
                    'name' => $sn['name'],
                    'gender' => $sn['gender'],
                    'birth_place' => 'Jakarta',
                    'birth_date' => '2009-0'.(($idx % 8) + 1).'-15',
                    'religion' => 'Islam',
                    'address' => 'Jl. Melati No. '.($idx + 10).', Jakarta Selatan',
                    'email' => $sEmail,
                    'status' => 'aktif',
                ]
            );
            $students[] = $student;

            $classroom = $classrooms[$sn['class_idx']];
            StudentClassroom::updateOrCreate(
                ['student_id' => $student->id, 'school_year_id' => $schoolYear->id],
                ['classroom_id' => $classroom->id, 'status' => 'aktif']
            );

            // Attendance
            Attendance::updateOrCreate(
                ['student_id' => $student->id, 'classroom_id' => $classroom->id, 'semester_id' => $semGanjil->id],
                [
                    'present_days' => 92 - ($idx % 3),
                    'sick_days' => $idx % 2,
                    'permission_days' => $idx % 3 === 0 ? 1 : 0,
                    'absent_days' => 0,
                    'late_days' => $idx % 2,
                    'recorded_by' => $teachers[$sn['class_idx']]->user_id,
                ]
            );

            // Extracurricular
            StudentExtracurricular::updateOrCreate(
                ['student_id' => $student->id, 'extracurricular_id' => $ekskulPramuka->id, 'semester_id' => $semGanjil->id],
                [
                    'classroom_id' => $classroom->id,
                    'grade' => $idx % 2 === 0 ? 'Sangat Baik' : 'Baik',
                    'description' => 'Aktif mengikuti kegiatan kepramukaan dan menunjukkan kedisiplinan yang baik.',
                ]
            );
            if ($idx < 3) {
                StudentExtracurricular::updateOrCreate(
                    ['student_id' => $student->id, 'extracurricular_id' => $ekskulRobotik->id, 'semester_id' => $semGanjil->id],
                    [
                        'classroom_id' => $classroom->id,
                        'grade' => 'Sangat Baik',
                        'description' => 'Mampu merakit dan memprogram sensor dasar dengan sangat baik.',
                    ]
                );
            }

            // Sample Grades for all subjects
            foreach ($subjects as $sIdx => $subject) {
                $base = 80 + (($idx * 3 + $sIdx * 5) % 16);
                $teacher = $teachers[$sIdx % count($teachers)];
                $grade = Grade::updateOrCreate(
                    [
                        'student_id' => $student->id,
                        'subject_id' => $subject->id,
                        'classroom_id' => $classroom->id,
                        'semester_id' => $semGanjil->id,
                    ],
                    [
                        'teacher_id' => $teacher->id,
                        'final_score' => $base,
                        'predicate' => $base >= 90 ? 'A' : ($base >= 80 ? 'B' : ($base >= 75 ? 'C' : 'D')),
                        'description' => 'Menunjukkan penguasaan yang '.($base >= 90 ? 'sangat baik' : 'baik').' dalam kompetensi dasar '.$subject->name.'.',
                        'status' => $idx < 3 ? 'final' : 'draft',
                        'finalized_at' => $idx < 3 ? now() : null,
                    ]
                );

                foreach ($gradeComponents as $gc) {
                    GradeDetail::updateOrCreate(
                        ['grade_id' => $grade->id, 'grade_component_id' => $gc->id],
                        ['component_code' => $gc->code, 'score' => min(100, max(65, $base + (($gc->sort_order % 3) - 1) * 2))]
                    );
                }
            }
        }

        // Parent Demo Account linked to first 2 students
        $ortuUser = User::updateOrCreate(
            ['email' => 'ortu@sman1nusantara.sch.id'],
            ['school_id' => $school->id, 'name' => 'Hendra Wijaya (Orang Tua)', 'phone' => '08130000001', 'password' => $password, 'is_active' => true]
        );
        $ortuUser->roles()->sync([$ortuRoleId]);

        $parent = ParentModel::updateOrCreate(
            ['school_id' => $school->id, 'email' => 'ortu@sman1nusantara.sch.id'],
            [
                'user_id' => $ortuUser->id,
                'nik' => '3174011203750001',
                'name' => 'Hendra Wijaya',
                'gender' => 'L',
                'phone' => '08130000001',
                'occupation' => 'Wiraswasta',
                'address' => 'Jl. Melati No. 10, Jakarta Selatan',
            ]
        );
        $parent->students()->sync([$students[0]->id => ['relationship' => 'ayah', 'is_primary' => true]]);

        // Sample Published Report Card for Student 1 (Andi Wijaya) so Student/Parent/Kepsek views have rich data immediately
        $student1 = $students[0];
        $rc1 = ReportCard::updateOrCreate(
            ['student_id' => $student1->id, 'classroom_id' => $classrooms[0]->id, 'semester_id' => $semGanjil->id],
            [
                'school_year_id' => $schoolYear->id,
                'homeroom_teacher_id' => $teachers[0]->id,
                'homeroom_teacher_name' => $teachers[0]->name,
                'homeroom_teacher_nip' => $teachers[0]->nip,
                'principal_name' => $school->principal_name,
                'principal_nip' => $school->principal_nip,
                'average_score' => 87.50,
                'class_rank' => 1,
                'sick_days' => 0,
                'permission_days' => 1,
                'absent_days' => 0,
                'promotion_status' => 'belum_ditentukan',
                'achievements' => 'Juara 2 Olimpiade Sains Tingkat Kota Bidang Informatika',
                'status' => 'diterbitkan',
                'verification_code' => Str::upper(Str::random(12)),
                'issued_place' => 'Jakarta Selatan',
                'issued_date' => '2025-12-20',
                'approved_by' => $kepalaSekolah->id,
                'approved_at' => now()->subDays(2),
                'published_at' => now()->subDay(),
                'is_locked' => true,
            ]
        );

        foreach ($subjects as $subject) {
            $grade = Grade::where('student_id', $student1->id)
                ->where('subject_id', $subject->id)
                ->where('semester_id', $semGanjil->id)
                ->first();

            if ($grade) {
                ReportCardSubject::updateOrCreate(
                    ['report_card_id' => $rc1->id, 'subject_id' => $subject->id],
                    [
                        'subject_name' => $subject->name,
                        'subject_category' => $subject->category,
                        'kkm' => $subject->kkm,
                        'final_score' => $grade->final_score,
                        'predicate' => $grade->predicate,
                        'description' => $grade->description,
                        'sort_order' => $subject->sort_order,
                    ]
                );
            }
        }

        ReportCardNote::updateOrCreate(
            ['student_id' => $student1->id, 'classroom_id' => $classrooms[0]->id, 'semester_id' => $semGanjil->id, 'note_type' => 'wali_kelas'],
            [
                'report_card_id' => $rc1->id,
                'author_id' => $teachers[0]->user_id,
                'content' => 'Pertahankan semangat belajar dan prestasi akademik maupun non-akademik di semester berikutnya.',
            ]
        );

        ReportCardApproval::firstOrCreate(
            ['report_card_id' => $rc1->id, 'action' => 'approve'],
            ['acted_by' => $kepalaSekolah->id, 'notes' => 'Disetujui dan disahkan oleh Kepala Sekolah.', 'acted_at' => now()->subDays(2)]
        );

        // Announcement & Notification
        Announcement::firstOrCreate(
            ['school_id' => $school->id, 'title' => 'Batas Akhir Pengisian Nilai Semester Ganjil 2025/2026'],
            [
                'author_id' => $adminSekolah->id,
                'content' => 'Kepada seluruh Bapak/Ibu Guru Mata Pelajaran dan Wali Kelas, mohon segera menyelesaikan input nilai dan deskripsi capaian sebelum tanggal 15 Desember 2025.',
                'is_published' => true,
                'published_at' => now(),
            ]
        );

        AppNotification::firstOrCreate(
            ['user_id' => $teachers[0]->user_id, 'title' => 'Pengingat Batas Input Nilai'],
            ['message' => 'Batas akhir input nilai Semester Ganjil 2025/2026 adalah 15 Desember 2025.', 'type' => 'info', 'link' => '/grades']
        );
    }
}
