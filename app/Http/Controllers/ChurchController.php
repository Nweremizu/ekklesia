<?php

namespace App\Http\Controllers;

use App\Models\Church;
use App\Http\Requests\StoreChurchRequest;
use App\Http\Requests\UpdateChurchRequest;

class ChurchController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreChurchRequest $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(Church $church)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Church $church)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateChurchRequest $request, Church $church)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Church $church)
    {
        //
    }
}
