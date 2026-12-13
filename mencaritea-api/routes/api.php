<?php
use App\Http\Controllers\{AuthController, OrderController, MenuController, ReportController, UserController};
use App\Http\Middleware\OwnerOnly;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
Route::post('/login', [AuthController::class, 'login']);
Route::middleware('auth:sanctum')->group(function () {
 Route::get('/me', fn(Request $r) => $r->user());
 Route::put('/profile', [AuthController::class, 'updateProfile']);
 Route::post('/logout', [AuthController::class, 'logout']);
 Route::get('/menus', [MenuController::class, 'index']);
 Route::get('/toppings', [MenuController::class, 'toppings']);
 Route::post('/orders', [OrderController::class, 'store']);
 Route::get('/orders/{order}', [OrderController::class, 'show']);
 Route::middleware(OwnerOnly::class)->group(function () {
  Route::post('/menus', [MenuController::class, 'store']);
  Route::put('/menus/{menu}', [MenuController::class, 'update']);
  Route::delete('/menus/{menu}', [MenuController::class, 'destroy']);
  Route::post('/toppings', [MenuController::class, 'topping']);
  Route::delete('/toppings/{topping}', [MenuController::class, 'delTopping']);
  Route::get('/categories', [MenuController::class, 'categories']);
  Route::post('/categories', [MenuController::class, 'category']);
  Route::delete('/categories/{category}', [MenuController::class, 'delCategory']);
  Route::post('/orders/{order}/void', [OrderController::class, 'void']);
  Route::get('/report', [ReportController::class, 'index']);
  Route::get('/users', [UserController::class, 'index']);
  Route::post('/users', [UserController::class, 'store']);
  Route::put('/users/{user}', [UserController::class, 'update']);
  Route::delete('/users/{user}', [UserController::class, 'destroy']);
 });
});
