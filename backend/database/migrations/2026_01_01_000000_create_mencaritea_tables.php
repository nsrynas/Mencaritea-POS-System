<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
 public function up(): void {
  Schema::table('users', fn(Blueprint $t) => $t->string('role', 10)->default('staff'));
  Schema::create('categories', function (Blueprint $t) { $t->id(); $t->string('name', 50); $t->timestamps(); });
  Schema::create('menus', function (Blueprint $t) {
   $t->id(); $t->foreignId('category_id')->nullable()->constrained()->nullOnDelete();
   $t->string('name', 25); $t->string('size', 10)->default('M'); $t->unsignedInteger('price');
   $t->integer('stock')->default(0); $t->string('image')->nullable(); $t->text('description')->nullable();
   $t->boolean('is_active')->default(true); $t->timestamps();
  });
  Schema::create('toppings', function (Blueprint $t) { $t->id(); $t->string('name', 25); $t->unsignedInteger('price'); $t->boolean('is_active')->default(true); $t->timestamps(); });
  Schema::create('customers', function (Blueprint $t) { $t->id(); $t->string('name', 25); $t->timestamps(); });
  Schema::create('orders', function (Blueprint $t) {
   $t->id(); $t->string('invoice_no', 20)->unique(); $t->foreignId('user_id')->constrained();
   $t->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
   $t->unsignedInteger('total'); $t->string('status', 10)->default('paid'); $t->string('void_reason')->nullable();
   $t->dateTime('ordered_at'); $t->timestamps();
  });
  Schema::create('order_items', function (Blueprint $t) {
   $t->id(); $t->foreignId('order_id')->constrained()->cascadeOnDelete(); $t->foreignId('menu_id')->constrained();
   $t->string('menu_name', 25); $t->unsignedInteger('unit_price'); $t->unsignedInteger('qty'); $t->unsignedInteger('subtotal');
  });
  Schema::create('order_item_toppings', function (Blueprint $t) {
   $t->id(); $t->foreignId('order_item_id')->constrained()->cascadeOnDelete(); $t->foreignId('topping_id')->constrained();
   $t->string('topping_name', 25); $t->unsignedInteger('price');
  });
  Schema::create('payments', function (Blueprint $t) {
   $t->id(); $t->foreignId('order_id')->constrained()->cascadeOnDelete(); $t->string('method', 15);
   $t->unsignedInteger('amount_paid'); $t->integer('change_amount')->default(0); $t->timestamps();
  });
 }
};
