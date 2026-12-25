<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReportCardSubject extends Model
{
    protected $fillable = [
        'report_card_id', 'subject_id', 'subject_name', 'subject_category',
        'kkm', 'final_score', 'predicate', 'description', 'sort_order',
    ];

    protected function casts(): array
    {
        return ['final_score' => 'float'];
    }

    public function reportCard(): BelongsTo
    {
        return $this->belongsTo(ReportCard::class);
    }

    public function subject(): BelongsTo
    {
        return $this->belongsTo(Subject::class);
    }
}
