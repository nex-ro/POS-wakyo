<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        if (!Auth::check()) {
            return redirect()->route('login');
        }

        $user = Auth::user();

        // Admin can access everything
        if ($user->role === 'admin') {
            return $next($request);
        }

        // Staff specific logic
        if ($permission === 'payment') {
            return $next($request); // Staff always has payment permission
        }

        if ($permission === 'Akun') {
            abort(403, 'Anda tidak memiliki akses ke halaman ini.'); // Staff never has access to Kelola User
        }

        // Check custom JSON permissions
        $permissions = $user->permissions ?? [];
        if (!in_array($permission, $permissions)) {
            abort(403, 'Anda tidak memiliki akses ke halaman ini.');
        }

        return $next($request);
    }
}
