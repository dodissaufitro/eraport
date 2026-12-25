<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('report_cards', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->foreignId('school_year_id')->constrained('school_years')->cascadeOnDelete();
            $table->foreignId('homeroom_teacher_id')->nullable()->constrained('teachers')->nullOnDelete();
            $table->string('homeroom_teacher_name')->nullable();
            $table->string('homeroom_teacher_nip', 30)->nullable();
            $table->string('principal_name')->nullable();
            $table->string('principal_nip', 30)->nullable();
            $table->decimal('average_score', 5, 2)->nullable();
            $table->unsignedSmallInteger('class_rank')->nullable();
            $table->unsignedSmallInteger('sick_days')->default(0);
            $table->unsignedSmallInteger('permission_days')->default(0);
            $table->unsignedSmallInteger('absent_days')->default(0);
            $table->enum('promotion_status', ['belum_ditentukan', 'naik_kelas', 'tinggal_kelas', 'lulus'])->default('belum_ditentukan');
            $table->text('achievements')->nullable();
            $table->enum('status', ['draft', 'pemeriksaan', 'disahkan', 'diterbitkan'])->default('draft');
            $table->string('verification_code', 64)->unique();
            $table->string('issued_place', 100)->nullable();
            $table->date('issued_date')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->boolean('is_locked')->default(false);
            $table->text('revision_reason')->nullable();
            $table->timestamps();
            $table->unique(['student_id', 'classroom_id', 'semester_id'], 'report_cards_unique');
            $table->index(['semester_id', 'status']);
        });

        Schema::create('report_card_subjects', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_card_id')->constrained('report_cards')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->string('subject_name', 150);
            $table->string('subject_category', 50)->default('Wajib');
            $table->unsignedSmallInteger('kkm')->default(75);
            $table->decimal('final_score', 5, 2)->nullable();
            $table->string('predicate', 5)->nullable();
            $table->text('description')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
            $table->unique(['report_card_id', 'subject_id'], 'rc_subjects_unique');
        });

        Schema::create('report_card_notes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_card_id')->nullable()->constrained('report_cards')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('classroom_id')->constrained('classrooms')->cascadeOnDelete();
            $table->foreignId('semester_id')->constrained('semesters')->cascadeOnDelete();
            $table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $table->enum('note_type', ['wali_kelas', 'guru', 'prestasi'])->default('wali_kelas');
            $table->text('content');
            $table->timestamps();
            $table->index(['student_id', 'semester_id']);
        });

        Schema::create('report_card_approvals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_card_id')->constrained('report_cards')->cascadeOnDelete();
            $table->enum('action', ['submit', 'verify', 'approve', 'publish', 'reopen']);
            $table->foreignId('acted_by')->constrained('users')->cascadeOnDelete();
            $table->text('notes')->nullable();
            $table->timestamp('acted_at');
            $table->timestamps();
            $table->index(['report_card_id', 'acted_at']);
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->text('message');
            $table->enum('type', ['info', 'success', 'warning', 'error'])->default('info');
            $table->string('link')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->index(['user_id', 'read_at']);
        });

        Schema::create('announcements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->text('content');
            $table->string('target_role', 50)->nullable();
            $table->boolean('is_published')->default(true);
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->index(['school_id', 'is_published']);
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 100)->index();
            $table->string('auditable_type', 150)->nullable();
            $table->unsignedBigInteger('auditable_id')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index(['auditable_type', 'auditable_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('announcements');
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('report_card_approvals');
        Schema::dropIfExists('report_card_notes');
        Schema::dropIfExists('report_card_subjects');
        Schema::dropIfExists('report_cards');
    }
};
