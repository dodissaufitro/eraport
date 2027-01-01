<?php

namespace App\Http\Middleware;

use App\Models\AppNotification;
use App\Models\School;
use App\Models\SchoolYear;
use App\Models\Semester;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $userPayload = null;
        $activeSchool = null;
        $activeSchoolYear = null;
        $activeSemester = null;
        $unreadNotifications = 0;

        if ($user) {
            $user->loadMissing(['roles.permissions', 'school', 'teacher', 'student', 'parentProfile']);

            $permissions = $user->roles
                ->flatMap(fn ($role) => $role->permissions->pluck('name'))
                ->unique()
                ->values()
                ->toArray();

            $userPayload = [
                'id' => $user->id,
                'school_id' => $user->school_id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'avatar_path' => $user->avatar_path,
                'is_active' => $user->is_active,
                'roles' => $user->roles->pluck('name')->toArray(),
                'role_labels' => $user->roles->pluck('display_name')->toArray(),
                'primary_role' => $user->primary_role,
                'permissions' => $permissions,
                'teacher_id' => $user->teacher?->id,
                'student_id' => $user->student?->id,
                'parent_id' => $user->parentProfile?->id,
            ];

            $activeSchool = $user->school ?? Cache::remember('inertia.active_school', 60, fn () => School::where('is_active', true)->first());

            if ($activeSchool) {
                $activeSchoolYear = Cache::remember("inertia.active_year.{$activeSchool->id}", 60, fn () => SchoolYear::where('school_id', $activeSchool->id)
                    ->where('is_active', true)
                    ->first());

                if ($activeSchoolYear) {
                    $activeSemester = Cache::remember("inertia.active_semester.{$activeSchoolYear->id}", 60, fn () => Semester::where('school_year_id', $activeSchoolYear->id)
                        ->where('is_active', true)
                        ->first());
                }
            }

            $unreadNotifications = AppNotification::where('user_id', $user->id)
                ->whereNull('read_at')
                ->count();
        } else {
            $activeSchool = Cache::remember('inertia.active_school', 60, fn () => School::where('is_active', true)->first());
        }

        return array_merge(parent::share($request), [
            'name' => config('app.name', 'E-Rapor Sekolah'),
            'auth' => [
                'user' => $userPayload,
            ],
            'school' => $activeSchool ? [
                'id' => $activeSchool->id,
                'name' => $activeSchool->name,
                'npsn' => $activeSchool->npsn,
                'education_level' => $activeSchool->education_level,
                'logo_path' => $activeSchool->logo_path,
                'city' => $activeSchool->city,
            ] : null,
            'academicContext' => [
                'school_year' => $activeSchoolYear ? [
                    'id' => $activeSchoolYear->id,
                    'name' => $activeSchoolYear->name,
                ] : null,
                'semester' => $activeSemester ? [
                    'id' => $activeSemester->id,
                    'name' => $activeSemester->name,
                    'semester_number' => $activeSemester->semester_number,
                    'grade_deadline' => $activeSemester->grade_deadline?->format('Y-m-d'),
                ] : null,
            ],
            'unreadNotificationsCount' => $unreadNotifications,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ]);
    }
}
