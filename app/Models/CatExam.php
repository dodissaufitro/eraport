<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class CatExam extends Model
{
    protected $fillable = [
        'school_id', 'subject_id', 'classroom_id', 'semester_id', 'teacher_id',
        'title', 'description', 'exam_token', 'token_expires_at', 'target_component_code', 'duration_minutes',
        'passing_score', 'start_at', 'end_at', 'shuffle_questions',
        'show_result_to_student', 'auto_sync_to_grade', 'status',
    ];

    protected function casts(): array
    {
        return [
            'token_expires_at' => 'datetime',
            'start_at' => 'datetime',
            'end_at' => 'datetime',
            'shuffle_questions' => 'boolean',
            'show_result_to_student' => 'boolean',
            'auto_sync_to_grade' => 'boolean',
        ];
    }

    public function refreshTokenIfExpired(int $ttlMinutes = 10): bool
    {
        if (empty($this->exam_token) || $this->token_expires_at === null || $this->token_expires_at->isPast()) {
            $this->rotateToken($ttlMinutes);

            return true;
        }

        return false;
    }

    public function rotateToken(int $ttlMinutes = 10): string
    {
        $token = strtoupper(Str::random(6));
        $this->forceFill([
            'exam_token' => $token,
            'token_expires_at' => now()->addMinutes($ttlMinutes),
        ])->save();

        return $token;
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }

    public function classroom(): BelongsTo
    {
        return $this->belongsTo(Classroom::class);
    }

    public function semester(): BelongsTo
    {
        return $this->belongsTo(Semester::class);
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class);
    }

    public function questions(): HasMany
    {
        return $this->hasMany(CatQuestion::class)->orderBy('sort_order')->orderBy('id');
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(CatAttempt::class);
    }
}
