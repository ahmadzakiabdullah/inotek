import { Head, Link, useForm } from '@inertiajs/react';
import {
    BellRing,
    Send,
    Sparkles,
    CheckCircle2,
    AlertTriangle,
    Info,
    XCircle,
} from 'lucide-react';
import React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

const typeIcons: Record<string, React.ReactNode> = {
    info: <Info className="h-5 w-5 text-blue-500" />,
    success: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
    warning: <AlertTriangle className="h-5 w-5 text-amber-500" />,
    error: <XCircle className="h-5 w-5 text-rose-500" />,
};

const typeBgClasses: Record<string, string> = {
    info: 'bg-blue-500/10 border-blue-500/20 text-blue-900 dark:text-blue-100',
    success:
        'bg-emerald-500/10 border-emerald-500/20 text-emerald-900 dark:text-emerald-100',
    warning:
        'bg-amber-500/10 border-amber-500/20 text-amber-900 dark:text-amber-100',
    error: 'bg-rose-500/10 border-rose-500/20 text-rose-900 dark:text-rose-100',
};

export default function Index({
    emailEnabled = false,
}: {
    emailEnabled?: boolean;
}) {
    const { data, setData, post, processing, reset, errors } = useForm({
        title: '',
        message: '',
        target_role: 'all',
        type: 'info',
        send_email: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/dashboard/announcements', {
            // The server sends the success message as a toast.
            onSuccess: () => {
                reset('title', 'message');
            },
            onError: () => {
                toast.error('Failed to broadcast announcement.');
            },
        });
    };

    return (
        <>
            <Head title="Broadcast Announcement" />

            <div className="mx-auto max-w-4xl space-y-6">
                <div className="flex flex-col gap-1.5">
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight lg:text-3xl">
                        <BellRing className="h-8 w-8 text-primary" />
                        Broadcast Announcement
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Compose and dispatch real-time alerts or notifications
                        to targeted user roles instantly.
                    </p>
                </div>

                <div className="grid gap-6 md:grid-cols-5">
                    {/* Form Composer (3 cols) */}
                    <div className="md:col-span-3">
                        <Card className="border border-border/50 bg-card/60 shadow-md backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="text-lg font-semibold">
                                    Composer
                                </CardTitle>
                                <CardDescription>
                                    Draft your broadcast announcement here.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={handleSubmit}
                                    className="space-y-4"
                                >
                                    <div className="space-y-1.5">
                                        <label className="text-sm font-semibold text-foreground">
                                            Announcement Title
                                        </label>
                                        <Input
                                            value={data.title}
                                            onChange={(e) =>
                                                setData('title', e.target.value)
                                            }
                                            placeholder="e.g. Round 1 Score Validation Deadline"
                                            maxLength={150}
                                            required
                                            className={
                                                errors.title
                                                    ? 'border-destructive'
                                                    : ''
                                            }
                                        />
                                        {errors.title && (
                                            <p className="text-xs text-destructive">
                                                {errors.title}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-sm font-semibold text-foreground">
                                            Message
                                        </label>
                                        <Textarea
                                            value={data.message}
                                            onChange={(e) =>
                                                setData(
                                                    'message',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Write your announcement details here..."
                                            maxLength={500}
                                            required
                                            rows={5}
                                            className={
                                                errors.message
                                                    ? 'border-destructive'
                                                    : ''
                                            }
                                        />
                                        {errors.message && (
                                            <p className="text-xs text-destructive">
                                                {errors.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <div className="space-y-1.5">
                                            <label className="text-sm font-semibold text-foreground">
                                                Target Role
                                            </label>
                                            <Select
                                                value={data.target_role}
                                                onValueChange={(val) =>
                                                    setData('target_role', val)
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select Target" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">
                                                        All Users
                                                    </SelectItem>
                                                    <SelectItem value="admin">
                                                        Administrators
                                                    </SelectItem>
                                                    <SelectItem value="lecturer">
                                                        Lecturers / Supervisors
                                                    </SelectItem>
                                                    <SelectItem value="judge">
                                                        Judges
                                                    </SelectItem>
                                                    <SelectItem value="user">
                                                        Students / Participants
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                            <label className="text-sm font-semibold text-foreground">
                                                Severity Level
                                            </label>
                                            <Select
                                                value={data.type}
                                                onValueChange={(val) =>
                                                    setData('type', val)
                                                }
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select Severity" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="info">
                                                        Info (Blue)
                                                    </SelectItem>
                                                    <SelectItem value="success">
                                                        Success (Green)
                                                    </SelectItem>
                                                    <SelectItem value="warning">
                                                        Warning (Yellow)
                                                    </SelectItem>
                                                    <SelectItem value="error">
                                                        Critical Error (Red)
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3 rounded-md border border-border/60 p-3">
                                        <Checkbox
                                            id="send_email"
                                            checked={data.send_email}
                                            disabled={!emailEnabled}
                                            onCheckedChange={(checked) =>
                                                setData(
                                                    'send_email',
                                                    checked === true,
                                                )
                                            }
                                            className="mt-0.5"
                                        />
                                        <div className="space-y-0.5">
                                            <label
                                                htmlFor="send_email"
                                                className="text-sm font-semibold text-foreground"
                                            >
                                                Also send by email
                                            </label>
                                            <p className="text-xs text-muted-foreground">
                                                {emailEnabled ? (
                                                    'Every recipient also receives this announcement by email.'
                                                ) : (
                                                    <>
                                                        Email is turned off.
                                                        Turn it on under{' '}
                                                        <Link
                                                            href="/dashboard/email"
                                                            className="underline"
                                                        >
                                                            Email &amp;
                                                            Notifications
                                                        </Link>
                                                        .
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="mt-2 flex w-full items-center justify-center gap-2 shadow-lg transition-all duration-200 hover:shadow-primary/20"
                                    >
                                        <Send className="h-4 w-4" />
                                        {processing
                                            ? 'Broadcasting...'
                                            : 'Broadcast to Users'}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Preview Panel (2 cols) */}
                    <div className="md:col-span-2">
                        <Card className="flex h-full flex-col border border-border/50 bg-card/40 backdrop-blur-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                                    <Sparkles className="h-5 w-5 text-primary" />
                                    Live Preview
                                </CardTitle>
                                <CardDescription>
                                    How recipients will see the pop-up alert
                                    card.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-1 flex-col justify-center p-6">
                                <div
                                    className={`space-y-3 rounded-lg border p-5 shadow-sm transition-all duration-300 ${typeBgClasses[data.type] || ''}`}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="mt-0.5 animate-bounce">
                                            {typeIcons[data.type] || (
                                                <Info className="h-5 w-5" />
                                            )}
                                        </div>
                                        <div className="space-y-1">
                                            <h4 className="text-sm leading-tight font-bold">
                                                {data.title ||
                                                    'Notification Title'}
                                            </h4>
                                            <p className="text-xs leading-relaxed font-normal whitespace-pre-wrap opacity-90">
                                                {data.message ||
                                                    'Notification description text will appear here as you type in the composer.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Broadcast Announcement',
            href: '/dashboard/announcements',
        },
    ],
};
