<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\Curriculum;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CurriculumController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $search = $request->string('search')->toString();

        $curriculums = Curriculum::where('school_id', $schoolId)
            ->when($search, fn ($q) => $q->where(fn ($sub) => $sub->where('name', 'like', "%{$search}%")->orWhere('code', 'like', "%{$search}%")))
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('master/curriculums/index', [
            'curriculums' => $curriculums,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);

        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30'],
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'is_active' => ['boolean'],
        ]);

        $curriculum = Curriculum::create(array_merge($validated, ['school_id' => $schoolId]));
        AuditService::log('curriculum.created', $curriculum);

        return back()->with('success', 'Kurikulum berhasil ditambahkan.');
    }

    public function update(Request $request, Curriculum $curriculum): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:30'],
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'is_active' => ['boolean'],
        ]);

        $curriculum->update($validated);
        AuditService::log('curriculum.updated', $curriculum);

        return back()->with('success', 'Kurikulum berhasil diperbarui.');
    }

    public function destroy(Curriculum $curriculum): RedirectResponse
    {
        $curriculum->delete();
        AuditService::log('curriculum.deleted', $curriculum);

        return back()->with('success', 'Kurikulum berhasil dihapus.');
    }
}
