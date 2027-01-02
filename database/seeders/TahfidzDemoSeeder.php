<?php

namespace Database\Seeders;

use App\Models\School;
use App\Models\Semester;
use App\Models\Student;
use App\Models\StudentClassroom;
use App\Models\TahfidzAssessment;
use App\Models\TahfidzNote;
use App\Models\Teacher;
use Illuminate\Database\Seeder;

class TahfidzDemoSeeder extends Seeder
{
    public function run(): void
    {
        $school = School::first();
        $semester = Semester::where('is_active', true)->first();
        $student = Student::where('nis', '2025001')->first() ?? Student::first();
        $teacher = Teacher::first();

        if (! $school || ! $semester || ! $student) {
            return;
        }

        $classroomId = StudentClassroom::where('student_id', $student->id)
            ->where('school_year_id', $semester->school_year_id)
            ->value('classroom_id');

        if (! $classroomId) {
            return;
        }

        if (TahfidzAssessment::where('student_id', $student->id)->where('semester_id', $semester->id)->exists()) {
            return;
        }

        $rows = [
            // Juz 25
            [25, 'Al-Fussilat ayat 47-54', 100, 100, 98, 99],
            [25, 'Asy-Syura', 98, 96, 96, 97],
            [25, 'Az-Zukruf', 97, 97, 97, 97],
            [25, 'Ad-Dukhan', 100, 100, 98, 99],
            [25, 'Al-Jasiyah ayat 1-13', 100, 100, 100, 100],
            // Juz 26
            [26, 'Al-Ahqaf', 99, 99, 95, 98],
            [26, 'Muhammad', 98, 98, 94, 97],
            [26, 'Al-Fath', 96, 96, 96, 96],
            [26, 'Al Hujurat', 96, 96, 96, 96],
            [26, 'Qaaf', 100, 100, 100, 100],
            // Juz 27
            [27, 'Az-Zariyat', 100, 100, 100, 100],
            [27, 'At-Thur', 100, 100, 100, 100],
            [27, 'An-Najm', 100, 100, 100, 100],
            [27, 'Al-Qomar', 100, 96, 100, 99],
            [27, 'Ar-Rahman', 100, 100, 100, 100],
            [27, 'Al-Waqi\'ah', 100, 100, 98, 99],
            [27, 'Al-Hadid', 100, 100, 100, 100],
            // Juz 28
            [28, 'Al-Mujadilah', 100, 100, 98, 99],
            [28, 'Al-Hasyr', 100, 96, 100, 99],
            [28, 'Al-Mumtahanah', 100, 100, 98, 99],
            [28, 'As-Saff', 100, 100, 100, 100],
            [28, 'Al-Jumu\'ah', 100, 100, 100, 100],
            [28, 'Al-Munafiquun', 100, 100, 100, 100],
            [28, 'At-Taghabun', 100, 100, 100, 100],
            [28, 'At-Talaq', 100, 100, 98, 99],
            [28, 'At-Tahrim', 100, 100, 100, 100],
            // Juz 29
            [29, 'Al-Mulk', 100, 100, 100, 100],
            [29, 'Al-Qalam', 100, 100, 98, 99],
            [29, 'Al-Haqqah', 100, 100, 100, 100],
            [29, 'Al-Ma\'arij', 100, 100, 100, 100],
            [29, 'Nuh', 100, 100, 98, 99],
            [29, 'Al-Jinn', 100, 100, 100, 100],
            [29, 'Al-Muzammil', 100, 100, 100, 100],
            [29, 'Al-Mudatsir', 100, 100, 100, 100],
            [29, 'Al-Qiyamah', 100, 100, 100, 100],
            [29, 'Al-Insan', 99, 97, 97, 98],
            [29, 'Al-Mursalat', 98, 98, 98, 98],
            // Juz 30 (sample)
            [30, 'An-Naba\'', 100, 100, 100, 100],
            [30, 'An-Nazi\'at', 100, 100, 100, 100],
            [30, 'Abasa', 100, 100, 100, 100],
            [30, 'At-Takwir', 100, 100, 100, 100],
            [30, 'Al-Infitar', 100, 100, 98, 99],
            [30, 'Al-Ikhlas', 100, 100, 100, 100],
            [30, 'Al-Falaq', 100, 100, 100, 100],
            [30, 'An-Nas', 100, 100, 100, 100],
        ];

        $orderPerJuz = [];
        foreach ($rows as [$juz, $surah, $kel, $mak, $taj, $nil]) {
            $orderPerJuz[$juz] = ($orderPerJuz[$juz] ?? 0) + 1;
            TahfidzAssessment::create([
                'school_id' => $school->id,
                'student_id' => $student->id,
                'classroom_id' => $classroomId,
                'semester_id' => $semester->id,
                'teacher_id' => $teacher?->id,
                'juz' => $juz,
                'surah_name' => $surah,
                'kelancaran' => $kel,
                'makhraj' => $mak,
                'tajwid' => $taj,
                'nilai' => $nil,
                'sort_order' => $orderPerJuz[$juz],
            ]);
        }

        TahfidzNote::updateOrCreate(
            ['student_id' => $student->id, 'semester_id' => $semester->id],
            [
                'classroom_id' => $classroomId,
                'teacher_id' => $teacher?->id,
                'teacher_note' => 'Alhamdulillaah, hafalan santri sudah sangat baik. Namun, masih ada beberapa hal yang perlu diperhatikan dan ditingkatkan, terutama dari segi tajwid dan mad. Diharapkan lebih rutin mengulang hafalan agar tetap lancar dan kuat. Baarakallaahu fiik.',
                'issued_place' => $school->city ?? 'Surau Kamba',
                'issued_date' => now()->toDateString(),
            ]
        );
    }
}
