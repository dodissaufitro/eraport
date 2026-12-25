<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Grade extends Model
{
    protected $fillable = [
        'student_id', 'subject_id', 'classroom_id', 'semester_id', 'teacher_id',
        'final_score', 'predicate', 'description',
        'remedial_score', 'enrichment_score', 'status', 'finalized_at',
    ];

    protected function casts(): array
    {
        return [
            'final_score' => 'float',
            'remedial_score' => 'float',
            'enrichment_score' => 'float',
            'finalized_at' => 'datetime',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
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

    public function details(): HasMany
    {
        return $this->hasMany(GradeDetail::class);
    }
}
