<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Permissions\Permission;
use Illuminate\Foundation\Http\FormRequest;

class StoreMemberImportRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission(Permission::MEMBERS_CREATE) ?? false;
    }

    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'file.required' => 'Please select a CSV file to upload.',
            'file.mimes' => 'The file must be a CSV (.csv) file.',
            'file.max' => 'The file must not exceed 2 MB.',
        ];
    }
}
