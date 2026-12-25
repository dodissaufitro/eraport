<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\ParentModel;
use App\Models\Role;
use App\Models\Student;
use App\Models\User;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class ParentController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $search = $request->string('search')->toString();

        $parents = ParentModel::where('school_id', $schoolId)
            ->with(['students:id,nis,name', 'user:id,email,is_active'])
            ->when($search, fn ($q) => $q->where(fn ($sub) => $sub
                ->where('name', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")))
            ->orderBy('name')
            ->paginate(12)
            ->withQueryString();

        $students = Student::where('school_id', $schoolId)
            ->where('status', 'aktif')
            ->orderBy('name')
            ->get(['id', 'nis', 'name']);

        return Inertia::render('master/parents/index', [
            'parents' => $parents,
            'students' => $students,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);

        $validated = $request->validate([
            'nik' => ['nullable', 'string', 'max:25'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'occupation' => ['nullable', 'string', 'max:100'],
            'address' => ['nullable', 'string'],
            'student_ids' => ['nullable', 'array'],
            'student_ids.*' => ['exists:students,id'],
            'relationship' => ['nullable', 'in:ayah,ibu,wali'],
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
                $role = Role::where('name', 'orang_tua')->first();
                if ($role) {
                    $user->roles()->syncWithoutDetaching([$role->id]);
                }
                $userId = $user->id;
            }

            $studentIds = $validated['student_ids'] ?? [];
            $rel = $validated['relationship'] ?? 'ayah';
            unset($validated['student_ids'], $validated['relationship'], $validated['create_account']);

            $parent = ParentModel::create(array_merge($validated, [
                'school_id' => $schoolId,
                'user_id' => $userId,
            ]));

            if (! empty($studentIds)) {
                $syncData = [];
                foreach ($studentIds as $sid) {
                    $syncData[$sid] = ['relationship' => $rel, 'is_primary' => true];
                }
                $parent->students()->sync($syncData);
            }

            AuditService::log('parent.created', $parent);
        });

        return back()->with('success', 'Data orang tua berhasil ditambahkan.');
    }

    public function update(Request $request, ParentModel $parent): RedirectResponse
    {
        $validated = $request->validate([
            'nik' => ['nullable', 'string', 'max:25'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'occupation' => ['nullable', 'string', 'max:100'],
            'address' => ['nullable', 'string'],
            'student_ids' => ['nullable', 'array'],
            'student_ids.*' => ['exists:students,id'],
            'relationship' => ['nullable', 'in:ayah,ibu,wali'],
        ]);

        $studentIds = $validated['student_ids'] ?? [];
        $rel = $validated['relationship'] ?? 'ayah';
        unset($validated['student_ids'], $validated['relationship']);

        $parent->update($validated);
        $syncData = [];
        foreach ($studentIds as $sid) {
            $syncData[$sid] = ['relationship' => $rel, 'is_primary' => true];
        }
        $parent->students()->sync($syncData);

        AuditService::log('parent.updated', $parent);

        return back()->with('success', 'Data orang tua berhasil diperbarui.');
    }

    public function destroy(ParentModel $parent): RedirectResponse
    {
        $parent->delete();
        AuditService::log('parent.deleted', $parent);

        return back()->with('success', 'Data orang tua berhasil dihapus.');
    }
}
