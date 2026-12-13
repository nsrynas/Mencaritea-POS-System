<?php
namespace App\Http\Controllers;
use App\Models\{Menu, Topping, Customer, Order};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
class OrderController extends Controller {
 function show(Order $order) { return $order->load('items.toppings', 'payment', 'user', 'customer'); }
 function store(Request $r) {
  $d = $r->validate(['customer' => 'nullable|string|max:25', 'method' => 'required|in:cash,qris,transfer,ewallet', 'paid' => 'required|integer|min:0',
   'items' => 'required|array|min:1', 'items.*.menu_id' => 'required|exists:menus,id', 'items.*.qty' => 'required|integer|min:1',
   'items.*.toppings' => 'array', 'items.*.toppings.*' => 'exists:toppings,id']);
  $order = DB::transaction(function () use ($d, $r) {
   $total = 0; $lines = [];
   foreach ($d['items'] as $i) {
    $m = Menu::lockForUpdate()->findOrFail($i['menu_id']);
    abort_if(!$m->is_active, 422, "{$m->name} tidak aktif");
    abort_if($m->stock < $i['qty'], 422, "Stok {$m->name} tidak cukup");
    $tops = Topping::whereIn('id', $i['toppings'] ?? [])->get();
    $unit = $m->price + $tops->sum('price'); $total += $unit * $i['qty'];
    $m->decrement('stock', $i['qty']); $lines[] = [$m, $i['qty'], $unit, $tops];
   }
   abort_if($d['method'] === 'cash' && $d['paid'] < $total, 422, 'Uang diterima kurang');
   $paid = $d['method'] === 'cash' ? $d['paid'] : $total;
   $c = filled($d['customer'] ?? null) ? Customer::create(['name' => $d['customer']]) : null;
   $o = Order::create(['invoice_no' => 'INV' . now()->format('ymdHis') . rand(10, 99), 'user_id' => $r->user()->id, 'customer_id' => $c?->id, 'total' => $total, 'status' => 'paid', 'ordered_at' => now()]);
   foreach ($lines as [$m, $q, $u, $tops]) {
    $it = $o->items()->create(['menu_id' => $m->id, 'menu_name' => $m->name, 'unit_price' => $u, 'qty' => $q, 'subtotal' => $u * $q]);
    foreach ($tops as $t) $it->toppings()->create(['topping_id' => $t->id, 'topping_name' => $t->name, 'price' => $t->price]);
   }
   $o->payment()->create(['method' => $d['method'], 'amount_paid' => $paid, 'change_amount' => $paid - $total]);
   return $o;
  });
  return response()->json($this->show($order), 201);
 }
 function void(Request $r, Order $order) {
  abort_if($order->status === 'void', 409, 'Order sudah di-void');
  $r->validate(['reason' => 'required|max:100']);
  DB::transaction(function () use ($order, $r) {
   foreach ($order->items as $i) Menu::whereKey($i->menu_id)->increment('stock', $i->qty);
   $order->update(['status' => 'void', 'void_reason' => $r->reason]);
  });
  return $this->show($order->fresh());
 }
}
