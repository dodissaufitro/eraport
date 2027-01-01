<?php

namespace Database\Seeders;

use App\Models\CatExam;
use App\Models\CatQuestion;
use App\Models\Classroom;
use App\Models\School;
use App\Models\Semester;
use App\Models\Subject;
use App\Models\TeacherSubject;
use Illuminate\Database\Seeder;

class CatDemoSeeder extends Seeder
{
    public function run(): void
    {
        $school = School::first();
        $semester = Semester::where('is_active', true)->first();

        if (! $school || ! $semester) {
            return;
        }

        $classrooms = Classroom::whereIn('name', ['X-1', 'X-2'])->get();
        if ($classrooms->isEmpty()) {
            $classrooms = Classroom::take(2)->get();
        }

        $questionBank = $this->questionBank();

        foreach ($questionBank as $subjectCode => $spec) {
            $subject = Subject::where('code', $subjectCode)->first();
            if (! $subject) {
                continue;
            }

            foreach ($classrooms as $classroom) {
                $ts = TeacherSubject::where('classroom_id', $classroom->id)
                    ->where('subject_id', $subject->id)
                    ->where('semester_id', $semester->id)
                    ->first();

                $exam = CatExam::firstOrCreate(
                    [
                        'school_id' => $school->id,
                        'subject_id' => $subject->id,
                        'classroom_id' => $classroom->id,
                        'semester_id' => $semester->id,
                        'title' => $spec['title'].' - '.$subject->name,
                    ],
                    [
                        'teacher_id' => $ts?->teacher_id,
                        'description' => 'Ujian berbasis komputer (CAT). Nilai otomatis masuk ke komponen '.$spec['component_label'].' di E-Rapor.',
                        'exam_token' => $subjectCode.'10'.$classroom->id,
                        'token_expires_at' => now()->addMinutes(10),
                        'target_component_code' => $spec['target_component_code'],
                        'duration_minutes' => $spec['duration_minutes'],
                        'passing_score' => $subject->kkm,
                        'shuffle_questions' => false,
                        'show_result_to_student' => true,
                        'auto_sync_to_grade' => true,
                        'status' => 'published',
                    ]
                );

                if (empty($exam->exam_token) || $exam->token_expires_at === null) {
                    $exam->update([
                        'exam_token' => $exam->exam_token ?: ($subjectCode.'10'.$classroom->id),
                        'token_expires_at' => now()->addMinutes(10),
                    ]);
                }

                if ($exam->questions()->count() === 0) {
                    foreach ($spec['questions'] as $idx => $q) {
                        CatQuestion::create([
                            'cat_exam_id' => $exam->id,
                            'question_text' => $q['question_text'],
                            'question_type' => 'multiple_choice',
                            'options' => $q['options'],
                            'correct_option' => $q['correct_option'],
                            'points' => 20,
                            'sort_order' => $idx + 1,
                        ]);
                    }
                }
            }
        }
    }

    private function questionBank(): array
    {
        return [
            'PAI' => [
                'title' => 'Ujian Akhir Semester (CAT)',
                'target_component_code' => 'ujian',
                'component_label' => 'Ujian Akhir',
                'duration_minutes' => 45,
                'questions' => [
                    [
                        'question_text' => 'Berikut ini yang merupakan tujuan utama diturunkannya Al-Qur\'an kepada umat manusia adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Sebagai pedoman hidup (hudan lin nas)'],
                            ['key' => 'B', 'text' => 'Sebagai buku sejarah semata'],
                            ['key' => 'C', 'text' => 'Hanya untuk dibaca tanpa dipahami'],
                            ['key' => 'D', 'text' => 'Sebagai hiasan dinding rumah'],
                        ],
                        'correct_option' => 'A',
                    ],
                    [
                        'question_text' => 'Sikap jujur dalam perkataan dan perbuatan dalam Islam dikenal dengan istilah...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Amanah'],
                            ['key' => 'B', 'text' => 'Shiddiq'],
                            ['key' => 'C', 'text' => 'Tabligh'],
                            ['key' => 'D', 'text' => 'Fathanah'],
                        ],
                        'correct_option' => 'B',
                    ],
                    [
                        'question_text' => 'Menjaga titipan dan menjalankan tanggung jawab dengan sebaik-baiknya disebut...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Takabur'],
                            ['key' => 'B', 'text' => 'Riya'],
                            ['key' => 'C', 'text' => 'Amanah'],
                            ['key' => 'D', 'text' => 'Hasad'],
                        ],
                        'correct_option' => 'C',
                    ],
                    [
                        'question_text' => 'Hukum menuntut ilmu bagi setiap muslim laki-laki dan perempuan adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Sunnah'],
                            ['key' => 'B', 'text' => 'Mubah'],
                            ['key' => 'C', 'text' => 'Makruh'],
                            ['key' => 'D', 'text' => 'Wajib'],
                        ],
                        'correct_option' => 'D',
                    ],
                    [
                        'question_text' => 'Perilaku berkompetisi dalam kebaikan sebagaimana dijelaskan dalam QS. Al-Maidah ayat 48 disebut...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Fastabiqul khairat'],
                            ['key' => 'B', 'text' => 'Husnuzan'],
                            ['key' => 'C', 'text' => 'Tawadhu'],
                            ['key' => 'D', 'text' => 'Qanaah'],
                        ],
                        'correct_option' => 'A',
                    ],
                ],
            ],
            'MTK' => [
                'title' => 'Evaluasi Sumatif (CAT)',
                'target_component_code' => 'sumatif',
                'component_label' => 'Sumatif',
                'duration_minutes' => 60,
                'questions' => [
                    [
                        'question_text' => 'Hasil dari 2^5 × 2^3 adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => '2^8 = 256'],
                            ['key' => 'B', 'text' => '2^15'],
                            ['key' => 'C', 'text' => '4^8'],
                            ['key' => 'D', 'text' => '2^2 = 4'],
                        ],
                        'correct_option' => 'A',
                    ],
                    [
                        'question_text' => 'Jika 3x + 7 = 22, maka nilai x adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => '3'],
                            ['key' => 'B', 'text' => '5'],
                            ['key' => 'C', 'text' => '7'],
                            ['key' => 'D', 'text' => '15'],
                        ],
                        'correct_option' => 'B',
                    ],
                    [
                        'question_text' => 'Barisan aritmatika 4, 9, 14, 19, ... memiliki suku ke-10 sebesar...',
                        'options' => [
                            ['key' => 'A', 'text' => '44'],
                            ['key' => 'B', 'text' => '45'],
                            ['key' => 'C', 'text' => '49'],
                            ['key' => 'D', 'text' => '54'],
                        ],
                        'correct_option' => 'C',
                    ],
                    [
                        'question_text' => 'Nilai dari log_10(1000) adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => '1'],
                            ['key' => 'B', 'text' => '2'],
                            ['key' => 'C', 'text' => '10'],
                            ['key' => 'D', 'text' => '3'],
                        ],
                        'correct_option' => 'D',
                    ],
                    [
                        'question_text' => 'Sebuah segitiga siku-siku memiliki panjang sisi siku-siku 6 cm dan 8 cm. Panjang sisi miringnya adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => '10 cm'],
                            ['key' => 'B', 'text' => '12 cm'],
                            ['key' => 'C', 'text' => '14 cm'],
                            ['key' => 'D', 'text' => '48 cm'],
                        ],
                        'correct_option' => 'A',
                    ],
                ],
            ],
            'IND' => [
                'title' => 'Ujian Formatif (CAT)',
                'target_component_code' => 'formatif',
                'component_label' => 'Formatif',
                'duration_minutes' => 40,
                'questions' => [
                    [
                        'question_text' => 'Teks yang bertujuan menggambarkan suatu objek secara rinci sehingga pembaca seolah-olah melihat atau merasakannya disebut teks...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Deskripsi'],
                            ['key' => 'B', 'text' => 'Prosedur'],
                            ['key' => 'C', 'text' => 'Eksplanasi'],
                            ['key' => 'D', 'text' => 'Anekdot'],
                        ],
                        'correct_option' => 'A',
                    ],
                    [
                        'question_text' => 'Struktur teks laporan hasil observasi yang berisi gambaran umum tentang objek yang diamati adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Deskripsi manfaat'],
                            ['key' => 'B', 'text' => 'Pernyataan umum (definisi umum)'],
                            ['key' => 'C', 'text' => 'Orientasi'],
                            ['key' => 'D', 'text' => 'Koda'],
                        ],
                        'correct_option' => 'B',
                    ],
                    [
                        'question_text' => 'Penulisan kata baku yang tepat sesuai KBBI adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Aktip'],
                            ['key' => 'B', 'text' => 'Analisa'],
                            ['key' => 'C', 'text' => 'Praktik'],
                            ['key' => 'D', 'text' => 'Apotik'],
                        ],
                        'correct_option' => 'C',
                    ],
                    [
                        'question_text' => 'Cerita singkat yang lucu dan mengandung sindiran atau kritik sosial disebut...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Hikayat'],
                            ['key' => 'B', 'text' => 'Biografi'],
                            ['key' => 'C', 'text' => 'Fabel'],
                            ['key' => 'D', 'text' => 'Anekdot'],
                        ],
                        'correct_option' => 'D',
                    ],
                    [
                        'question_text' => 'Kalimat utama yang terletak di awal paragraf disebut paragraf...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Deduktif'],
                            ['key' => 'B', 'text' => 'Induktif'],
                            ['key' => 'C', 'text' => 'Campuran'],
                            ['key' => 'D', 'text' => 'Ineratif'],
                        ],
                        'correct_option' => 'A',
                    ],
                ],
            ],
            'ING' => [
                'title' => 'Daily Assessment (CAT)',
                'target_component_code' => 'ujian',
                'component_label' => 'Ujian Akhir',
                'duration_minutes' => 45,
                'questions' => [
                    [
                        'question_text' => 'Choose the correct form: "She ___ to school by bus every morning."',
                        'options' => [
                            ['key' => 'A', 'text' => 'goes'],
                            ['key' => 'B', 'text' => 'go'],
                            ['key' => 'C', 'text' => 'going'],
                            ['key' => 'D', 'text' => 'gone'],
                        ],
                        'correct_option' => 'A',
                    ],
                    [
                        'question_text' => 'What is the main purpose of a Narrative Text?',
                        'options' => [
                            ['key' => 'A', 'text' => 'To describe how to make something'],
                            ['key' => 'B', 'text' => 'To entertain or amuse the readers with a story'],
                            ['key' => 'C', 'text' => 'To persuade people to buy a product'],
                            ['key' => 'D', 'text' => 'To report scientific facts'],
                        ],
                        'correct_option' => 'B',
                    ],
                    [
                        'question_text' => '"They ___ football when it started to rain yesterday."',
                        'options' => [
                            ['key' => 'A', 'text' => 'are playing'],
                            ['key' => 'B', 'text' => 'play'],
                            ['key' => 'C', 'text' => 'were playing'],
                            ['key' => 'D', 'text' => 'have played'],
                        ],
                        'correct_option' => 'C',
                    ],
                    [
                        'question_text' => 'Which word is the synonym of "Diligent"?',
                        'options' => [
                            ['key' => 'A', 'text' => 'Lazy'],
                            ['key' => 'B', 'text' => 'Careless'],
                            ['key' => 'C', 'text' => 'Slow'],
                            ['key' => 'D', 'text' => 'Hardworking'],
                        ],
                        'correct_option' => 'D',
                    ],
                    [
                        'question_text' => 'Complete the dialogue: "Congratulations on winning the competition!" — "___"',
                        'options' => [
                            ['key' => 'A', 'text' => 'Thank you very much!'],
                            ['key' => 'B', 'text' => 'I am sorry to hear that.'],
                            ['key' => 'C', 'text' => 'See you tomorrow.'],
                            ['key' => 'D', 'text' => 'Never mind.'],
                        ],
                        'correct_option' => 'A',
                    ],
                ],
            ],
            'INF' => [
                'title' => 'Ujian Praktik & Teori (CAT)',
                'target_component_code' => 'ujian',
                'component_label' => 'Ujian Akhir',
                'duration_minutes' => 45,
                'questions' => [
                    [
                        'question_text' => 'Langkah-langkah logis dan sistematis untuk menyelesaikan suatu masalah disebut...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Algoritma'],
                            ['key' => 'B', 'text' => 'Hardware'],
                            ['key' => 'C', 'text' => 'Browser'],
                            ['key' => 'D', 'text' => 'Jaringan'],
                        ],
                        'correct_option' => 'A',
                    ],
                    [
                        'question_text' => 'Komponen komputer yang berfungsi sebagai otak pemroses instruksi utama adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => 'RAM'],
                            ['key' => 'B', 'text' => 'CPU (Processor)'],
                            ['key' => 'C', 'text' => 'Harddisk'],
                            ['key' => 'D', 'text' => 'Monitor'],
                        ],
                        'correct_option' => 'B',
                    ],
                    [
                        'question_text' => 'Sistem bilangan yang hanya menggunakan angka 0 dan 1 disebut sistem bilangan...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Desimal'],
                            ['key' => 'B', 'text' => 'Oktal'],
                            ['key' => 'C', 'text' => 'Biner'],
                            ['key' => 'D', 'text' => 'Heksadesimal'],
                        ],
                        'correct_option' => 'C',
                    ],
                    [
                        'question_text' => 'Protokol yang digunakan untuk mengamankan pertukaran data di web dengan enkripsi TLS/SSL adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => 'HTTP'],
                            ['key' => 'B', 'text' => 'FTP'],
                            ['key' => 'C', 'text' => 'SMTP'],
                            ['key' => 'D', 'text' => 'HTTPS'],
                        ],
                        'correct_option' => 'D',
                    ],
                    [
                        'question_text' => 'Struktur data yang bekerja dengan prinsip LIFO (Last In, First Out) adalah...',
                        'options' => [
                            ['key' => 'A', 'text' => 'Stack'],
                            ['key' => 'B', 'text' => 'Queue'],
                            ['key' => 'C', 'text' => 'Tree'],
                            ['key' => 'D', 'text' => 'Graph'],
                        ],
                        'correct_option' => 'A',
                    ],
                ],
            ],
        ];
    }
}
