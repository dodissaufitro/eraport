<?php

namespace App\Http\Controllers\Concerns;

use App\Models\School;
use App\Models\SchoolYear;
use App\Models\Semester;
use Illuminate\Http\Request;

trait HasAcademicContext
{
    protected function resolveSchoolId(Request $request): int
    {
        $user = $request->user();
        if ($user && $user->school_id) {
            return (int) $user->school_id;
        }

        return (int) School::where('is_active', true)->value('id') ?: 1;
    }

    protected function resolveActiveSchoolYear(int $schoolId): ?SchoolYear
    {
        return SchoolYear::where('school_id', $schoolId)
            ->where('is_active', true)
            ->first()
            ?? SchoolYear::where('school_id', $schoolId)->latest('id')->first();
    }

    protected function resolveActiveSemester(int $schoolId): ?Semester
    {
        $schoolYear = $this->resolveActiveSchoolYear($schoolId);
        if (! $schoolYear) {
            return null;
        }

        return Semester::where('school_year_id', $schoolYear->id)
            ->where('is_active', true)
            ->first()
            ?? Semester::where('school_year_id', $schoolYear->id)->first();
    }
}
