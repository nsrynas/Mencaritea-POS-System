<?php
namespace App\Http\Controllers;
use App\Models\{User, Order};
use Illuminate\Http\Request;
class UserController extends Controller {
 function index() { return User::all(); }
 function store(Request $r) {
  $d = $r->validate(['name' => 'required|max:25', 'email' => 'required|email|unique:users', 'role' => 'required|in:owner,staff', 'password' => 'required|min:8']);
  return response()->json(User::forceCreate($d), 201);
 }
 function update(Request $r, User $user) {
  abort_if($user->id === $r->user()->id, 422, 'Tidak bisa mengubah akun sendiri melalui pengelolaan staff');
  $d = $r->validate([
   'name' => 'required|string|max:25',
   'email' => 'required|email|unique:users,email,' . $user->id,
   'role' => 'required|in:owner,staff',
   'password' => 'nullable|string|min:8|confirmed',
  ]);
  $user->name = $d['name'];
  $user->email = $d['email'];
  $user->role = $d['role'];
  if (!empty($d['password'])) $user->password = $d['password'];
  $user->save();
  return $user->fresh();
 }
 function destroy(Request $r, User $user) {
  abort_if($user->id === $r->user()->id, 422, 'Tidak bisa menghapus akun sendiri');
  abort_if(Order::where('user_id', $user->id)->exists(), 422, 'Pengguna punya riwayat transaksi, tidak bisa dihapus');
  $user->delete(); return response()->noContent();
 }
}
