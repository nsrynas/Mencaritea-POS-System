<?php
namespace App\Http\Middleware;
use Closure;
class OwnerOnly { function handle($request, Closure $next) { abort_unless($request->user()?->role === 'owner', 403, 'Khusus pemilik'); return $next($request); } }
