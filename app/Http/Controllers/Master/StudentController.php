<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Classroom;
use App\Models\Role;
use App\Models\Student;
use App\Models\StudentClassroom;
use App\Models\User;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $schoolYear = $this->resolveActiveSchoolYear($schoolId);
        $search = $request->string('search')->toString();
        $classroomId = $request->string('classroom_id')->toString();
        $status = $request->string('status')->toString();

        $students = Student::where('school_id', $schoolId)
            ->with([
                'studentClassrooms' => fn ($q) => $q->when($schoolYear, fn ($sq) => $sq->where('school_year_id', $schoolYear->id))->with('classroom'),
                'parents',
            ])
            ->when($search, fn ($q) => $q->where(fn ($sub) => $sub
                ->where('name', 'like', "%{$search}%")
                ->orWhere('nis', 'like', "%{$search}%")
                ->orWhere('nisn', 'like', "%{$search}%")))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($classroomId !== '', fn ($q) => $q->whereHas('studentClassrooms', fn ($sc) => $sc
                ->where('classroom_id', $classroomId)
                ->when($schoolYear, fn ($sq) => $sq->where('school_year_id', $schoolYear->id))))
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString();

        $classrooms = Classroom::where('school_id', $schoolId)
            ->when($schoolYear, fn ($q) => $q->where('school_year_id', $schoolYear->id))
            ->orderBy('name')
            ->get(['id', 'name', 'grade_level']);

        return Inertia::render('master/students/index', [
            'students' => $students,
            'classrooms' => $classrooms,
            'filters' => [
                'search' => $search,
                'classroom_id' => $classroomId,
                'status' => $status,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $schoolYear = $this->resolveActiveSchoolYear($schoolId);

        $validated = $request->validate([
            'nis' => ['required', 'string', 'max:30'],
            'nisn' => ['nullable', 'string', 'max:20'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'birth_place' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date'],
            'religion' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'status' => ['required', 'in:aktif,lulus,pindah,keluar'],
            'classroom_id' => ['nullable', 'exists:classrooms,id'],
            'create_account' => ['boolean'],
        ]);

        DB::transaction(function () use ($schoolId, $schoolYear, $validated) {
            $userId = null;
            if (! empty($validated['create_account']) && ! empty($validated['email'])) {
                $user = User::firstOrCreate(
                    ['email' => $validated['email']],
                    [
                        'school_id' => $schoolId,
                        'name' => $validated['name'],
                        'phone' => $validated['phone'] ?? null,
                        'password' => Hash::make('password'),
                        'is_active' => true,
                    ]
                );
                $siswaRole = Role::where('name', 'siswa')->first();
                if ($siswaRole) {
                    $user->roles()->syncWithoutDetaching([$siswaRole->id]);
                }
                $userId = $user->id;
            }

            $classroomId = $validated['classroom_id'] ?? null;
            unset($validated['classroom_id'], $validated['create_account']);

            $student = Student::create(array_merge($validated, [
                'school_id' => $schoolId,
                'user_id' => $userId,
            ]));

            if ($classroomId && $schoolYear) {
                StudentClassroom::updateOrCreate(
                    ['student_id' => $student->id, 'school_year_id' => $schoolYear->id],
                    ['classroom_id' => $classroomId, 'status' => 'aktif']
                );
            }

            AuditService::log('student.created', $student);
        });

        return back()->with('success', 'Data siswa berhasil ditambahkan.');
    }

    public function update(Request $request, Student $student): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $schoolYear = $this->resolveActiveSchoolYear($schoolId);

        $validated = $request->validate([
            'nis' => ['required', 'string', 'max:30'],
            'nisn' => ['nullable', 'string', 'max:20'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'birth_place' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date'],
            'religion' => ['nullable', 'string', 'max:30'],
            'address' => ['nullable', 'string'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'status' => ['required', 'in:aktif,lulus,pindah,keluar'],
            'classroom_id' => ['nullable', 'exists:classrooms,id'],
        ]);

        $classroomId = $validated['classroom_id'] ?? null;
        unset($validated['classroom_id']);

        $student->update($validated);
        if ($student->user) {
            $student->user->update(['name' => $validated['name']]);
        }

        if ($classroomId && $schoolYear) {
            StudentClassroom::updateOrCreate(
                ['student_id' => $student->id, 'school_year_id' => $schoolYear->id],
                ['classroom_id' => $classroomId, 'status' => 'aktif']
            );
        }

        AuditService::log('student.updated', $student);

        return back()->with('success', 'Data siswa berhasil diperbarui.');
    }

    public function destroy(Student $student): RedirectResponse
    {
        $student->delete();
        AuditService::log('student.deleted', $student);

        return back()->with('success', 'Data siswa berhasil dihapus.');
    }

    public function downloadTemplate(): StreamedResponse
    {
        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $headers = ['NIS', 'NISN', 'Nama Lengkap', 'L/P', 'Tempat Lahir', 'Tanggal Lahir (YYYY-MM-DD)', 'Agama', 'Email', 'Nama Kelas'];
        $sheet->fromArray($headers, null, 'A1');
        $sheet->fromArray(['2025099', '0099999901', 'Bintang Pratama', 'L', 'Jakarta', '2009-05-12', 'Islam', 'bintang@siswa.sch.id', 'X-1'], null, 'A2');

        return response()->streamDownload(function () use ($spreadsheet) {
            (new Xlsx($spreadsheet))->save('php://output');
        }, 'template_import_siswa.xlsx');
    }

    public function import(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:5120']]);
        $schoolId = $this->resolveSchoolId($request);
        $schoolYear = $this->resolveActiveSchoolYear($schoolId);

        $spreadsheet = IOFactory::load($request->file('file')->getRealPath());
        $rows = $spreadsheet->getActiveSheet()->toArray();
        $imported = 0;

        DB::transaction(function () use ($rows, $schoolId, $schoolYear, &$imported) {
            foreach (array_slice($rows, 1) as $row) {
                $nis = trim((string) ($row[0] ?? ''));
                $name = trim((string) ($row[2] ?? ''));
                if ($nis === '' || $name === '') {
                    continue;
                }
                $student = Student::updateOrCreate(
                    ['school_id' => $schoolId, 'nis' => $nis],
                    [
                        'nisn' => trim((string) ($row[1] ?? '')) ?: null,
                        'name' => $name,
                        'gender' => strtoupper(trim((string) ($row[3] ?? 'L'))) === 'P' ? 'P' : 'L',
                        'birth_place' => trim((string) ($row[4] ?? '')) ?: null,
                        'birth_date' => trim((string) ($row[5] ?? '')) ?: null,
                        'religion' => trim((string) ($row[6] ?? '')) ?: 'Islam',
                        'email' => trim((string) ($row[7] ?? '')) ?: null,
                        'status' => 'aktif',
                    ]
                );

                $className = trim((string) ($row[8] ?? ''));
                if ($className !== '' && $schoolYear) {
                    $classroom = Classroom::where('school_id', $schoolId)
                        ->where('school_year_id', $schoolYear->id)
                        ->where('name', $className)
                        ->first();
                    if ($classroom) {
                        StudentClassroom::updateOrCreate(
                            ['student_id' => $student->id, 'school_year_id' => $schoolYear->id],
                            ['classroom_id' => $classroom->id, 'status' => 'aktif']
                        );
                    }
                }
                $imported++;
            }
        });

        return back()->with('success', "Berhasil mengimpor {$imported} data siswa.");
    }
}
