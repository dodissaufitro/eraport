<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ReportCard extends Model
{
    protected $fillable = [
        'student_id', 'classroom_id', 'semester_id', 'school_year_id',
        'homeroom_teacher_id', 'homeroom_teacher_name', 'homeroom_teacher_nip',
        'principal_name', 'principal_nip', 'average_score', 'class_rank',
        'sick_days', 'permission_days', 'absent_days', 'promotion_status',
        'achievements', 'status', 'verification_code', 'issued_place',
        'issued_date', 'approved_by', 'approved_at', 'published_at',
        'is_locked', 'revision_reason',
    ];

    protected function casts(): array
    {
        return [
            'average_score' => 'float',
            'issued_date' => 'date',
            'approved_at' => 'datetime',
            'published_at' => 'datetime',
            'is_locked' => 'boolean',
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

    public function schoolYear(): BelongsTo
    {
        return $this->belongsTo(SchoolYear::class);
    }

    public function homeroomTeacher(): BelongsTo
    {
        return $this->belongsTo(Teacher::class, 'homeroom_teacher_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function subjects(): HasMany
    {
        return $this->hasMany(ReportCardSubject::class)->orderBy('sort_order');
    }

    public function notes(): HasMany
    {
        return $this->hasMany(ReportCardNote::class);
    }

    public function approvals(): HasMany
    {
        return $this->hasMany(ReportCardApproval::class)->orderByDesc('acted_at');
    }
}
