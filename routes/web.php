<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::inertia('/contact', 'contact')->name('contact');

require __DIR__.'/auth.php';
require __DIR__.'/app.php';
