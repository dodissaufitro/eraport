<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CatQuestion extends Model
{
    protected $fillable = [
        'cat_exam_id', 'question_text', 'question_type',
        'options', 'correct_option', 'points', 'sort_order',
    ];

    protected function casts(): array
    {
        return ['options' => 'array'];
    }

    public function exam(): BelongsTo
    {
        return $this->belongsTo(CatExam::class, 'cat_exam_id');
    }
}
