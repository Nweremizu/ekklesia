<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::inertia('/contact', 'contact')->name('contact');
Route::inertia('/privacy', 'legal/Privacy')->name('privacy');
Route::inertia('/terms', 'legal/Terms')->name('terms');

require __DIR__.'/auth.php';
require __DIR__.'/app.php';
