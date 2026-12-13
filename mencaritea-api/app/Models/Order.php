<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
class Order extends Model { protected $guarded = []; protected $casts = ["ordered_at" => "datetime"]; function items(){ return $this->hasMany(OrderItem::class); } function payment(){ return $this->hasOne(Payment::class); } function user(){ return $this->belongsTo(\App\Models\User::class); } function customer(){ return $this->belongsTo(Customer::class); } }
