<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ProfileSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_update_own_name_and_password(): void
    {
        $user = User::forceCreate([
            'name' => 'Pemilik',
            'email' => 'owner@example.test',
            'password' => 'old-password',
            'role' => 'owner',
        ]);
        Sanctum::actingAs($user);

        $response = $this->putJson('/api/profile', [
            'name' => 'Pemilik Baru',
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ]);

        $response->assertOk()->assertJsonPath('name', 'Pemilik Baru');
        $this->assertTrue(Hash::check('new-password-123', $user->fresh()->password));
    }

    public function test_profile_password_confirmation_must_match(): void
    {
        $user = User::forceCreate([
            'name' => 'Pemilik',
            'email' => 'owner@example.test',
            'password' => 'old-password',
            'role' => 'owner',
        ]);
        Sanctum::actingAs($user);

        $this->putJson('/api/profile', [
            'name' => 'Nama Tidak Disimpan',
            'password' => 'new-password-123',
            'password_confirmation' => 'different-password',
        ])->assertUnprocessable();

        $this->assertSame('Pemilik', $user->fresh()->name);
    }

    public function test_user_can_upload_a_profile_avatar(): void
    {
        Storage::fake('public');
        $user = User::forceCreate([
            'name' => 'Pemilik',
            'email' => 'owner@example.test',
            'password' => 'old-password',
            'role' => 'owner',
        ]);
        Sanctum::actingAs($user);

        $response = $this->post('/api/profile', [
            '_method' => 'PUT',
            'name' => 'Pemilik',
            'avatar' => UploadedFile::fake()->image('avatar.png'),
        ], ['Accept' => 'application/json']);

        $response->assertOk();
        $avatarPath = $response->json('avatar_path');
        $this->assertStringStartsWith('avatars/', $avatarPath);
        Storage::disk('public')->assertExists($avatarPath);
    }

    public function test_owner_can_update_staff_account_without_replacing_password(): void
    {
        $owner = User::forceCreate([
            'name' => 'Pemilik',
            'email' => 'owner@example.test',
            'password' => 'owner-password',
            'role' => 'owner',
        ]);
        $staff = User::forceCreate([
            'name' => 'Staff Lama',
            'email' => 'staff@example.test',
            'password' => 'staff-password',
            'role' => 'staff',
        ]);
        Sanctum::actingAs($owner);

        $this->putJson('/api/users/' . $staff->id, [
            'name' => 'Staff Baru',
            'email' => 'staff@example.test',
            'role' => 'staff',
        ])->assertOk()->assertJsonPath('name', 'Staff Baru');

        $this->assertSame('Staff Baru', $staff->fresh()->name);
        $this->assertTrue(Hash::check('staff-password', $staff->fresh()->password));
    }
}
