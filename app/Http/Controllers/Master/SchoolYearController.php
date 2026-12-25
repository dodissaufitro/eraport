<?php

namespace App\Http\Controllers\Master;

use App\Http\Controllers\Concerns\HasAcademicContext;
use App\Http\Controllers\Controller;
use App\Models\SchoolYear;
use App\Models\Semester;
use App\Services\AuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class SchoolYearController extends Controller
{
    use HasAcademicContext;

    public function index(Request $request): Response
    {
        $schoolId = $this->resolveSchoolId($request);
        $search = $request->string('search')->toString();

        $schoolYears = SchoolYear::where('school_id', $schoolId)
            ->when($search, fn ($q) => $q->where('name', 'like', "%{$search}%"))
            ->with(['semesters' => fn ($q) => $q->orderBy('semester_number')])
            ->orderByDesc('is_active')
            ->orderByDesc('name')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('master/school-years/index', [
            'schoolYears' => $schoolYears,
            'filters' => ['search' => $search],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $schoolId = $this->resolveSchoolId($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:20'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
            'is_active' => ['boolean'],
        ]);

        DB::transaction(function () use ($schoolId, $validated) {
            if (! empty($validated['is_active'])) {
                SchoolYear::where('school_id', $schoolId)->update(['is_active' => false]);
            }

            $sy = SchoolYear::create([
                'school_id' => $schoolId,
                'name' => $validated['name'],
                'start_date' => $validated['start_date'],
                'end_date' => $validated['end_date'],
                'is_active' => (bool) ($validated['is_active'] ?? false),
            ]);

            Semester::create([
                'school_year_id' => $sy->id,
                'name' => 'Ganjil',
                'semester_number' => 1,
                'start_date' => $validated['start_date'],
                'end_date' => date('Y-m-d', strtotime($validated['start_date'].' +5 months')),
                'is_active' => (bool) ($validated['is_active'] ?? false),
            ]);

            Semester::create([
                'school_year_id' => $sy->id,
                'name' => 'Genap',
                'semester_number' => 2,
                'start_date' => date('Y-m-d', strtotime($validated['start_date'].' +6 months')),
                'end_date' => $validated['end_date'],
                'is_active' => false,
            ]);

            AuditService::log('school_year.created', $sy, null, $sy->toArray());
        });

        return back()->with('success', 'Tahun ajaran dan semester berhasil ditambahkan.');
    }

    public function update(Request $request, SchoolYear $schoolYear): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:20'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
        ]);

        $schoolYear->update($validated);
        AuditService::log('school_year.updated', $schoolYear);

        return back()->with('success', 'Tahun ajaran berhasil diperbarui.');
    }

    public function activate(SchoolYear $schoolYear): RedirectResponse
    {
        DB::transaction(function () use ($schoolYear) {
            SchoolYear::where('school_id', $schoolYear->school_id)->update(['is_active' => false]);
            $schoolYear->update(['is_active' => true]);

            $hasActiveSem = $schoolYear->semesters()->where('is_active', true)->exists();
            if (! $hasActiveSem) {
                $schoolYear->semesters()->where('semester_number', 1)->update(['is_active' => true]);
            }
        });

        AuditService::log('school_year.activated', $schoolYear);

        return back()->with('success', "Tahun ajaran {$schoolYear->name} diaktifkan.");
    }

    public function updateSemester(Request $request, Semester $semester): RedirectResponse
    {
        $validated = $request->validate([
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
            'grade_deadline' => ['nullable', 'date'],
            'report_date' => ['nullable', 'date'],
            'report_place' => ['nullable', 'string', 'max:100'],
            'is_active' => ['boolean'],
        ]);

        DB::transaction(function () use ($semester, $validated) {
            if (! empty($validated['is_active'])) {
                Semester::where('school_year_id', $semester->school_year_id)->update(['is_active' => false]);
            }
            $semester->update($validated);
        });

        AuditService::log('semester.updated', $semester);

        return back()->with('success', "Semester {$semester->name} berhasil diperbarui.");
    }

    public function destroy(SchoolYear $schoolYear): RedirectResponse
    {
        if ($schoolYear->is_active) {
            return back()->with('error', 'Tahun ajaran yang sedang aktif tidak dapat dihapus.');
        }

        $schoolYear->delete();
        AuditService::log('school_year.deleted', $schoolYear);

        return back()->with('success', 'Tahun ajaran berhasil dihapus.');
    }
}
