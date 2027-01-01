<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cat_exams', function (Blueprint $table) {
            $table->string('exam_token', 12)->nullable()->after('description');
        });
    }

    public function down(): void
    {
        Schema::table('cat_exams', function (Blueprint $table) {
            $table->dropColumn('exam_token');
        });
    }
};
