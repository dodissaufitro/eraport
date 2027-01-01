<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cat_exams', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->foreignId('teacher_id')->nullable()->constrained('teachers')->nullOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('target_component_code', 30)->default('ujian'); // ujian, sumatif, formatif, tugas
            $table->unsignedSmallInteger('duration_minutes')->default(60);
            $table->unsignedSmallInteger('passing_score')->default(75);
            $table->timestamp('start_at')->nullable();
            $table->timestamp('end_at')->nullable();
            $table->boolean('shuffle_questions')->default(true);
            $table->boolean('show_result_to_student')->default(true);
            $table->boolean('auto_sync_to_grade')->default(true);
            $table->enum('status', ['draft', 'published', 'closed'])->default('draft');
            $table->timestamps();

            $table->index(['classroom_id', 'semester_id', 'status']);
        });

        Schema::create('cat_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cat_exam_id')->constrained('cat_exams')->cascadeOnDelete();
            $table->text('question_text');
            $table->enum('question_type', ['multiple_choice', 'true_false'])->default('multiple_choice');
            $table->json('options');
            $table->string('correct_option', 10);
            $table->unsignedSmallInteger('points')->default(10);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('cat_attempts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cat_exam_id')->constrained('cat_exams')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->timestamp('started_at');
            $table->timestamp('submitted_at')->nullable();
            $table->decimal('score', 5, 2)->nullable();
            $table->unsignedInteger('total_points')->default(0);
            $table->unsignedInteger('earned_points')->default(0);
            $table->enum('status', ['in_progress', 'submitted', 'graded'])->default('in_progress');
            $table->timestamp('synced_to_grade_at')->nullable();
            $table->timestamps();

            $table->unique(['cat_exam_id', 'student_id'], 'cat_attempt_unique');
        });

        Schema::create('cat_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('cat_attempt_id')->constrained('cat_attempts')->cascadeOnDelete();
            $table->foreignId('cat_question_id')->constrained('cat_questions')->cascadeOnDelete();
            $table->string('selected_option', 10)->nullable();
            $table->boolean('is_correct')->default(false);
            $table->unsignedSmallInteger('points_earned')->default(0);
            $table->timestamps();

            $table->unique(['cat_attempt_id', 'cat_question_id'], 'cat_answer_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cat_answers');
        Schema::dropIfExists('cat_attempts');
        Schema::dropIfExists('cat_questions');
        Schema::dropIfExists('cat_exams');
    }
};
