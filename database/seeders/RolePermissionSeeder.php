<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            // Master Data
            ['name' => 'schools.manage', 'display_name' => 'Kelola Profil Sekolah', 'module' => 'master'],
            ['name' => 'users.manage', 'display_name' => 'Kelola Akun & Hak Akses', 'module' => 'master'],
            ['name' => 'teachers.manage', 'display_name' => 'Kelola Data Guru', 'module' => 'master'],
            ['name' => 'students.manage', 'display_name' => 'Kelola Data Siswa', 'module' => 'master'],
            ['name' => 'parents.manage', 'display_name' => 'Kelola Data Orang Tua', 'module' => 'master'],
            ['name' => 'classrooms.manage', 'display_name' => 'Kelola Kelas & Rombel', 'module' => 'master'],
            ['name' => 'subjects.manage', 'display_name' => 'Kelola Mata Pelajaran', 'module' => 'master'],
            ['name' => 'curriculums.manage', 'display_name' => 'Kelola Kurikulum', 'module' => 'master'],
            ['name' => 'school_years.manage', 'display_name' => 'Kelola Tahun Ajaran & Semester', 'module' => 'master'],
            ['name' => 'extracurriculars.manage', 'display_name' => 'Kelola Ekstrakurikuler', 'module' => 'master'],

            // Akademik & Nilai
            ['name' => 'grades.input', 'display_name' => 'Input & Edit Nilai', 'module' => 'grading'],
            ['name' => 'grades.view_all', 'display_name' => 'Lihat Semua Nilai', 'module' => 'grading'],
            ['name' => 'grade_components.manage', 'display_name' => 'Atur Bobot Nilai', 'module' => 'grading'],
            ['name' => 'attendance.manage', 'display_name' => 'Input Absensi Siswa', 'module' => 'academic'],
            ['name' => 'homeroom.manage', 'display_name' => 'Kelola Catatan & Ekskul Wali Kelas', 'module' => 'academic'],

            // E-Rapor
            ['name' => 'report_cards.process', 'display_name' => 'Proses & Ajukan Rapor', 'module' => 'report_card'],
            ['name' => 'report_cards.approve', 'display_name' => 'Validasi & Pengesahan Rapor', 'module' => 'report_card'],
            ['name' => 'report_cards.reopen', 'display_name' => 'Buka Revisi Rapor Terkunci', 'module' => 'report_card'],
            ['name' => 'report_cards.view_own', 'display_name' => 'Lihat & Unduh Rapor Sendiri/Anak', 'module' => 'report_card'],

            // Sistem
            ['name' => 'audit_logs.view', 'display_name' => 'Lihat Audit Log', 'module' => 'system'],
            ['name' => 'announcements.manage', 'display_name' => 'Kelola Pengumuman', 'module' => 'system'],
        ];

        foreach ($permissions as $perm) {
            Permission::updateOrCreate(['name' => $perm['name']], $perm);
        }

        $roles = [
            'super_admin' => [
                'display_name' => 'Super Admin',
                'description' => 'Mengelola keseluruhan sistem, sekolah, akun pengguna, konfigurasi, dan hak akses.',
                'permissions' => array_column($permissions, 'name'),
            ],
            'admin_sekolah' => [
                'display_name' => 'Admin Sekolah',
                'description' => 'Mengelola master data sekolah, guru, siswa, kelas, mata pelajaran, tahun ajaran, dan semester.',
                'permissions' => [
                    'schools.manage', 'users.manage', 'teachers.manage', 'students.manage',
                    'parents.manage', 'classrooms.manage', 'subjects.manage', 'curriculums.manage',
                    'school_years.manage', 'extracurriculars.manage', 'grades.view_all',
                    'grade_components.manage', 'announcements.manage', 'audit_logs.view',
                ],
            ],
            'kepala_sekolah' => [
                'display_name' => 'Kepala Sekolah',
                'description' => 'Memantau progres pengisian rapor, melakukan validasi, memberikan pengesahan, dan melihat laporan akademik.',
                'permissions' => [
                    'grades.view_all', 'report_cards.approve', 'report_cards.reopen',
                    'announcements.manage', 'audit_logs.view',
                ],
            ],
            'guru_mapel' => [
                'display_name' => 'Guru Mata Pelajaran',
                'description' => 'Mengelola nilai siswa sesuai mata pelajaran dan kelas yang diampu, deskripsi capaian, remedial, dan pengayaan.',
                'permissions' => [
                    'grades.input', 'grade_components.manage',
                ],
            ],
            'wali_kelas' => [
                'display_name' => 'Wali Kelas',
                'description' => 'Mengelola data siswa di kelasnya, rekap nilai, absensi, catatan wali kelas, ekstrakurikuler, dan memproses rapor.',
                'permissions' => [
                    'grades.view_all', 'attendance.manage', 'homeroom.manage', 'report_cards.process',
                ],
            ],
            'siswa' => [
                'display_name' => 'Siswa',
                'description' => 'Melihat nilai, rapor, absensi, perkembangan akademik, dan mengunduh rapor yang telah disahkan.',
                'permissions' => [
                    'report_cards.view_own',
                ],
            ],
            'orang_tua' => [
                'display_name' => 'Orang Tua',
                'description' => 'Melihat nilai, rapor, kehadiran, perkembangan akademik, serta catatan guru dan wali kelas dari anak yang terdaftar.',
                'permissions' => [
                    'report_cards.view_own',
                ],
            ],
        ];

        foreach ($roles as $name => $data) {
            $role = Role::updateOrCreate(
                ['name' => $name],
                ['display_name' => $data['display_name'], 'description' => $data['description']]
            );

            $permIds = Permission::whereIn('name', $data['permissions'])->pluck('id')->toArray();
            $role->permissions()->sync($permIds);
        }
    }
}
