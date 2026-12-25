<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Extracurricular;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExtracurricularController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $search = $request->string('search')->toString();

        $extracurriculars = Extracurricular::where('school_id', $schoolId)
            ->when($search, fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('coach_name', 'like', "%{$search}%"))
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('master/extracurriculars/index', [
            'extracurriculars' => $extracurriculars,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'coach_name' => ['nullable', 'string', 'max:100'],
            'schedule' => ['nullable', 'string', 'max:100'],
            'is_active' => ['boolean'],
        ]);

        $ekskul = Extracurricular::create(array_merge($validated, ['school_id' => $schoolId]));
        AuditService::log('extracurricular.created', $ekskul);

        return back()->with('success', 'Ekstrakurikuler berhasil ditambahkan.');
    }

    public function update(Request $request, Extracurricular $extracurricular): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'coach_name' => ['nullable', 'string', 'max:100'],
            'schedule' => ['nullable', 'string', 'max:100'],
            'is_active' => ['boolean'],
        ]);

        $extracurricular->update($validated);
        AuditService::log('extracurricular.updated', $extracurricular);

        return back()->with('success', 'Ekstrakurikuler berhasil diperbarui.');
    }

    public function destroy(Extracurricular $extracurricular): RedirectResponse
    {
        $extracurricular->delete();
        AuditService::log('extracurricular.deleted', $extracurricular);

        return back()->with('success', 'Ekstrakurikuler berhasil dihapus.');
    }
}
