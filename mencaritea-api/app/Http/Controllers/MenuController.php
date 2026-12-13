<?php
namespace App\Http\Controllers;
use App\Models\{Menu, Category, Topping};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
class MenuController extends Controller {
 const R = ['name' => 'required|max:25', 'category_id' => 'nullable|exists:categories,id', 'size' => 'required|max:10', 'price' => 'required|integer|min:0', 'stock' => 'required|integer|min:0'];
 function index() { return Menu::with('category')->where('is_active', 1)->get(); }
 function store(Request $r) {
  $data = $r->validate(self::R + ['image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120']);
  if ($r->hasFile('image')) $data['image'] = $r->file('image')->store('menus', 'public');
  return response()->json(Menu::create($data), 201);
 }
 function update(Request $r, Menu $menu) {
  $data = $r->validate(self::R + ['image' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:5120']);
  $oldImage = $menu->image;
  if ($r->hasFile('image')) $data['image'] = $r->file('image')->store('menus', 'public');
  $menu->update($data);
  if ($r->hasFile('image') && $oldImage) Storage::disk('public')->delete($oldImage);
  return $menu->fresh();
 }
 function destroy(Menu $menu) { $menu->update(['is_active' => false]); return response()->noContent(); }
 function toppings() { return Topping::where('is_active', 1)->get(); }
 function topping(Request $r) { return response()->json(Topping::create($r->validate(['name' => 'required|max:25', 'price' => 'required|integer|min:0'])), 201); }
 function delTopping(Topping $topping) { $topping->update(['is_active' => false]); return response()->noContent(); }
 function categories() { return Category::all(); }
 function category(Request $r) { return response()->json(Category::create($r->validate(['name' => 'required|max:50'])), 201); }
 function delCategory(Category $category) { $category->delete(); return response()->noContent(); }
}
