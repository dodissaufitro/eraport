<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if (! $user) {
            return redirect()->route('login');
        }

        if (! $user->is_active) {
            abort(403, 'Akun Anda sedang dinonaktifkan.');
        }

        if (! $user->hasPermission($permission)) {
            abort(403, 'Anda tidak memiliki izin: '.$permission);
        }

        return $next($request);
    }
}
