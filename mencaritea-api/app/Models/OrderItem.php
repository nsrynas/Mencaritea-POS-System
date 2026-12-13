<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class OrderItem extends Model { protected $guarded = []; public $timestamps = false; function toppings(){ return $this->hasMany(OrderItemTopping::class); } function order(){ return $this->belongsTo(Order::class); } }
