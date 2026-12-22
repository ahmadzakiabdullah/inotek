<?php

use App\Http\Controllers\Admin\AnalyticsController;
use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\CompetitionSessionController;
use App\Http\Controllers\Admin\EmailLogController;
use App\Http\Controllers\Admin\EmailSettingsController;
use App\Http\Controllers\Admin\EmailTemplateController;
use App\Http\Controllers\Admin\JudgeAssignmentController;
use App\Http\Controllers\Admin\JudgingNudgeController;
use App\Http\Controllers\Admin\ProjectApprovalController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\RoleController;
use App\Http\Controllers\Admin\Round2Controller;
use App\Http\Controllers\Admin\RubricController;
use App\Http\Controllers\Admin\SystemSettingsController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\CertificateController;
use App\Http\Controllers\ChangelogController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Judge\JudgeController;
use App\Http\Controllers\LeaderboardController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\Participant\ProjectController;
use App\Http\Controllers\WelcomeController;
use Illuminate\Support\Facades\Route;

Route::get('/', WelcomeController::class)->name('home');
Route::inertia('contact', 'contact/Index')->name('contact');

// Public Verification & Live Leaderboard
Route::get('verify/certificate/{hash}', [CertificateController::class, 'verify'])->name('certificates.verify');
Route::get('leaderboard', [LeaderboardController::class, 'index'])->name('leaderboard.index');

Route::middleware(['auth', 'verified'])->prefix('dashboard')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');
    Route::inertia('profile', 'account/profile')->name('account.profile');

    // Certificate Downloads
    Route::get('projects/{project}/certificate/participation', [CertificateController::class, 'downloadParticipation'])->name('certificates.downloadParticipation');
    Route::get('projects/{project}/certificate/achievement', [CertificateController::class, 'downloadAchievement'])->name('certificates.downloadAchievement');

    // Notifications
    Route::post('notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');
});

// Participant Project Routes. Only participants may register projects, so
// lecturers, judges and admins cannot enter (and then review or judge) their own.
Route::middleware(['auth', 'verified', 'role:user'])->prefix('dashboard')->group(function () {
    Route::resource('projects', ProjectController::class)->except(['create', 'show', 'edit']);
    Route::post('projects/{project}/submit', [ProjectController::class, 'submit'])->name('projects.submit');
});

Route::middleware(['auth', 'verified', 'role:admin,lecturer,judge'])
    ->prefix('dashboard')
    ->group(function () {
        Route::get('leaderboard', [LeaderboardController::class, 'index'])->name('dashboard.leaderboard');
    });

Route::middleware(['auth', 'verified', 'role:admin'])
    ->prefix('dashboard')
    ->group(function () {
        Route::get('changelog', [ChangelogController::class, 'index'])->name('changelog');
        Route::post('changelog/clear-cache', [ChangelogController::class, 'clearCache'])->name('changelog.clear-cache');
    });

// Keep compatibility with cached frontend bundles that still post to the
// original root-level URL. New bundles use /dashboard/changelog/clear-cache.
Route::post('changelog/clear-cache', [ChangelogController::class, 'clearCache'])
    ->middleware(['auth', 'verified', 'role:admin'])
    ->name('changelog.clear-cache.legacy');

Route::middleware(['auth', 'verified', 'role:admin'])
    ->prefix('dashboard')
    ->name('admin.')
    ->group(function () {
        Route::resource('roles', RoleController::class)->except(['create', 'show', 'edit']);
        Route::resource('users', UserController::class)->except(['create', 'show', 'edit']);
        Route::resource('sessions', CompetitionSessionController::class)->except(['create', 'show', 'edit']);
        Route::resource('categories', CategoryController::class)->except(['create', 'show', 'edit']);
        // IIS may reject PUT/PATCH before Laravel receives the request.
        Route::post('categories/{category}', [CategoryController::class, 'update'])->name('categories.save');
        // Use POST because IIS blocks PUT, PATCH and DELETE before Laravel receives them.
        Route::post('approvals/{project}/delete', [ProjectApprovalController::class, 'destroy'])->name('approvals.delete');
        Route::post('approvals/{project}/update', [ProjectApprovalController::class, 'updateProject'])->name('approvals.updateProject');
        Route::post('approvals/{project}/reopen', [ProjectApprovalController::class, 'reopen'])->name('approvals.reopen');
        // IIS may reject PUT/PATCH/DELETE before Laravel receives the request.
        Route::resource('rubrics', RubricController::class)->except(['create', 'show', 'edit', 'update', 'destroy']);
        Route::post('rubrics/{rubric}/update', [RubricController::class, 'update'])->name('rubrics.update');
        Route::post('rubrics/{rubric}/delete', [RubricController::class, 'destroy'])->name('rubrics.destroy');

        // Manual Announcements
        Route::get('announcements', [NotificationController::class, 'createAnnouncement'])->name('announcements.index');
        Route::post('announcements', [NotificationController::class, 'sendAnnouncement'])->name('announcements.send');

        // System Settings
        Route::get('admin-settings', [SystemSettingsController::class, 'index'])->name('settings.index');
        Route::post('admin-settings', [SystemSettingsController::class, 'update'])->name('settings.update');

        // Email & Notifications
        Route::get('email', [EmailSettingsController::class, 'index'])->name('email.index');
        Route::post('email', [EmailSettingsController::class, 'update'])->name('email.update');
        Route::post('email/test', [EmailSettingsController::class, 'test'])->name('email.test');
        Route::post('email/failed/retry', [EmailSettingsController::class, 'retryFailed'])->name('email.failed.retry');
        Route::post('email/failed/discard', [EmailSettingsController::class, 'discardFailed'])->name('email.failed.discard');
        Route::get('email/logs', [EmailLogController::class, 'index'])->name('email.logs');
        Route::get('email/templates', [EmailTemplateController::class, 'index'])->name('email.templates.index');
        Route::get('email/templates/{event}', [EmailTemplateController::class, 'edit'])->where('event', '[a-z-]+')->name('email.templates.edit');
        Route::post('email/templates/{event}', [EmailTemplateController::class, 'update'])->where('event', '[a-z-]+')->name('email.templates.update');
        Route::post('email/templates/{event}/reset', [EmailTemplateController::class, 'reset'])->where('event', '[a-z-]+')->name('email.templates.reset');
        Route::post('email/templates/{event}/preview', [EmailTemplateController::class, 'preview'])->where('event', '[a-z-]+')->name('email.templates.preview');
    });

Route::middleware(['auth', 'verified', 'role:admin,lecturer'])
    ->prefix('dashboard')
    ->name('admin.')
    ->group(function () {
        // Project Approvals
        Route::get('approvals', [ProjectApprovalController::class, 'index'])->name('approvals.index');
        Route::post('approvals/approve', [ProjectApprovalController::class, 'approve'])->name('approvals.approve');
        Route::post('approvals/store', [ProjectApprovalController::class, 'storeProject'])->name('approvals.storeProject');
        Route::post('approvals/{project}/reject', [ProjectApprovalController::class, 'reject'])->name('approvals.reject');
        Route::post('approvals/cancel', [ProjectApprovalController::class, 'cancel'])->name('approvals.cancel');
        Route::put('approvals/{project}/code', [ProjectApprovalController::class, 'updateCode'])->name('approvals.code');
    });

Route::middleware(['auth', 'verified', 'role:judge'])
    ->prefix('dashboard/judge')
    ->name('judge.')
    ->group(function () {
        Route::get('evaluations', [JudgeController::class, 'index'])->name('evaluations.index');
        Route::get('evaluations/{project}', [JudgeController::class, 'show'])->name('evaluations.show');
        Route::post('evaluations/{project}', [JudgeController::class, 'store'])->name('evaluations.store');
    });

// Backward-compatible aliases for cached frontend bundles using the old path.
Route::middleware(['auth', 'verified', 'role:judge'])
    ->prefix('judge')
    ->group(function () {
        Route::get('evaluations', [JudgeController::class, 'index']);
        Route::get('evaluations/{project}', [JudgeController::class, 'show']);
        Route::post('evaluations/{project}', [JudgeController::class, 'store']);
    });

// Judge Assignments: admins, plus lecturers an admin has allowed to assign
// judges (users.can_assign_judges). Auto-assign stays admin-only below.
Route::middleware(['auth', 'verified', 'can:assign-judges'])
    ->prefix('dashboard')
    ->name('admin.')
    ->group(function () {
        Route::get('assignments', [JudgeAssignmentController::class, 'index'])->name('assignments.index');
        Route::post('assignments', [JudgeAssignmentController::class, 'store'])->name('assignments.store');
        Route::post('assignments/bulk', [JudgeAssignmentController::class, 'bulk'])->name('assignments.bulk');
        // IIS may reject DELETE before Laravel receives the request.
        Route::post('assignments/{assignment}/delete', [JudgeAssignmentController::class, 'destroy'])->name('assignments.delete');
        Route::delete('assignments/{assignment}', [JudgeAssignmentController::class, 'destroy'])->name('assignments.destroy');
    });

Route::middleware(['auth', 'verified', 'role:admin'])
    ->prefix('dashboard')
    ->name('admin.')
    ->group(function () {
        // Auto-assign changes every project in the round at once, so only admins may run it.
        Route::post('assignments/auto', [JudgeAssignmentController::class, 'autoAssign'])->name('assignments.auto');

        // Round 2 Shortlisting & Scoring
        Route::get('round2', [Round2Controller::class, 'index'])->name('round2.index');
        Route::post('round2/shortlist-limit', [Round2Controller::class, 'updateShortlistLimit'])->name('round2.shortlistLimit');
        Route::post('round2/lock', [Round2Controller::class, 'lockToggle'])->name('round2.lockToggle');
        Route::post('round2/{project}/award', [Round2Controller::class, 'assignAward'])->name('round2.assignAward');
        // Wildcards: Best Presenter nominees added to Round 2 on top of the shortlist.
        Route::post('round2/wildcards/{project}', [Round2Controller::class, 'addWildcard'])->name('round2.wildcards.add');
        Route::post('round2/wildcards/{project}/remove', [Round2Controller::class, 'removeWildcard'])->name('round2.wildcards.remove');

        // System Audit Logs
        Route::get('audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index');

        // Judge Reminders (Nudge)
        Route::post('judges/nudge', [JudgingNudgeController::class, 'nudge'])->name('judges.nudge');

        // Reports & Export, Analytics
        Route::get('reports', [ReportController::class, 'index'])->name('reports.index');
        Route::get('reports/{type}.{format}', [ReportController::class, 'download'])
            ->where(['type' => '[a-z-]+', 'format' => 'csv|pdf'])
            ->name('reports.download');
        Route::get('analytics', [AnalyticsController::class, 'index'])->name('analytics.index');
    });

require __DIR__.'/settings.php';
