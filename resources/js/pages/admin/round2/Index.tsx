import { Head, useForm, Link, router } from '@inertiajs/react';
import {
    Sliders,
    Lock,
    Unlock,
    ClipboardList,
    CheckSquare,
    Sparkles,
    Trophy,
    MessageSquare,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';
import WildcardsPanel from '@/components/round2/wildcards-panel';
import type {
    Round2Wildcard,
    WildcardCandidate,
    WildcardCategory,
} from '@/components/round2/wildcards-panel';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

interface Project {
    id: number;
    title: string;
    pcode: string | null;
    avg_score: string;
    judges_count: number;
}

interface Round2Score {
    id: number;
    title: string;
    pcode: string | null;
    category_id: number;
    round2_total: number;
    comments: string | null;
    category?: { name: string } | null;
}

interface CompetitionSession {
    id: number;
    name: string;
    is_active: boolean;
    r2_locked: boolean;
}

interface Props {
    shortlist: Record<number, Project[]>;
    round2Scores: Round2Score[];
    activeSession: CompetitionSession | null;
    limit: number;
    categories?: WildcardCategory[];
    wildcards?: Round2Wildcard[];
    wildcardCandidates?: WildcardCandidate[];
    wildcardLimit?: number;
    scoringStartedCategoryIds?: number[];
    shortlistTies?: Record<number, ShortlistTie>;
}

interface TiedProject {
    pcode: string | null;
    title: string;
    avg_score: number;
}

/** Projects sharing the cut-off Round 1 average, inside and just outside the shortlist. */
interface ShortlistTie {
    in: TiedProject[];
    out: TiedProject[];
}

export default function Round2Index({
    shortlist,
    round2Scores,
    activeSession,
    limit,
    categories = [],
    wildcards = [],
    wildcardCandidates = [],
    wildcardLimit = 0,
    scoringStartedCategoryIds = [],
    shortlistTies = {},
}: Props) {
    const lockForm = useForm({});
    const [currentLimit, setCurrentLimit] = useState(limit);

    const handleLockToggle = (e: React.FormEvent) => {
        e.preventDefault();

        if (
            !activeSession?.r2_locked &&
            !window.confirm(
                'Finalize Round 2 judging? Judges will no longer be able to submit or edit scores, and Round 2 assignments cannot be changed.',
            )
        ) {
            return;
        }

        // Send the intended state so a double submit cannot lock and then unlock.
        lockForm.transform(() => ({ locked: !activeSession?.r2_locked }));
        lockForm.post('/dashboard/round2/lock', {
            // The server sends the success or refusal message as a toast.
            onError: (err) => {
                if (!err.error) {
                    toast.error('Error toggling Round 2 lock status.');
                }
            },
        });
    };

    // Helper to calculate total qualified project count across all categories
    const totalShortlisted = Object.values(shortlist).reduce(
        (acc, list) => acc + list.length,
        0,
    );

    return (
        <>
            <Head title="Round 2 Shortlist" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight lg:text-3xl">
                            <Trophy className="h-8 w-8 text-amber-500" />
                            Round 2 Shortlist & Scoring
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {activeSession
                                ? `Active Session: ${activeSession.name}`
                                : 'No active competition session.'}
                        </p>
                    </div>

                    {activeSession && (
                        <div className="flex items-center gap-2">
                            {/* Limit Adjuster Form */}
                            <form
                                method="GET"
                                action="/dashboard/round2"
                                className="mr-2 flex items-center gap-2"
                            >
                                <span className="text-xs font-semibold whitespace-nowrap text-muted-foreground">
                                    Shortlist size:
                                </span>
                                <select
                                    name="limit"
                                    value={currentLimit}
                                    onChange={(e) => {
                                        const limit = Number(e.target.value);
                                        const previousLimit = currentLimit;
                                        setCurrentLimit(limit);
                                        router.post(
                                            '/dashboard/round2/shortlist-limit',
                                            { limit },
                                            {
                                                preserveScroll: true,
                                                // Revert the dropdown if the server refuses the new size.
                                                onError: () =>
                                                    setCurrentLimit(
                                                        previousLimit,
                                                    ),
                                            },
                                        );
                                    }}
                                    className="rounded-md border border-border bg-background px-2 py-1 text-xs focus:ring-1 focus:ring-ring focus:outline-none"
                                >
                                    <option value="3">Top 3 Projects</option>
                                    <option value="5">Top 5 Projects</option>
                                    <option value="10">Top 10 Projects</option>
                                </select>
                            </form>

                            {/* Finalize Toggle Button */}
                            <form onSubmit={handleLockToggle}>
                                <Button
                                    type="submit"
                                    variant={
                                        activeSession.r2_locked
                                            ? 'destructive'
                                            : 'default'
                                    }
                                    disabled={lockForm.processing}
                                    className="h-8 gap-1.5 text-xs font-semibold shadow-md"
                                >
                                    {activeSession.r2_locked ? (
                                        <>
                                            <Lock className="h-3.5 w-3.5" />
                                            Reopen R2
                                        </>
                                    ) : (
                                        <>
                                            <Unlock className="h-3.5 w-3.5" />
                                            Finalize R2 Judging
                                        </>
                                    )}
                                </Button>
                            </form>
                        </div>
                    )}
                </div>

                {!activeSession ? (
                    <div className="border-warning/20 bg-warning/5 text-warning rounded-lg border p-4 text-sm">
                        No active competition session found at this time.
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Lock Warning Banner */}
                        {activeSession.r2_locked && (
                            <div className="flex items-center gap-2.5 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive">
                                <Lock className="h-4 w-4 shrink-0" />
                                <div>
                                    <span className="font-bold">
                                        Round 2 Finalized:
                                    </span>{' '}
                                    Scores and assignments are final. Judges
                                    cannot add or modify scores.
                                </div>
                            </div>
                        )}

                        {/* Top Shortlist Grid by Category */}
                        <div className="grid gap-6 md:grid-cols-2">
                            {Object.entries(shortlist).map(
                                ([categoryId, projects]) => {
                                    const category = categories.find(
                                        (c) => String(c.id) === categoryId,
                                    );
                                    const categoryName = category
                                        ? `${category.name} (${category.code})`
                                        : `Category ${categoryId}`;
                                    const categoryWildcards = wildcards.filter(
                                        (w) =>
                                            String(w.category_id) ===
                                            categoryId,
                                    );
                                    const tie =
                                        shortlistTies[Number(categoryId)];

                                    return (
                                        <Card
                                            key={categoryId}
                                            className="overflow-hidden border border-border/50 bg-card/60 shadow-md backdrop-blur-sm"
                                        >
                                            <CardHeader className="flex flex-row items-center justify-between border-b border-border/40 bg-primary/5 p-4">
                                                <div>
                                                    <CardTitle className="text-sm font-bold text-foreground">
                                                        {categoryName}
                                                    </CardTitle>
                                                    <CardDescription className="text-[10px]">
                                                        Showing Top {limit}{' '}
                                                        ordered by average Round
                                                        1 score
                                                        {categoryWildcards.length >
                                                            0 &&
                                                            `, plus ${categoryWildcards.length} wildcard`}
                                                    </CardDescription>
                                                </div>
                                                <Badge className="border-primary/20 bg-primary/10 font-mono text-[10px] text-primary hover:bg-primary/20">
                                                    {projects.length +
                                                        categoryWildcards.length}{' '}
                                                    Qualified
                                                </Badge>
                                            </CardHeader>
                                            {tie && (
                                                <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-[11px] text-amber-800 dark:text-amber-300">
                                                    <span className="font-bold">
                                                        Tie at the cut-off (
                                                        {tie.out[0].avg_score.toFixed(
                                                            2,
                                                        )}
                                                        %):
                                                    </span>{' '}
                                                    {tie.out
                                                        .map((p) => p.pcode)
                                                        .join(', ')}{' '}
                                                    {tie.out.length === 1
                                                        ? 'has'
                                                        : 'have'}{' '}
                                                    the same Round 1 average as{' '}
                                                    {tie.in
                                                        .map((p) => p.pcode)
                                                        .join(', ')}{' '}
                                                    but{' '}
                                                    {tie.out.length === 1
                                                        ? 'is'
                                                        : 'are'}{' '}
                                                    not shortlisted, because
                                                    ties are broken by project
                                                    code. Review this before
                                                    assigning Round 2 judges.
                                                </div>
                                            )}
                                            <CardContent className="p-0">
                                                <Table>
                                                    <TableHeader>
                                                        <TableRow className="border-b border-border/30 bg-muted/10 hover:bg-transparent">
                                                            <TableHead className="py-2 pl-4 text-xs font-semibold">
                                                                Code
                                                            </TableHead>
                                                            <TableHead className="text-xs font-semibold">
                                                                Project Title
                                                            </TableHead>
                                                            <TableHead className="w-[90px] text-center text-xs font-semibold">
                                                                Avg R1
                                                            </TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {projects.length > 0 ? (
                                                            projects.map(
                                                                (
                                                                    project,
                                                                    idx,
                                                                ) => (
                                                                    <TableRow
                                                                        key={
                                                                            project.id
                                                                        }
                                                                        className="border-b border-border/20 text-xs transition-colors hover:bg-muted/5"
                                                                    >
                                                                        <TableCell className="py-2.5 pl-4 font-mono font-bold text-primary">
                                                                            {project.pcode ||
                                                                                '-'}
                                                                        </TableCell>
                                                                        <TableCell
                                                                            className="max-w-[180px] truncate font-medium"
                                                                            title={
                                                                                project.title
                                                                            }
                                                                        >
                                                                            <div className="flex items-center gap-1.5">
                                                                                <span className="font-bold text-muted-foreground">
                                                                                    #
                                                                                    {idx +
                                                                                        1}
                                                                                </span>
                                                                                {
                                                                                    project.title
                                                                                }
                                                                            </div>
                                                                        </TableCell>
                                                                        <TableCell className="text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                                                            {parseFloat(
                                                                                project.avg_score,
                                                                            ).toFixed(
                                                                                2,
                                                                            )}
                                                                            %
                                                                        </TableCell>
                                                                    </TableRow>
                                                                ),
                                                            )
                                                        ) : (
                                                            <TableRow>
                                                                <TableCell
                                                                    colSpan={3}
                                                                    className="h-20 text-center text-xs text-muted-foreground italic"
                                                                >
                                                                    No projects
                                                                    evaluated in
                                                                    Round 1 for
                                                                    this
                                                                    category.
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                        {categoryWildcards.map(
                                                            (wildcard) => (
                                                                <TableRow
                                                                    key={`wildcard-${wildcard.project_id}`}
                                                                    className="border-b border-border/20 bg-amber-500/5 text-xs"
                                                                >
                                                                    <TableCell className="py-2.5 pl-4 font-mono font-bold text-primary">
                                                                        {wildcard.pcode ||
                                                                            '-'}
                                                                    </TableCell>
                                                                    <TableCell className="max-w-[180px] font-medium">
                                                                        <div className="flex items-center gap-1.5">
                                                                            <Badge
                                                                                variant="outline"
                                                                                className="shrink-0 border-amber-500/50 px-1.5 py-0 text-[10px] text-amber-700 dark:text-amber-400"
                                                                                title={`Wildcard (Best Presenter), added by ${wildcard.added_by ?? 'an admin'}`}
                                                                            >
                                                                                Wildcard
                                                                            </Badge>
                                                                            <span
                                                                                className="truncate"
                                                                                title={
                                                                                    wildcard.title ??
                                                                                    ''
                                                                                }
                                                                            >
                                                                                {
                                                                                    wildcard.title
                                                                                }
                                                                            </span>
                                                                        </div>
                                                                        <div
                                                                            className="mt-0.5 truncate text-[10px] text-muted-foreground"
                                                                            title={
                                                                                wildcard.reason
                                                                            }
                                                                        >
                                                                            {
                                                                                wildcard.reason
                                                                            }
                                                                        </div>
                                                                    </TableCell>
                                                                    <TableCell className="text-center">
                                                                        <div className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                                                            {wildcard.avg_r1 !==
                                                                            null
                                                                                ? `${wildcard.avg_r1.toFixed(2)}%`
                                                                                : '-'}
                                                                        </div>
                                                                        {!activeSession.r2_locked && (
                                                                            <button
                                                                                type="button"
                                                                                className="text-[10px] text-destructive hover:underline"
                                                                                onClick={() => {
                                                                                    if (
                                                                                        window.confirm(
                                                                                            `Take ${wildcard.pcode} out of Round 2?`,
                                                                                        )
                                                                                    ) {
                                                                                        router.post(
                                                                                            `/dashboard/round2/wildcards/${wildcard.project_id}/remove`,
                                                                                            {},
                                                                                            {
                                                                                                preserveScroll: true,
                                                                                            },
                                                                                        );
                                                                                    }
                                                                                }}
                                                                            >
                                                                                Remove
                                                                            </button>
                                                                        )}
                                                                    </TableCell>
                                                                </TableRow>
                                                            ),
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </CardContent>
                                        </Card>
                                    );
                                },
                            )}
                        </div>

                        <WildcardsPanel
                            categories={categories}
                            wildcards={wildcards}
                            candidates={wildcardCandidates}
                            limit={wildcardLimit}
                            scoringStartedCategoryIds={
                                scoringStartedCategoryIds
                            }
                            locked={activeSession.r2_locked}
                        />

                        {/* Round 2 Scores Board Card */}
                        <Card className="overflow-hidden border border-border/50 bg-card/40 shadow-md backdrop-blur-sm">
                            <CardHeader className="border-b border-border/40 p-4">
                                <CardTitle className="flex items-center gap-2 text-lg font-bold">
                                    <ClipboardList className="h-5 w-5 text-primary" />
                                    Round 2 Results & Evaluations
                                </CardTitle>
                                <CardDescription>
                                    Projects scored by judges in Round 2.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-0">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="border-b border-border/40 bg-muted/20 hover:bg-transparent">
                                            <TableHead className="w-[100px] py-3 pl-4 font-semibold">
                                                Project Code
                                            </TableHead>
                                            <TableHead className="font-semibold">
                                                Project Title
                                            </TableHead>
                                            <TableHead className="font-semibold">
                                                Category
                                            </TableHead>
                                            <TableHead className="w-[120px] text-center font-semibold">
                                                Round 2 Score
                                            </TableHead>
                                            <TableHead className="font-semibold">
                                                Judge's Comments
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {round2Scores.length > 0 ? (
                                            round2Scores.map((score) => (
                                                <TableRow
                                                    key={score.id}
                                                    className="border-b border-border/30 transition-colors hover:bg-muted/10"
                                                >
                                                    <TableCell className="py-3 pl-4 font-mono font-bold text-primary">
                                                        {score.pcode || '-'}
                                                    </TableCell>
                                                    <TableCell
                                                        className="max-w-[200px] truncate text-xs font-medium"
                                                        title={score.title}
                                                    >
                                                        {score.title}
                                                    </TableCell>
                                                    <TableCell className="text-xs">
                                                        {score.category?.name ??
                                                            'N/A'}
                                                    </TableCell>
                                                    <TableCell className="text-center font-mono text-base font-bold text-primary">
                                                        {score.round2_total}%
                                                    </TableCell>
                                                    <TableCell
                                                        className="max-w-[250px] truncate text-xs text-muted-foreground italic"
                                                        title={
                                                            score.comments || ''
                                                        }
                                                    >
                                                        {score.comments ? (
                                                            <span className="flex items-center gap-1">
                                                                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                                                                {score.comments}
                                                            </span>
                                                        ) : (
                                                            '-'
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={5}
                                                    className="h-24 text-center text-xs text-muted-foreground"
                                                >
                                                    No evaluation scores
                                                    submitted for Round 2 yet.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </>
    );
}

Round2Index.layout = {
    breadcrumbs: [
        {
            title: 'Admin Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Round 2 Shortlist',
            href: '/dashboard/round2',
        },
    ],
};
