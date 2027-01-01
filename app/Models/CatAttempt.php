<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CatAttempt extends Model
{
    protected $fillable = [
        'cat_exam_id', 'student_id', 'started_at', 'submitted_at',
        'score', 'total_points', 'earned_points', 'status', 'synced_to_grade_at',
    ];

    protected function casts(): array
    {
        return [
            'started_at' => 'datetime',
            'submitted_at' => 'datetime',
            'synced_to_grade_at' => 'datetime',
            'score' => 'float',
        ];
    }

    public function exam(): BelongsTo
    {
        return $this->belongsTo(CatExam::class, 'cat_exam_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function answers(): HasMany
    {
        return $this->hasMany(CatAnswer::class);
    }
}
