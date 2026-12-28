import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle,
    AlertTriangle,
    ShieldCheck,
    User,
    Users,
    Folder,
    Calendar,
    Award,
} from 'lucide-react';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

interface TeamMember {
    name: string;
}

interface Project {
    id: number;
    title: string;
    pcode: string | null;
    status: number;
    award_level: string | null;
    certificate_hash: string;
    user: {
        name: string;
    };
    category: {
        name: string;
        code: string;
    };
    session: {
        name: string;
    };
    team_members?: TeamMember[];
}

interface Props {
    project: Project | null;
    verified: boolean;
    hash: string;
}

export default function CertificateVerify({ project, verified, hash }: Props) {
    return (
        <>
            <Head title="Certificate Verification" />

            <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-background to-muted/30 p-6">
                <div className="w-full max-w-md">
                    {/* Brand header */}
                    <div className="mb-6 text-center">
                        <h2 className="flex items-center justify-center gap-2 text-xl font-bold tracking-tight text-foreground">
                            <ShieldCheck className="h-6 w-6 text-primary" />
                            INOTEK Innovation Registry
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                            Official Digital Certificate Verification System
                        </p>
                    </div>

                    {verified && project ? (
                        /* SUCCESS CARD */
                        <Card className="overflow-hidden border-emerald-500/20 bg-emerald-500/[0.02] shadow-xl shadow-emerald-500/[0.02]">
                            <div className="h-2 bg-emerald-500" />
                            <CardHeader className="pb-2 text-center">
                                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                                    <CheckCircle className="h-8 w-8" />
                                </div>
                                <CardTitle className="text-xl font-bold text-foreground">
                                    Certificate Verified
                                </CardTitle>
                                <CardDescription className="text-xs font-medium text-emerald-500/80">
                                    This document is authentic and officially
                                    registered
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-2">
                                {/* Details list */}
                                <div className="space-y-3.5 rounded-lg border border-border/40 bg-background/50 p-4 text-sm">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                            <User className="h-3.5 w-3.5" />{' '}
                                            Presenter
                                        </div>
                                        <div className="pl-5 font-semibold text-foreground">
                                            {project.user.name}
                                        </div>
                                    </div>

                                    {project.team_members &&
                                        project.team_members.length > 0 && (
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                    <Users className="h-3.5 w-3.5" />{' '}
                                                    Team Members
                                                </div>
                                                <div className="pl-5 text-xs leading-relaxed text-foreground/90">
                                                    {project.team_members
                                                        .map((m) => m.name)
                                                        .join(', ')}
                                                </div>
                                            </div>
                                        )}

                                    <div className="space-y-1">
                                        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                            <Folder className="h-3.5 w-3.5" />{' '}
                                            Project
                                        </div>
                                        <div className="pl-5 leading-relaxed font-medium text-foreground italic">
                                            "{project.title}"
                                            {project.pcode && (
                                                <Badge
                                                    variant="outline"
                                                    className="ml-2 border-primary/20 bg-primary/5 py-0 font-mono text-[10px] text-primary"
                                                >
                                                    {project.pcode}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                <Calendar className="h-3.5 w-3.5" />{' '}
                                                Session
                                            </div>
                                            <div className="pl-5 text-xs font-medium text-foreground">
                                                {project.session.name}
                                            </div>
                                        </div>
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                                <Award className="h-3.5 w-3.5" />{' '}
                                                Award Status
                                            </div>
                                            <div className="pl-5 text-xs font-semibold">
                                                {project.award_level ? (
                                                    <span className="font-bold tracking-wider text-amber-500 uppercase">
                                                        {project.award_level}{' '}
                                                        Award
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground italic">
                                                        Participant
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded border border-border/20 bg-muted/30 p-2.5 font-mono text-[10px] break-all text-muted-foreground">
                                    <span className="mb-0.5 block text-[9px] font-semibold text-muted-foreground/60 uppercase">
                                        Signature Hash
                                    </span>
                                    {hash}
                                </div>
                            </CardContent>
                            <CardFooter className="justify-center border-t border-border/20 bg-muted/10 pt-4">
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="h-8"
                                >
                                    <Link href="/">Return to Home</Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    ) : (
                        /* ERROR CARD */
                        <Card className="overflow-hidden border-red-500/20 bg-red-500/[0.02] shadow-xl shadow-red-500/[0.02]">
                            <div className="h-2 bg-red-500" />
                            <CardHeader className="pb-2 text-center">
                                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                                    <AlertTriangle className="h-8 w-8" />
                                </div>
                                <CardTitle className="text-xl font-bold text-foreground">
                                    Verification Failed
                                </CardTitle>
                                <CardDescription className="text-xs font-medium text-red-500/80">
                                    This certificate identifier could not be
                                    validated
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-2 text-center">
                                <p className="px-2 text-sm leading-relaxed text-muted-foreground">
                                    The signature hash provided does not match
                                    any registered, approved project
                                    certificates in our database. It may be
                                    mistyped, modified, or has been revoked.
                                </p>
                                <div className="rounded border border-border/20 bg-muted/40 p-2.5 text-left font-mono text-[10px] break-all text-muted-foreground">
                                    <span className="mb-0.5 block text-[9px] font-semibold text-muted-foreground/60 uppercase">
                                        Attempted Hash
                                    </span>
                                    {hash}
                                </div>
                            </CardContent>
                            <CardFooter className="justify-center border-t border-border/20 bg-muted/10 pt-4">
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="h-8"
                                >
                                    <Link href="/">Return to Home</Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
}
