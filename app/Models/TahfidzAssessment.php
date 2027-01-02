<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TahfidzAssessment extends Model
{
    protected $fillable = [
        'school_id', 'student_id', 'classroom_id', 'semester_id', 'teacher_id',
        'juz', 'surah_name', 'kelancaran', 'makhraj', 'tajwid', 'nilai', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'kelancaran' => 'float',
            'makhraj' => 'float',
            'tajwid' => 'float',
            'nilai' => 'float',
        ];
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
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
}
