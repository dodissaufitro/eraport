<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GradeDetail extends Model
{
    protected $fillable = ['grade_id', 'grade_component_id', 'component_code', 'score', 'notes'];

    protected function casts(): array
    {
        return ['score' => 'float'];
    }

    public function grade(): BelongsTo
    {
        return $this->belongsTo(Grade::class);
    }

    public function component(): BelongsTo
    {
        return $this->belongsTo(GradeComponent::class, 'grade_component_id');
    }
}
