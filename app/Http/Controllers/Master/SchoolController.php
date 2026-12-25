<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\School;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SchoolController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $school = School::findOrFail($schoolId);
        $schools = $request->user()->hasRole('super_admin')
            ? School::orderBy('name')->get()
            : collect([$school]);

        return Inertia::render('master/schools/index', [
            'school' => $school,
            'schools' => $schools,
        ]);
    }

    public function update(Request $request, School $school): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'npsn' => ['required', 'string', 'max:20', 'unique:schools,npsn,'.$school->id],
            'nss' => ['nullable', 'string', 'max:30'],
            'education_level' => ['required', 'string', 'in:SD,SMP,SMA,SMK'],
            'accreditation' => ['nullable', 'string', 'max:5'],
            'address' => ['nullable', 'string'],
            'village' => ['nullable', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'province' => ['nullable', 'string', 'max:100'],
            'postal_code' => ['nullable', 'string', 'max:10'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'website' => ['nullable', 'string', 'max:255'],
            'principal_name' => ['nullable', 'string', 'max:255'],
            'principal_nip' => ['nullable', 'string', 'max:30'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
        ]);

        $old = $school->toArray();

        if ($request->hasFile('logo')) {
            if ($school->logo_path && Storage::disk('public')->exists($school->logo_path)) {
                Storage::disk('public')->delete($school->logo_path);
            }
            $validated['logo_path'] = $request->file('logo')->store('schools/logos', 'public');
        }
        unset($validated['logo']);

        $school->update($validated);
        AuditService::log('school.updated', $school, $old, $school->toArray());

        return back()->with('success', 'Profil sekolah berhasil diperbarui.');
    }
}
