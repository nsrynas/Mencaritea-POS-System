<?php
namespace App\Http\Controllers;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
class AuthController extends Controller {
 function login(Request $r) {
  $r->validate(['email' => 'required|email', 'password' => 'required']);
  $u = User::where('email', $r->email)->first();
  if (!$u || !Hash::check($r->password, $u->password)) return response()->json(['message' => 'Email atau password salah'], 422);
  return ['token' => $u->createToken('pos')->plainTextToken, 'user' => $u];
 }
 function updateProfile(Request $r) {
  $d = $r->validate([
   'name' => 'required|string|max:25',
   'password' => 'nullable|string|min:8|confirmed',
   'avatar' => 'nullable|image|max:2048',
  ]);
  $u = $r->user();
  $oldAvatarPath = $u->avatar_path;
  $newAvatarPath = null;
  if ($r->hasFile('avatar')) {
   $newAvatarPath = $r->file('avatar')->store('avatars', 'public');
   abort_unless($newAvatarPath, 500, 'Foto profil gagal disimpan.');
   $u->avatar_path = $newAvatarPath;
  }
  $u->name = $d['name'];
  if (!empty($d['password'])) $u->password = $d['password'];
  $u->save();
  if ($newAvatarPath && $oldAvatarPath) Storage::disk('public')->delete($oldAvatarPath);
  return $u->fresh();
 }
 function logout(Request $r) { $r->user()->currentAccessToken()->delete(); return response()->noContent(); }
}
