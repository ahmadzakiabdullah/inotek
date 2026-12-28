import { Head, useForm } from '@inertiajs/react';
import {
    Settings,
    Sparkles,
    Paintbrush,
    Globe,
    LayoutGrid,
    Check,
    Wand2,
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
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

interface SettingsProps {
    currentSettings: {
        system_name: string;
        global_font: string;
        primary_color: string;
        date_format: string;
        timezone: string;
        auto_assign_enabled: boolean;
        auto_assign_judges_per_project: number;
        round2_wildcard_limit: number;
    };
    maxJudgesPerProject: number;
    maxRound2Wildcards: number;
}

const fontList = [
    { value: 'Inter', label: 'Inter (Clean & Modern)' },
    { value: 'Roboto', label: 'Roboto (Neutral Sans)' },
    { value: 'Poppins', label: 'Poppins (Geometric & Friendly)' },
    { value: 'Outfit', label: 'Outfit (Sleek & Professional)' },
    { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Modern Tech)' },
    { value: 'Instrument Sans', label: 'Instrument Sans (Premium Brand)' },
    { value: 'Lora', label: 'Lora (Elegant Serif)' },
    {
        value: 'Playfair Display',
        label: 'Playfair Display (High Contrast Serif)',
    },
];

const colorPresets = [
    { name: 'Default Indigo', hex: '#4f46e5' },
    { name: 'Emerald', hex: '#10b981' },
    { name: 'Royal Blue', hex: '#2563eb' },
    { name: 'Violet', hex: '#7c3aed' },
    { name: 'Amber', hex: '#d97706' },
    { name: 'Rose', hex: '#e11d48' },
    { name: 'Cyan', hex: '#0891b2' },
    { name: 'Orange', hex: '#ea580c' },
];

const dateFormats = [
    { value: 'd/m/Y', label: 'DD/MM/YYYY (e.g. 18/06/2026)' },
    { value: 'Y-m-d', label: 'YYYY-MM-DD (e.g. 2026-06-18)' },
    { value: 'd M Y', label: 'DD Month YYYY (e.g. 18 Jun 2026)' },
    { value: 'm/d/Y', label: 'MM/DD/YYYY (e.g. 06/18/2026)' },
];

const timezones = [
    { value: 'Asia/Kuala_Lumpur', label: 'Malaysia Time (Asia/Kuala_Lumpur)' },
    { value: 'Asia/Singapore', label: 'Singapore Time (Asia/Singapore)' },
    { value: 'Asia/Jakarta', label: 'Indonesia Western Time (Asia/Jakarta)' },
    { value: 'Asia/Tokyo', label: 'Japan Standard Time (Asia/Tokyo)' },
    { value: 'Asia/London', label: 'GMT/BST (Europe/London)' },
    { value: 'UTC', label: 'Coordinated Universal Time (UTC)' },
    { value: 'America/New_York', label: 'Eastern Time (America/New_York)' },
];

export default function Index({
    currentSettings,
    maxJudgesPerProject,
    maxRound2Wildcards,
}: SettingsProps) {
    const { data, setData, post, processing, errors } = useForm({
        system_name: currentSettings.system_name,
        global_font: currentSettings.global_font,
        primary_color: currentSettings.primary_color,
        date_format: currentSettings.date_format,
        timezone: currentSettings.timezone,
        auto_assign_enabled: currentSettings.auto_assign_enabled,
        auto_assign_judges_per_project:
            currentSettings.auto_assign_judges_per_project,
        round2_wildcard_limit: currentSettings.round2_wildcard_limit,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // The server sends the success message as a toast.
        post('/dashboard/admin-settings', {
            onError: () => {
                toast.error('Failed to update system settings.');
            },
        });
    };

    return (
        <>
            <Head title="System Configuration" />

            <div className="mx-auto max-w-4xl space-y-6">
                <div className="flex flex-col gap-1.5">
                    <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight lg:text-3xl">
                        <Settings className="h-8 w-8 text-primary" />
                        System Settings
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Customize branding, primary interface theme color,
                        global typography, and regional configurations.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="grid gap-6 md:grid-cols-5"
                >
                    {/* Settings Forms (3 cols) */}
                    <div className="space-y-6 md:col-span-3">
                        {/* Section 1: Core Branding */}
                        <Card className="border border-border/50 bg-card/60 shadow-md backdrop-blur-sm">
                            <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-3">
                                <LayoutGrid className="h-5 w-5 text-primary" />
                                <div>
                                    <CardTitle className="text-base font-semibold">
                                        Branding & Logo
                                    </CardTitle>
                                    <CardDescription>
                                        Configure basic identity elements of the
                                        portal.
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-foreground">
                                        System name
                                    </label>
                                    <Input
                                        value={data.system_name}
                                        onChange={(e) =>
                                            setData(
                                                'system_name',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g. INOTEK"
                                        maxLength={100}
                                        required
                                        className={
                                            errors.system_name
                                                ? 'border-destructive'
                                                : ''
                                        }
                                    />
                                    {errors.system_name && (
                                        <p className="text-xs text-destructive">
                                            {errors.system_name}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Section 2: Aesthetics (Font & Color) */}
                        <Card className="border border-border/50 bg-card/60 shadow-md backdrop-blur-sm">
                            <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-3">
                                <Paintbrush className="h-5 w-5 text-primary" />
                                <div>
                                    <CardTitle className="text-base font-semibold">
                                        Theme & Typography
                                    </CardTitle>
                                    <CardDescription>
                                        Customize colors and fonts across the
                                        platform.
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-5">
                                {/* Font Selection */}
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-foreground">
                                        Global Font Family
                                    </label>
                                    <Select
                                        value={data.global_font}
                                        onValueChange={(val) =>
                                            setData('global_font', val)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Font" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {fontList.map((font) => (
                                                <SelectItem
                                                    key={font.value}
                                                    value={font.value}
                                                >
                                                    {font.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.global_font && (
                                        <p className="text-xs text-destructive">
                                            {errors.global_font}
                                        </p>
                                    )}
                                </div>

                                {/* Color Selection */}
                                <div className="space-y-3">
                                    <label className="text-sm font-semibold text-foreground">
                                        Primary Brand Color
                                    </label>

                                    {/* Color presets list */}
                                    <div className="grid grid-cols-4 gap-2">
                                        {colorPresets.map((preset) => (
                                            <button
                                                key={preset.hex}
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        'primary_color',
                                                        preset.hex,
                                                    )
                                                }
                                                className={`relative flex cursor-pointer items-center justify-between rounded-md border p-2 text-[11px] font-medium transition-all duration-200 ${
                                                    data.primary_color.toLowerCase() ===
                                                    preset.hex.toLowerCase()
                                                        ? 'border-foreground bg-muted/40 shadow-sm'
                                                        : 'border-border/60 hover:bg-muted/10'
                                                }`}
                                            >
                                                <span className="flex items-center gap-1.5">
                                                    <span
                                                        className="h-3 w-3 shrink-0 rounded-full border border-black/10"
                                                        style={{
                                                            backgroundColor:
                                                                preset.hex,
                                                        }}
                                                    />
                                                    {preset.name}
                                                </span>
                                                {data.primary_color.toLowerCase() ===
                                                    preset.hex.toLowerCase() && (
                                                    <Check className="ml-1 h-3 w-3 shrink-0 text-foreground" />
                                                )}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Hex input & picker */}
                                    <div className="mt-2 flex items-center gap-2">
                                        <div className="relative flex-1">
                                            <Input
                                                value={data.primary_color}
                                                onChange={(e) =>
                                                    setData(
                                                        'primary_color',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="#HEXCODE"
                                                maxLength={7}
                                                required
                                                className={`pl-9 ${errors.primary_color ? 'border-destructive' : ''}`}
                                            />
                                            <span
                                                className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 rounded-full border border-black/10"
                                                style={{
                                                    backgroundColor:
                                                        data.primary_color ||
                                                        '#4f46e5',
                                                }}
                                            />
                                        </div>
                                        <input
                                            type="color"
                                            value={
                                                data.primary_color.match(
                                                    /^#[0-9a-fA-F]{6}$/,
                                                )
                                                    ? data.primary_color
                                                    : '#4f46e5'
                                            }
                                            onChange={(e) =>
                                                setData(
                                                    'primary_color',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-10 w-10 cursor-pointer rounded-md border border-border bg-transparent p-0"
                                        />
                                    </div>
                                    {errors.primary_color && (
                                        <p className="text-xs text-destructive">
                                            {errors.primary_color}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Section 3: Localization */}
                        <Card className="border border-border/50 bg-card/60 shadow-md backdrop-blur-sm">
                            <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-3">
                                <Globe className="h-5 w-5 text-primary" />
                                <div>
                                    <CardTitle className="text-base font-semibold">
                                        Regional & Localisation
                                    </CardTitle>
                                    <CardDescription>
                                        Adjust dates, timezones, and regional
                                        formats.
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-foreground">
                                        Date Format
                                    </label>
                                    <Select
                                        value={data.date_format}
                                        onValueChange={(val) =>
                                            setData('date_format', val)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Date Format" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {dateFormats.map((df) => (
                                                <SelectItem
                                                    key={df.value}
                                                    value={df.value}
                                                >
                                                    {df.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.date_format && (
                                        <p className="text-xs text-destructive">
                                            {errors.date_format}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-sm font-semibold text-foreground">
                                        Default Timezone
                                    </label>
                                    <Select
                                        value={data.timezone}
                                        onValueChange={(val) =>
                                            setData('timezone', val)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Timezone" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {timezones.map((tz) => (
                                                <SelectItem
                                                    key={tz.value}
                                                    value={tz.value}
                                                >
                                                    {tz.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.timezone && (
                                        <p className="text-xs text-destructive">
                                            {errors.timezone}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Section 4: Optional judging features */}
                        <Card className="border border-border/50 bg-card/60 shadow-md backdrop-blur-sm">
                            <CardHeader className="flex flex-row items-center gap-3 space-y-0 pb-3">
                                <Wand2 className="h-5 w-5 text-primary" />
                                <div>
                                    <CardTitle className="text-base font-semibold">
                                        Judging Features
                                    </CardTitle>
                                    <CardDescription>
                                        Turn optional judging tools on or off as
                                        needed.
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="space-y-1">
                                        <label
                                            htmlFor="auto_assign_enabled"
                                            className="text-sm font-semibold text-foreground"
                                        >
                                            Automatic judge assignment
                                        </label>
                                        <p className="text-xs text-muted-foreground">
                                            Shows an &ldquo;Auto-assign&rdquo;
                                            tool on the Judge Assignments page.
                                            It gives every project the set
                                            number of judges, spreads the
                                            workload evenly, and skips judges
                                            with a conflict of interest.
                                        </p>
                                    </div>
                                    <Switch
                                        id="auto_assign_enabled"
                                        checked={data.auto_assign_enabled}
                                        onCheckedChange={(checked) =>
                                            setData(
                                                'auto_assign_enabled',
                                                checked,
                                            )
                                        }
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="auto_assign_judges_per_project"
                                        className="text-sm font-semibold text-foreground"
                                    >
                                        Default judges per project
                                    </label>
                                    <Input
                                        id="auto_assign_judges_per_project"
                                        type="number"
                                        min={1}
                                        max={maxJudgesPerProject}
                                        value={
                                            data.auto_assign_judges_per_project
                                        }
                                        onChange={(e) =>
                                            setData(
                                                'auto_assign_judges_per_project',
                                                Number(e.target.value),
                                            )
                                        }
                                        disabled={!data.auto_assign_enabled}
                                        className={`w-28 ${errors.auto_assign_judges_per_project ? 'border-destructive' : ''}`}
                                    />
                                    {errors.auto_assign_judges_per_project && (
                                        <p className="text-xs text-destructive">
                                            {
                                                errors.auto_assign_judges_per_project
                                            }
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5 border-t border-border/50 pt-4">
                                    <label
                                        htmlFor="round2_wildcard_limit"
                                        className="text-sm font-semibold text-foreground"
                                    >
                                        Round 2 wildcards per category
                                    </label>
                                    <p className="text-xs text-muted-foreground">
                                        How many Best Presenter nominees an
                                        admin may add to Round 2 in each
                                        category, on top of the automatic
                                        shortlist. Set to 0 to turn wildcards
                                        off.
                                    </p>
                                    <Input
                                        id="round2_wildcard_limit"
                                        type="number"
                                        min={0}
                                        max={maxRound2Wildcards}
                                        value={data.round2_wildcard_limit}
                                        onChange={(e) =>
                                            setData(
                                                'round2_wildcard_limit',
                                                Number(e.target.value),
                                            )
                                        }
                                        className={`w-28 ${errors.round2_wildcard_limit ? 'border-destructive' : ''}`}
                                    />
                                    {errors.round2_wildcard_limit && (
                                        <p className="text-xs text-destructive">
                                            {errors.round2_wildcard_limit}
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Save Button */}
                        <Button
                            type="submit"
                            disabled={processing}
                            className="flex w-full items-center justify-center gap-2 shadow-lg transition-all duration-200 hover:shadow-primary/20"
                        >
                            {processing
                                ? 'Saving Configurations...'
                                : 'Save Settings'}
                        </Button>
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
                                    How the UI adjustments look in real-time.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-1 flex-col justify-center space-y-6 p-6">
                                {/* Sample System Card */}
                                <div
                                    className="space-y-4 rounded-lg border border-border/50 bg-card/60 p-5 shadow-sm"
                                    style={{
                                        fontFamily: `'${data.global_font}', sans-serif`,
                                    }}
                                >
                                    <div className="flex items-center justify-between border-b border-border/30 pb-2">
                                        <span className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                            {data.system_name || 'System Name'}
                                        </span>
                                        <span className="rounded bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                                            Preview Mode
                                        </span>
                                    </div>

                                    <div className="space-y-1">
                                        <h4 className="text-sm font-bold text-foreground">
                                            Branding Styles Example
                                        </h4>
                                        <p className="text-xs leading-relaxed text-muted-foreground">
                                            This typography dynamically
                                            showcases the selected Google Font:{' '}
                                            <strong>{data.global_font}</strong>.
                                        </p>
                                    </div>

                                    {/* Primary Button Example */}
                                    <button
                                        type="button"
                                        className="w-full rounded-md px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all duration-200"
                                        style={{
                                            backgroundColor:
                                                data.primary_color || '#4f46e5',
                                        }}
                                    >
                                        Primary Theme Button
                                    </button>

                                    {/* Outline Button Example */}
                                    <button
                                        type="button"
                                        className="w-full rounded-md border bg-transparent px-4 py-2 text-xs font-semibold transition-all duration-200 hover:bg-muted/10"
                                        style={{
                                            borderColor:
                                                data.primary_color || '#4f46e5',
                                            color:
                                                data.primary_color || '#4f46e5',
                                        }}
                                    >
                                        Secondary Theme Button
                                    </button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </form>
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
            title: 'System Settings',
            href: '/dashboard/admin-settings',
        },
    ],
};
