<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('grade_components', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('subject_id')->nullable()->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('semester_id')->nullable()->constrained('semesters')->cascadeOnDelete();
            $table->string('code', 30); // tugas, formatif, sumatif, praktik, proyek, ujian
            $table->string('name', 100);
            $table->decimal('weight', 5, 2)->default(0); // percentage weight e.g. 20.00
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->index(['school_id', 'subject_id', 'semester_id']);
        });

        Schema::create('grades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->foreignId('teacher_id')->nullable()->constrained('teachers')->nullOnDelete();
            $table->decimal('final_score', 5, 2)->nullable();
            $table->string('predicate', 5)->nullable(); // A, B, C, D
            $table->text('description')->nullable();
            $table->decimal('remedial_score', 5, 2)->nullable();
            $table->decimal('enrichment_score', 5, 2)->nullable();
            $table->enum('status', ['draft', 'final'])->default('draft');
            $table->timestamp('finalized_at')->nullable();
            $table->timestamps();
            $table->unique(['student_id', 'subject_id', 'classroom_id', 'semester_id'], 'grades_unique_student_subject');
            $table->index(['classroom_id', 'subject_id', 'semester_id']);
        });

        Schema::create('grade_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('grade_id')->constrained('grades')->cascadeOnDelete();
            $table->foreignId('grade_component_id')->constrained('grade_components')->cascadeOnDelete();
            $table->string('component_code', 30);
            $table->decimal('score', 5, 2)->nullable();
            $table->string('notes')->nullable();
            $table->timestamps();
            $table->unique(['grade_id', 'grade_component_id'], 'grade_details_unique');
        });

        Schema::create('attendance', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->unsignedSmallInteger('present_days')->default(0);
            $table->unsignedSmallInteger('sick_days')->default(0);
            $table->unsignedSmallInteger('permission_days')->default(0);
            $table->unsignedSmallInteger('absent_days')->default(0);
            $table->unsignedSmallInteger('late_days')->default(0);
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->unique(['student_id', 'classroom_id', 'semester_id'], 'attendance_unique');
        });

        Schema::create('extracurriculars', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('name', 100);
            $table->text('description')->nullable();
            $table->string('coach_name', 100)->nullable();
            $table->string('schedule', 100)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->index('school_id');
        });

        Schema::create('student_extracurriculars', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('extracurricular_id')->constrained('extracurriculars')->cascadeOnDelete();
            $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->enum('grade', ['Sangat Baik', 'Baik', 'Cukup', 'Kurang'])->default('Baik');
            $table->text('description')->nullable();
            $table->timestamps();
            $table->unique(['student_id', 'extracurricular_id', 'semester_id'], 'student_extra_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_extracurriculars');
        Schema::dropIfExists('extracurriculars');
        Schema::dropIfExists('attendance');
        Schema::dropIfExists('grade_details');
        Schema::dropIfExists('grades');
        Schema::dropIfExists('grade_components');
    }
};
