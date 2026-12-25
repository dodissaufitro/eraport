<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\Teacher;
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

class TeacherController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $search = $request->string('search')->toString();
        $status = $request->string('status')->toString();

        $teachers = Teacher::where('school_id', $schoolId)
            ->with(['user.roles', 'homeroomClassrooms'])
            ->when($search, fn ($q) => $q->where(fn ($sub) => $sub
                ->where('name', 'like', "%{$search}%")
                ->orWhere('nip', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")))
            ->when($status !== '', fn ($q) => $q->where('is_active', $status === 'active'))
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('master/teachers/index', [
            'teachers' => $teachers,
            'filters' => ['search' => $search, 'status' => $status],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);

        $validated = $request->validate([
            'nip' => ['nullable', 'string', 'max:30'],
            'nuptk' => ['nullable', 'string', 'max:30'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'birth_place' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string'],
            'education' => ['nullable', 'string', 'max:50'],
            'employment_status' => ['required', 'string', 'max:50'],
            'is_active' => ['boolean'],
            'create_account' => ['boolean'],
        ]);

        DB::transaction(function () use ($schoolId, $validated) {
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
                $guruRole = Role::where('name', 'guru_mapel')->first();
                if ($guruRole) {
                    $user->roles()->syncWithoutDetaching([$guruRole->id]);
                }
                $userId = $user->id;
            }

            unset($validated['create_account']);
            $teacher = Teacher::create(array_merge($validated, [
                'school_id' => $schoolId,
                'user_id' => $userId,
            ]));

            AuditService::log('teacher.created', $teacher);
        });

        return back()->with('success', 'Data guru berhasil ditambahkan.');
    }

    public function update(Request $request, Teacher $teacher): RedirectResponse
    {
        $validated = $request->validate([
            'nip' => ['nullable', 'string', 'max:30'],
            'nuptk' => ['nullable', 'string', 'max:30'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'birth_place' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string'],
            'education' => ['nullable', 'string', 'max:50'],
            'employment_status' => ['required', 'string', 'max:50'],
            'is_active' => ['boolean'],
        ]);

        $teacher->update($validated);
        if ($teacher->user) {
            $teacher->user->update(['name' => $validated['name'], 'phone' => $validated['phone'] ?? $teacher->user->phone]);
        }

        AuditService::log('teacher.updated', $teacher);

        return back()->with('success', 'Data guru berhasil diperbarui.');
    }

    public function destroy(Teacher $teacher): RedirectResponse
    {
        $teacher->delete();
        AuditService::log('teacher.deleted', $teacher);

        return back()->with('success', 'Data guru berhasil dihapus.');
    }

    public function downloadTemplate(): StreamedResponse
    {
        $spreadsheet = new Spreadsheet;
        $sheet = $spreadsheet->getActiveSheet();
        $headers = ['NIP', 'NUPTK', 'Nama Lengkap', 'L/P', 'Email', 'Telepon', 'Pendidikan', 'Status Kepegawaian'];
        $sheet->fromArray($headers, null, 'A1');
        $sheet->fromArray(['199001012020011001', '1234567890123456', 'Contoh Guru, S.Pd.', 'L', 'contoh.guru@sekolah.sch.id', '08123456789', 'S1 Pendidikan', 'PNS'], null, 'A2');

        return response()->streamDownload(function () use ($spreadsheet) {
            (new Xlsx($spreadsheet))->save('php://output');
        }, 'template_import_guru.xlsx');
    }

    public function import(Request $request): RedirectResponse
    {
        $request->validate(['file' => ['required', 'file', 'mimes:xlsx,xls,csv', 'max:5120']]);
        $schoolId = $this->resolveSchoolId($request);

        $spreadsheet = IOFactory::load($request->file('file')->getRealPath());
        $rows = $spreadsheet->getActiveSheet()->toArray();
        $imported = 0;

        DB::transaction(function () use ($rows, $schoolId, &$imported) {
            foreach (array_slice($rows, 1) as $row) {
                $name = trim((string) ($row[2] ?? ''));
                if ($name === '') {
                    continue;
                }
                Teacher::updateOrCreate(
                    ['school_id' => $schoolId, 'nip' => trim((string) ($row[0] ?? '')) ?: null],
                    [
                        'nuptk' => trim((string) ($row[1] ?? '')) ?: null,
                        'name' => $name,
                        'gender' => strtoupper(trim((string) ($row[3] ?? 'L'))) === 'P' ? 'P' : 'L',
                        'email' => trim((string) ($row[4] ?? '')) ?: null,
                        'phone' => trim((string) ($row[5] ?? '')) ?: null,
                        'education' => trim((string) ($row[6] ?? '')) ?: 'S1',
                        'employment_status' => trim((string) ($row[7] ?? '')) ?: 'GTY',
                        'is_active' => true,
                    ]
                );
                $imported++;
            }
        });

        return back()->with('success', "Berhasil mengimpor {$imported} data guru.");
    }
}
