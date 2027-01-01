<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CatAnswer extends Model
{
    protected $fillable = [
        'cat_attempt_id', 'cat_question_id',
        'selected_option', 'is_correct', 'points_earned',
    ];

    protected function casts(): array
    {
        return ['is_correct' => 'boolean'];
    }

    public function attempt(): BelongsTo
    {
        return $this->belongsTo(CatAttempt::class, 'cat_attempt_id');
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(CatQuestion::class, 'cat_question_id');
    }
}
