<?php
namespace Database\Seeders;
use App\Models\{User, Category, Menu, Topping};
use Illuminate\Database\Seeder;
class DatabaseSeeder extends Seeder {
 function run(): void {
  User::forceCreate(['name' => 'Pemilik', 'email' => 'owner@mencaritea.test', 'password' => 'password123', 'role' => 'owner']);
  User::forceCreate(['name' => 'Staff', 'email' => 'staff@mencaritea.test', 'password' => 'password123', 'role' => 'staff']);
  $t = Category::create(['name' => 'Tea']); $m = Category::create(['name' => 'Milk Tea']);
  foreach ([['Chochepu', $t, 8000], ['Matchepu', $t, 10000], ['Tachepu', $m, 13000], ['Cocream', $m, 18000]] as [$n, $c, $p])
   Menu::create(['name' => $n, 'category_id' => $c->id, 'size' => 'M', 'price' => $p, 'stock' => 100]);
  foreach ([['Boba', 3000], ['Pudding', 3000], ['Cheese Foam', 5000]] as [$n, $p]) Topping::create(['name' => $n, 'price' => $p]);
 }
}
