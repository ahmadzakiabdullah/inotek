<?php

namespace Tests\Feature\Admin;

use App\Models\Category;
use App\Models\CompetitionSession;
use App\Models\JudgeAssignment;
use App\Models\Project;
use App\Models\Setting;
use App\Models\User;
use App\Services\JudgeAutoAssigner;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LecturerJudgeAssignmentTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected CompetitionSession $session;

    protected Category $category;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        $this->admin = User::factory()->create(['role_id' => 1]);
        $this->session = CompetitionSession::create(['name' => 'Session 2026', 'is_active' => true, 'r2_locked' => false]);
        $this->category = Category::create(['session_id' => $this->session->id, 'code' => 'ICT', 'name' => 'ICT']);
    }

    private function project(string $code): Project
    {
        return Project::create([
            'session_id' => $this->session->id,
            'category_id' => $this->category->id,
            'user_id' => User::factory()->create(['role_id' => 4])->id,
            'pcode' => $code,
            'title' => "Project {$code}",
            'abstract' => 'Abstract',
            'institution_type' => 'utem',
            'status' => Project::STATUS_APPROVED,
            'supervisor_name' => 'Supervisor',
            'supervisor_email' => 'supervisor@example.com',
        ]);
    }

    private function lecturer(bool $canAssign): User
    {
        return User::factory()->create(['role_id' => 2, 'can_assign_judges' => $canAssign]);
    }

    public function test_permitted_lecturer_can_open_workspace_assign_and_remove(): void
    {
        $lecturer = $this->lecturer(true);
        $judge = User::factory()->create(['role_id' => 3]);
        $project = $this->project('ICT-01');

        $this->actingAs($lecturer)->get(route('admin.assignments.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/assignments/Index')
                ->where('auth.user.can_assign_judges', true));

        $this->actingAs($lecturer)
            ->post(route('admin.assignments.store'), ['project_id' => $project->id, 'judge_id' => $judge->id, 'round_no' => 1])
            ->assertSessionHasNoErrors();

        $assignment = JudgeAssignment::firstOrFail();
        $this->assertDatabaseHas('audit_logs', ['user_id' => $lecturer->id, 'action' => 'ASSIGN_JUDGE']);

        $this->actingAs($lecturer)
            ->post(route('admin.assignments.delete', $assignment))
            ->assertSessionHasNoErrors();

        $this->assertDatabaseCount('judge_assignments', 0);
    }

    public function test_permitted_lecturer_can_bulk_assign(): void
    {
        $lecturer = $this->lecturer(true);
        $judges = User::factory()->count(2)->create(['role_id' => 3]);
        $project = $this->project('ICT-01');

        $this->actingAs($lecturer)->post(route('admin.assignments.bulk'), [
            'round_no' => 1,
            'pairs' => $judges->map(fn (User $judge) => ['project_id' => $project->id, 'judge_id' => $judge->id])->all(),
        ])->assertSessionHasNoErrors();

        $this->assertDatabaseCount('judge_assignments', 2);
    }

    public function test_lecturer_without_permission_is_refused(): void
    {
        $lecturer = $this->lecturer(false);
        $judge = User::factory()->create(['role_id' => 3]);
        $project = $this->project('ICT-01');

        $this->actingAs($lecturer)->get(route('admin.assignments.index'))->assertForbidden();
        $this->actingAs($lecturer)
            ->post(route('admin.assignments.store'), ['project_id' => $project->id, 'judge_id' => $judge->id, 'round_no' => 1])
            ->assertForbidden();

        $this->assertDatabaseCount('judge_assignments', 0);
    }

    public function test_other_roles_are_refused_even_with_the_flag_set(): void
    {
        $judge = User::factory()->create(['role_id' => 3, 'can_assign_judges' => true]);
        $participant = User::factory()->create(['role_id' => 4, 'can_assign_judges' => true]);

        $this->actingAs($judge)->get(route('admin.assignments.index'))->assertForbidden();
        $this->actingAs($participant)->get(route('admin.assignments.index'))->assertForbidden();
    }

    public function test_auto_assign_stays_admin_only(): void
    {
        Setting::set(JudgeAutoAssigner::SETTING_ENABLED, '1');
        $lecturer = $this->lecturer(true);
        User::factory()->count(2)->create(['role_id' => 3]);
        $this->project('ICT-01');

        $this->actingAs($lecturer)->get(route('admin.assignments.index'))
            ->assertInertia(fn ($page) => $page->where('autoAssign.enabled', false));
        $this->actingAs($this->admin)->get(route('admin.assignments.index'))
            ->assertInertia(fn ($page) => $page->where('autoAssign.enabled', true));

        $this->actingAs($lecturer)
            ->post(route('admin.assignments.auto'), ['round_no' => 1, 'judges_per_project' => 2])
            ->assertForbidden();

        $this->assertDatabaseCount('judge_assignments', 0);
    }

    public function test_admin_grants_and_revokes_the_permission(): void
    {
        $lecturer = $this->lecturer(false);
        $payload = [
            'name' => $lecturer->name,
            'username' => $lecturer->username,
            'email' => $lecturer->email,
            'role_id' => 2,
        ];

        $this->actingAs($this->admin)
            ->put(route('admin.users.update', $lecturer), $payload + ['can_assign_judges' => true])
            ->assertSessionHasNoErrors();
        $this->assertTrue($lecturer->fresh()->can_assign_judges);
        $this->assertDatabaseHas('audit_logs', ['action' => 'GRANT_ASSIGN_JUDGES']);

        $this->actingAs($this->admin)
            ->put(route('admin.users.update', $lecturer), $payload + ['can_assign_judges' => false])
            ->assertSessionHasNoErrors();
        $this->assertFalse($lecturer->fresh()->can_assign_judges);
        $this->assertDatabaseHas('audit_logs', ['action' => 'REVOKE_ASSIGN_JUDGES']);
    }

    public function test_permission_is_cleared_when_the_user_is_no_longer_a_lecturer(): void
    {
        $lecturer = $this->lecturer(true);

        $this->actingAs($this->admin)->put(route('admin.users.update', $lecturer), [
            'name' => $lecturer->name,
            'username' => $lecturer->username,
            'email' => $lecturer->email,
            'role_id' => 3,
            'can_assign_judges' => true,
        ])->assertSessionHasNoErrors();

        $this->assertFalse($lecturer->fresh()->can_assign_judges);
    }

    public function test_admin_can_create_a_lecturer_with_the_permission(): void
    {
        $this->actingAs($this->admin)->post(route('admin.users.store'), [
            'name' => 'Dr Lecturer',
            'username' => 'drlecturer',
            'email' => 'dr.lecturer@example.com',
            'password' => 'Password123!',
            'role_id' => 2,
            'can_assign_judges' => true,
        ])->assertSessionHasNoErrors();

        $this->assertTrue(User::where('username', 'drlecturer')->firstOrFail()->can_assign_judges);
    }
}
