<?php
namespace App\Http\Controllers;
use App\Models\{Order, OrderItem};
use Illuminate\Http\Request;
class ReportController extends Controller {
 function index(Request $r) {
  $from = ($r->date('from') ?? now()->startOfMonth())->startOfDay(); $to = ($r->date('to') ?? now())->endOfDay();
  $orders = Order::with('payment', 'user')->whereBetween('ordered_at', [$from, $to])->latest('ordered_at')->get();
  $paid = $orders->where('status', 'paid');
  $top = OrderItem::selectRaw('menu_name, sum(qty) as qty, sum(subtotal) as total')->whereHas('order', fn($q) => $q->where('status', 'paid')->whereBetween('ordered_at', [$from, $to]))->groupBy('menu_name')->orderByDesc('qty')->limit(5)->get();
  return ['summary' => ['revenue' => $paid->sum('total'), 'count' => $paid->count(), 'void' => $orders->where('status', 'void')->count()],
   'daily' => $paid->groupBy(fn($o) => $o->ordered_at->toDateString())->map(fn($g, $d) => ['date' => $d, 'total' => $g->sum('total')])->values(),
   'top' => $top, 'orders' => $orders->values()];
 }
}
