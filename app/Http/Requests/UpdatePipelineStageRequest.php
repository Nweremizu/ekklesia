<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\PipelineStage;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePipelineStageRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'pipeline_stage' => ['required', 'string', Rule::in(PipelineStage::values())],
        ];
    }
}
