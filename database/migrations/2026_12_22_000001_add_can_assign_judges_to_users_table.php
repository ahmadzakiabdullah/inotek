<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lets an admin allow selected lecturers to manage judge assignments.
 * Only lecturers use it: admins can always assign, other roles never can.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('users', 'can_assign_judges')) {
            return;
        }

        Schema::table('users', function (Blueprint $table) {
            $table->boolean('can_assign_judges')->default(false);
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('users', 'can_assign_judges')) {
            return;
        }

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('can_assign_judges');
        });
    }
};
