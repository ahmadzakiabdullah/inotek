import { Head, useForm, router, usePage } from '@inertiajs/react';
import {
    CheckCheck,
    XOctagon,
    Edit3,
    Search,
    ChevronDown,
    ChevronUp,
    FileText,
    Video,
    User,
    Mail,
    Phone,
    Layers,
    FileCheck,
    ExternalLink,
    Eye,
    AlertCircle,
    Plus,
    Trash2,
    UserPlus,
    RotateCcw,
} from 'lucide-react';
import React, { useState, useMemo, useEffect } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';

interface TeamMember {
    name: string;
    email: string | null;
    phone: string | null;
}

interface CompetitionSession {
    id: number;
    name: string;
    is_active: boolean;
}

interface Category {
    id: number;
    code: string;
    name: string;
    allow_team?: boolean;
}

interface Project {
    id: number;
    category_id: number;
    session_id: number;
    pcode: string | null;
    title: string;
    abstract: string;
    poster_url: string | null;
    video_url: string | null;
    institution_type: string;
    status: number;
    status_label: string;
    supervisor_name: string;
    supervisor_email: string;
    supervisor_phone: string | null;
    admin_comments: string | null;
    team_members?: TeamMember[];
    user?: {
        name: string;
        email: string;
    };
    category?: Category;
    session?: CompetitionSession;
}

interface Student {
    id: number;
    name: string;
    email: string;
}

interface Props {
    projects: Project[];
    sessions: CompetitionSession[];
    categories: Category[];
    students: Student[];
}

export default function ApprovalsIndex({
    projects,
    sessions,
    categories,
    students,
}: Props) {
    const { auth } = usePage().props as any;
    const userRole = auth?.user?.role;

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSessionFilter, setSelectedSessionFilter] = useState(() => {
        const initialSession =
            sessions.find((session) => session.is_active) ?? sessions[0];

        return initialSession ? initialSession.id.toString() : '';
    });
    const [selectedStatusFilter, setSelectedStatusFilter] = useState('all');
    const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('all');

    const [selectedProjectIds, setSelectedProjectIds] = useState<number[]>([]);
    const [expandedRowId, setExpandedRowId] = useState<number | null>(null);
    const [viewProject, setViewProject] = useState<Project | null>(null);
    const [editingProject, setEditingProject] = useState<Project | null>(null);

    const [rejectProject, setRejectProject] = useState<Project | null>(null);
    // The comments dialog either rejects a submitted project or reopens a cancelled one.
    const [rejectMode, setRejectMode] = useState<'reject' | 'reopen'>('reject');
    const [editCodeProject, setEditCodeProject] = useState<Project | null>(
        null,
    );

    // Form for reject
    const rejectForm = useForm({
        admin_comments: '',
    });

    // Form for edit code
    const editCodeForm = useForm({
        pcode: '',
    });

    const editProjectForm = useForm({
        title: '',
        abstract: '',
        institution_type: 'utem',
        supervisor_name: '',
        supervisor_email: '',
        supervisor_phone: '',
        video_url: '',
        poster_url: '',
        team_members: [] as TeamMember[],
    });

    const [isRegisterOpen, setIsRegisterOpen] = useState(false);
    const [studentSearch, setStudentSearch] = useState('');
    const [isStudentDropdownOpen, setIsStudentDropdownOpen] = useState(false);

    // Form for register
    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm({
            user_id: '',
            category_id: '',
            title: '',
            abstract: '',
            institution_type: 'utem',
            supervisor_name: '',
            supervisor_email: '',
            supervisor_phone: '',
            video_url: '',
            poster_url: '',
            team_members: [] as TeamMember[],
        });

    const activeSession = useMemo(() => {
        return sessions.find((s) => s.is_active);
    }, [sessions]);

    const activeCategories = useMemo(() => {
        if (!activeSession) {
            return [];
        }

        return categories;
    }, [categories, activeSession]);

    const filteredStudents = useMemo(() => {
        const query = studentSearch.toLowerCase();

        if (!query) {
            return students;
        }

        return students.filter(
            (s) =>
                s.name.toLowerCase().includes(query) ||
                s.email.toLowerCase().includes(query),
        );
    }, [students, studentSearch]);

    const selectedStudent = useMemo(() => {
        return students.find((s) => s.id.toString() === data.user_id);
    }, [students, data.user_id]);

    useEffect(() => {
        const handleOutsideClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;

            if (!target.closest('.student-search-container')) {
                setIsStudentDropdownOpen(false);
            }
        };
        document.addEventListener('click', handleOutsideClick);

        return () => document.removeEventListener('click', handleOutsideClick);
    }, []);

    // Only categories that accept teams (such as IDP) may list team members;
    // the server rejects them for every other category.
    const categoryAllowsTeam = (categoryId: string) =>
        !!categories.find((c) => c.id.toString() === categoryId)?.allow_team;
    const createTeamAllowed = categoryAllowsTeam(data.category_id);

    const addTeamMember = () => {
        setData('team_members', [
            ...data.team_members,
            { name: '', email: '', phone: '' },
        ]);
    };

    const removeTeamMember = (index: number) => {
        const updated = [...data.team_members];
        updated.splice(index, 1);
        setData('team_members', updated);
    };

    const updateTeamMember = (
        index: number,
        field: keyof TeamMember,
        value: string,
    ) => {
        const updated = [...data.team_members];
        updated[index] = { ...updated[index], [field]: value };
        setData('team_members', updated);
    };

    const openProjectEdit = (project: Project) => {
        setEditingProject(project);
        editProjectForm.setData({
            title: project.title,
            abstract: project.abstract,
            institution_type: project.institution_type,
            supervisor_name: project.supervisor_name,
            supervisor_email: project.supervisor_email,
            supervisor_phone: project.supervisor_phone ?? '',
            video_url: project.video_url ?? '',
            poster_url: project.poster_url ?? '',
            team_members: project.team_members ?? [],
        });
        editProjectForm.clearErrors();
    };

    const addEditTeamMember = () => {
        editProjectForm.setData('team_members', [
            ...editProjectForm.data.team_members,
            { name: '', email: '', phone: '' },
        ]);
    };

    const updateEditTeamMember = (
        index: number,
        field: keyof TeamMember,
        value: string,
    ) => {
        const updated = [...editProjectForm.data.team_members];
        updated[index] = { ...updated[index], [field]: value };
        editProjectForm.setData('team_members', updated);
    };

    const removeEditTeamMember = (index: number) => {
        const updated = [...editProjectForm.data.team_members];
        updated.splice(index, 1);
        editProjectForm.setData('team_members', updated);
    };

    const handleCloseRegister = () => {
        setIsRegisterOpen(false);
        reset();
        clearErrors();
        setStudentSearch('');
    };

    const handleRegisterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/dashboard/approvals/store', {
            onSuccess: () => {
                handleCloseRegister();
            },
        });
    };

    // Filter projects based on query and filters
    const filteredProjects = useMemo(() => {
        return projects.filter((project) => {
            const matchesSearch =
                project.title
                    .toLowerCase()
                    .includes(searchQuery.toLowerCase()) ||
                (project.pcode &&
                    project.pcode
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase())) ||
                (project.user &&
                    project.user.name
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase()));

            const matchesSession =
                project.session_id.toString() === selectedSessionFilter;

            const matchesStatus =
                selectedStatusFilter === 'all' ||
                project.status.toString() === selectedStatusFilter;

            const matchesCategory =
                selectedCategoryFilter === 'all' ||
                project.category_id.toString() === selectedCategoryFilter;

            return (
                matchesSearch &&
                matchesSession &&
                matchesStatus &&
                matchesCategory
            );
        });
    }, [
        projects,
        searchQuery,
        selectedSessionFilter,
        selectedStatusFilter,
        selectedCategoryFilter,
    ]);

    // Keep summary cards scoped to the selected session as well as the list.
    const stats = useMemo(() => {
        const sessionProjects = projects.filter(
            (project) =>
                project.session_id.toString() === selectedSessionFilter,
        );
        const total = sessionProjects.length;
        const pending = sessionProjects.filter((p) => p.status === 3).length; // Submitted status
        const approved = sessionProjects.filter((p) => p.status === 4).length; // Approved status
        const rejected = sessionProjects.filter((p) => p.status === 2).length; // Edit mode/rejected status

        return { total, pending, approved, rejected };
    }, [projects, selectedSessionFilter]);

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            // Only select pending/submitted projects for bulk actions
            const pendingIds = filteredProjects
                .filter((p) => p.status === 3)
                .map((p) => p.id);
            setSelectedProjectIds(pendingIds);
        } else {
            setSelectedProjectIds([]);
        }
    };

    const handleSelectRow = (checked: boolean, id: number) => {
        if (checked) {
            setSelectedProjectIds([...selectedProjectIds, id]);
        } else {
            setSelectedProjectIds(selectedProjectIds.filter((x) => x !== id));
        }
    };

    const handleBulkApprove = () => {
        if (selectedProjectIds.length === 0) {
            return;
        }

        if (
            confirm(
                `Are you sure you want to approve ${selectedProjectIds.length} selected projects?`,
            )
        ) {
            router.post(
                '/dashboard/approvals/approve',
                {
                    project_ids: selectedProjectIds,
                },
                {
                    onSuccess: () => setSelectedProjectIds([]),
                },
            );
        }
    };

    const handleBulkCancel = () => {
        if (selectedProjectIds.length === 0) {
            return;
        }

        if (
            confirm(
                `Are you sure you want to cancel/reject ${selectedProjectIds.length} selected projects?`,
            )
        ) {
            router.post(
                '/dashboard/approvals/cancel',
                {
                    project_ids: selectedProjectIds,
                },
                {
                    onSuccess: () => setSelectedProjectIds([]),
                },
            );
        }
    };

    const handleOpenReject = (
        project: Project,
        mode: 'reject' | 'reopen' = 'reject',
    ) => {
        setRejectMode(mode);
        setRejectProject(project);
        rejectForm.setData('admin_comments', '');
        rejectForm.clearErrors();
    };

    const handleRejectSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!rejectProject) {
            return;
        }

        rejectForm.post(
            `/dashboard/approvals/${rejectProject.id}/${rejectMode}`,
            {
                onSuccess: () => {
                    setRejectProject(null);
                    rejectForm.reset();
                },
            },
        );
    };

    const handleOpenEditCode = (project: Project) => {
        setEditCodeProject(project);
        editCodeForm.setData('pcode', project.pcode || '');
        editCodeForm.clearErrors();
    };

    const handleEditCodeSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!editCodeProject) {
            return;
        }

        // POST + _method: IIS rejects real PUT requests.
        editCodeForm.transform((data) => ({ ...data, _method: 'put' }));
        editCodeForm.post(`/dashboard/approvals/${editCodeProject.id}/code`, {
            onSuccess: () => {
                setEditCodeProject(null);
                editCodeForm.reset();
            },
        });
    };

    const handleEditProjectSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!editingProject) {
            return;
        }

        editProjectForm.post(
            `/dashboard/approvals/${editingProject.id}/update`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    setEditingProject(null);
                    setViewProject(null);
                },
            },
        );
    };

    const toggleRow = (id: number) => {
        setExpandedRowId(expandedRowId === id ? null : id);
    };

    const getStatusBadgeVariant = (status: number) => {
        switch (status) {
            case 1: // New
                return 'secondary';
            case 2: // Edit (Rejected/Requires changes)
                return 'warning';
            case 3: // Submitted (Pending check)
                return 'info';
            case 4: // Approved
                return 'success';
            case 6: // Cancelled
                return 'destructive';
            default:
                return 'outline';
        }
    };

    return (
        <>
            <Head title="Project Approvals" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight lg:text-3xl">
                            <FileCheck className="h-8 w-8 text-primary" />
                            Project Approvals
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Review student/lecturer submissions, bulk approve or
                            cancel, and manage project codes.
                        </p>
                    </div>
                    {userRole === 'admin' && (
                        <Button
                            onClick={() => setIsRegisterOpen(true)}
                            className="gap-2 bg-primary text-white shadow-md transition-all hover:bg-primary/95 hover:shadow-lg"
                        >
                            <Plus className="h-4 w-4" />
                            Register Project
                        </Button>
                    )}
                </div>

                {/* Stats Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border border-border/50 bg-card/60 backdrop-blur-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                Total Projects
                            </CardTitle>
                            <Layers className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.total}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Registrations in database
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border border-border/50 bg-card/60 backdrop-blur-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                Pending Review
                            </CardTitle>
                            <Badge
                                variant="secondary"
                                className="h-5 animate-pulse border-blue-500/20 bg-blue-500/10 text-blue-500"
                            >
                                Pending
                            </Badge>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-500">
                                {stats.pending}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Awaiting verification
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border border-border/50 bg-card/60 backdrop-blur-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                Approved Projects
                            </CardTitle>
                            <FileCheck className="h-4 w-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-emerald-500">
                                {stats.approved}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Active participants in sessions
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border border-border/50 bg-card/60 backdrop-blur-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                Requires Changes
                            </CardTitle>
                            <AlertCircle className="h-4 w-4 text-amber-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-amber-500">
                                {stats.rejected}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Reverted back to participants
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters Board */}
                <Card className="border border-border/50 bg-card/25 backdrop-blur-sm">
                    <CardContent className="grid w-full gap-2.5 p-3 md:grid-cols-[minmax(220px,1fr)_170px_210px_155px_auto] md:items-center">
                        <div className="relative min-w-0">
                            <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search title, code, owner..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-9 w-full border-border/50 bg-background/50 pl-9"
                            />
                        </div>

                        <div className="w-full min-w-0">
                            <Select
                                value={selectedSessionFilter}
                                onValueChange={(sessionId) => {
                                    setSelectedSessionFilter(sessionId);
                                    setSelectedProjectIds([]);
                                    setSelectedCategoryFilter('all');
                                }}
                            >
                                <SelectTrigger className="h-9 bg-background/50">
                                    <SelectValue placeholder="All Sessions" />
                                </SelectTrigger>
                                <SelectContent>
                                    {sessions.map((s) => (
                                        <SelectItem
                                            key={s.id}
                                            value={s.id.toString()}
                                        >
                                            {s.name}{' '}
                                            {s.is_active ? '(Active)' : ''}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="w-full min-w-0">
                            <Select
                                value={selectedCategoryFilter}
                                onValueChange={setSelectedCategoryFilter}
                            >
                                <SelectTrigger className="h-9 bg-background/50">
                                    <SelectValue placeholder="All Categories" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Categories
                                    </SelectItem>
                                    {categories.map((category) => (
                                        <SelectItem
                                            key={category.id}
                                            value={category.id.toString()}
                                        >
                                            {category.code} - {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="w-full min-w-0">
                            <Select
                                value={selectedStatusFilter}
                                onValueChange={setSelectedStatusFilter}
                            >
                                <SelectTrigger className="h-9 bg-background/50">
                                    <SelectValue placeholder="All Statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All Statuses
                                    </SelectItem>
                                    <SelectItem value="1">
                                        Draft (New)
                                    </SelectItem>
                                    <SelectItem value="2">
                                        Requires Changes
                                    </SelectItem>
                                    <SelectItem value="3">
                                        Submitted (Pending)
                                    </SelectItem>
                                    <SelectItem value="4">Approved</SelectItem>
                                    <SelectItem value="6">Cancelled</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Bulk Action Controls */}
                        <div className="flex w-full min-w-max gap-2 md:w-auto">
                            <Button
                                onClick={handleBulkApprove}
                                disabled={selectedProjectIds.length === 0}
                                className="h-9 shrink-0 gap-1 px-3 text-xs text-white"
                            >
                                <CheckCheck className="h-3.5 w-3.5" />
                                Approve ({selectedProjectIds.length})
                            </Button>
                            <Button
                                onClick={handleBulkCancel}
                                disabled={selectedProjectIds.length === 0}
                                variant="destructive"
                                className="h-9 shrink-0 gap-1 px-3 text-xs"
                            >
                                <XOctagon className="h-3.5 w-3.5" />
                                Cancel ({selectedProjectIds.length})
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Main Table Card */}
                <Card className="overflow-hidden border border-border/50 bg-card/40 backdrop-blur-sm">
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="border-b border-border/40 bg-muted/20 hover:bg-transparent">
                                        <TableHead className="w-[50px] py-3 pl-4 text-center">
                                            <Checkbox
                                                checked={
                                                    filteredProjects.filter(
                                                        (p) => p.status === 3,
                                                    ).length > 0 &&
                                                    selectedProjectIds.length ===
                                                        filteredProjects.filter(
                                                            (p) =>
                                                                p.status === 3,
                                                        ).length
                                                }
                                                onCheckedChange={
                                                    handleSelectAll
                                                }
                                            />
                                        </TableHead>
                                        <TableHead className="w-[120px] font-semibold">
                                            Project Code
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            Project Title
                                        </TableHead>
                                        <TableHead className="font-semibold">
                                            Registered By
                                        </TableHead>
                                        <TableHead className="w-[120px] text-center font-semibold">
                                            Status
                                        </TableHead>
                                        <TableHead className="w-[280px] pr-6 text-right font-semibold">
                                            Review
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredProjects.length > 0 ? (
                                        filteredProjects.map((project) => {
                                            const isExpanded =
                                                expandedRowId === project.id;
                                            const isPending =
                                                project.status === 3;

                                            return (
                                                <React.Fragment
                                                    key={project.id}
                                                >
                                                    <TableRow className="border-b border-border/30 transition-colors hover:bg-muted/10">
                                                        <TableCell className="pl-4 text-center">
                                                            <Checkbox
                                                                checked={selectedProjectIds.includes(
                                                                    project.id,
                                                                )}
                                                                onCheckedChange={(
                                                                    checked,
                                                                ) =>
                                                                    handleSelectRow(
                                                                        !!checked,
                                                                        project.id,
                                                                    )
                                                                }
                                                                disabled={
                                                                    !isPending
                                                                }
                                                            />
                                                        </TableCell>
                                                        <TableCell className="font-mono text-xs font-bold text-foreground">
                                                            {project.pcode ? (
                                                                <span className="flex items-center gap-1">
                                                                    {
                                                                        project.pcode
                                                                    }
                                                                    {project.status !==
                                                                        1 && (
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() =>
                                                                                handleOpenEditCode(
                                                                                    project,
                                                                                )
                                                                            }
                                                                            className="h-6 w-6 text-muted-foreground hover:text-primary"
                                                                            title="Override project code"
                                                                            aria-label={`Override project code for ${project.title}`}
                                                                        >
                                                                            <Edit3 className="h-3 w-3" />
                                                                        </Button>
                                                                    )}
                                                                </span>
                                                            ) : (
                                                                <span className="text-muted-foreground/50 italic">
                                                                    Unassigned
                                                                </span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="min-w-[280px] font-medium whitespace-normal">
                                                            <button
                                                                onClick={() =>
                                                                    toggleRow(
                                                                        project.id,
                                                                    )
                                                                }
                                                                className="flex w-full items-start gap-1.5 text-left font-semibold hover:underline"
                                                            >
                                                                {isExpanded ? (
                                                                    <ChevronUp className="mt-0.5 h-4 w-4 shrink-0 opacity-60" />
                                                                ) : (
                                                                    <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 opacity-60" />
                                                                )}
                                                                <span className="min-w-0 break-words">
                                                                    {
                                                                        project.title
                                                                    }
                                                                </span>
                                                            </button>
                                                        </TableCell>
                                                        <TableCell className="text-sm">
                                                            {project.user ? (
                                                                <div>
                                                                    <div className="font-medium">
                                                                        {
                                                                            project
                                                                                .user
                                                                                .name
                                                                        }
                                                                    </div>
                                                                    <div className="text-xs text-muted-foreground">
                                                                        {
                                                                            project
                                                                                .user
                                                                                .email
                                                                        }
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <span className="italic opacity-60">
                                                                    Unknown
                                                                </span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-center">
                                                            <Badge
                                                                variant={getStatusBadgeVariant(
                                                                    project.status,
                                                                )}
                                                            >
                                                                {
                                                                    project.status_label
                                                                }
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="pr-6 text-right">
                                                            <div className="flex items-center justify-end gap-1.5">
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        setViewProject(
                                                                            project,
                                                                        )
                                                                    }
                                                                    className="h-8 gap-1.5 px-2.5"
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                    View
                                                                </Button>
                                                                {userRole ===
                                                                    'admin' && (
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() =>
                                                                            openProjectEdit(
                                                                                project,
                                                                            )
                                                                        }
                                                                        className="h-8 gap-1.5 px-2.5"
                                                                    >
                                                                        <Edit3 className="h-4 w-4" />
                                                                        Edit
                                                                    </Button>
                                                                )}
                                                                {userRole ===
                                                                    'admin' && (
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="sm"
                                                                        onClick={() => {
                                                                            const confirmed =
                                                                                window.confirm(
                                                                                    `Delete "${project.title}"? It will be removed from active project lists. Scores, judge assignments and team records will be retained.`,
                                                                                );

                                                                            if (
                                                                                confirmed
                                                                            ) {
                                                                                router.post(
                                                                                    `/dashboard/approvals/${project.id}/delete`,
                                                                                    {},
                                                                                    {
                                                                                        preserveScroll: true,
                                                                                    },
                                                                                );
                                                                            }
                                                                        }}
                                                                        className="h-8 px-2 text-destructive hover:bg-destructive/10"
                                                                        title="Delete project"
                                                                    >
                                                                        Delete
                                                                    </Button>
                                                                )}
                                                                {isPending ? (
                                                                    <>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => {
                                                                                router.post(
                                                                                    '/dashboard/approvals/approve',
                                                                                    {
                                                                                        project_ids:
                                                                                            [
                                                                                                project.id,
                                                                                            ],
                                                                                    },
                                                                                );
                                                                            }}
                                                                            className="h-8 w-8 text-emerald-500 hover:bg-emerald-500/10"
                                                                            title="Approve project"
                                                                            aria-label={`Approve ${project.title}`}
                                                                        >
                                                                            <CheckCheck className="h-4 w-4" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() =>
                                                                                handleOpenReject(
                                                                                    project,
                                                                                )
                                                                            }
                                                                            className="h-8 w-8 text-amber-500 hover:bg-amber-500/10"
                                                                            title="Reject & Request Changes"
                                                                            aria-label={`Reject ${project.title} and request changes`}
                                                                        >
                                                                            <XOctagon className="h-4 w-4" />
                                                                        </Button>
                                                                    </>
                                                                ) : project.status ===
                                                                      6 &&
                                                                  userRole ===
                                                                      'admin' ? (
                                                                    // Cancelled projects can be reopened for editing
                                                                    // (ProjectApprovalController::reopen).
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() =>
                                                                            handleOpenReject(
                                                                                project,
                                                                                'reopen',
                                                                            )
                                                                        }
                                                                        className="h-8 gap-1.5 px-2.5 text-amber-600 hover:bg-amber-500/10"
                                                                        title="Reopen for editing"
                                                                        aria-label={`Reopen ${project.title} for editing`}
                                                                    >
                                                                        <RotateCcw className="h-4 w-4" />
                                                                        Reopen
                                                                    </Button>
                                                                ) : (
                                                                    // Only submitted projects can be rejected
                                                                    // (ProjectApprovalController::reject).
                                                                    <span className="mr-2 text-xs text-muted-foreground italic opacity-60">
                                                                        Reviewed
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>

                                                    {/* Expanded Row */}
                                                    {isExpanded && (
                                                        <TableRow className="border-b border-border/30 bg-muted/10">
                                                            <TableCell
                                                                colSpan={6}
                                                                className="p-6"
                                                            >
                                                                <div className="grid gap-6 md:grid-cols-3">
                                                                    <div className="space-y-4 md:col-span-2">
                                                                        <div>
                                                                            <Label className="text-xs tracking-wider text-muted-foreground uppercase">
                                                                                Abstract
                                                                                Description
                                                                            </Label>
                                                                            <p className="mt-1 rounded-lg border border-border/40 bg-background/50 p-4 text-sm leading-relaxed whitespace-pre-wrap">
                                                                                {
                                                                                    project.abstract
                                                                                }
                                                                            </p>
                                                                        </div>

                                                                        <div className="flex flex-wrap gap-4">
                                                                            {project.video_url && (
                                                                                <a
                                                                                    href={
                                                                                        project.video_url
                                                                                    }
                                                                                    target="_blank"
                                                                                    rel="noreferrer"
                                                                                    className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-xs font-semibold text-red-500 transition-colors hover:bg-red-500/10"
                                                                                >
                                                                                    <Video className="h-4 w-4" />
                                                                                    Watch
                                                                                    Video
                                                                                    Demo
                                                                                    <ExternalLink className="h-3 w-3 opacity-60" />
                                                                                </a>
                                                                            )}
                                                                            {project.poster_url && (
                                                                                <a
                                                                                    href={
                                                                                        project.poster_url
                                                                                    }
                                                                                    target="_blank"
                                                                                    rel="noreferrer"
                                                                                    className="flex items-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/5 px-3 py-2 text-xs font-semibold text-blue-500 transition-colors hover:bg-blue-500/10"
                                                                                >
                                                                                    <FileText className="h-4 w-4" />
                                                                                    View
                                                                                    Project
                                                                                    Poster
                                                                                    <ExternalLink className="h-3 w-3 opacity-60" />
                                                                                </a>
                                                                            )}
                                                                        </div>
                                                                    </div>

                                                                    <div className="space-y-4">
                                                                        {/* Supervisor Specs */}
                                                                        <div className="space-y-2 rounded-lg border border-border/40 bg-background/50 p-4">
                                                                            <Label className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                                                                Supervisor
                                                                            </Label>
                                                                            <div className="flex items-center gap-2 text-sm font-medium">
                                                                                <User className="h-4 w-4 text-muted-foreground" />
                                                                                {
                                                                                    project.supervisor_name
                                                                                }
                                                                            </div>
                                                                            <div className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                                                                                <Mail className="h-3.5 w-3.5" />
                                                                                <span className="truncate">
                                                                                    {
                                                                                        project.supervisor_email
                                                                                    }
                                                                                </span>
                                                                            </div>
                                                                            {project.supervisor_phone && (
                                                                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                                                    <Phone className="h-3.5 w-3.5" />
                                                                                    {
                                                                                        project.supervisor_phone
                                                                                    }
                                                                                </div>
                                                                            )}
                                                                        </div>

                                                                        {/* Team Members List */}
                                                                        <div className="space-y-2 rounded-lg border border-border/40 bg-background/50 p-4">
                                                                            <Label className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                                                                Team
                                                                                Members
                                                                            </Label>
                                                                            {project.team_members &&
                                                                            project
                                                                                .team_members
                                                                                .length >
                                                                                0 ? (
                                                                                <ul className="space-y-1.5 divide-y divide-border/20">
                                                                                    {project.team_members.map(
                                                                                        (
                                                                                            member,
                                                                                            i,
                                                                                        ) => (
                                                                                            <li
                                                                                                key={
                                                                                                    i
                                                                                                }
                                                                                                className="pt-1.5 text-xs first:pt-0"
                                                                                            >
                                                                                                <span className="font-semibold">
                                                                                                    {
                                                                                                        member.name
                                                                                                    }
                                                                                                </span>
                                                                                                {member.email && (
                                                                                                    <span className="block text-[10px] text-muted-foreground">
                                                                                                        {
                                                                                                            member.email
                                                                                                        }
                                                                                                    </span>
                                                                                                )}
                                                                                            </li>
                                                                                        ),
                                                                                    )}
                                                                                </ul>
                                                                            ) : (
                                                                                <p className="text-xs text-muted-foreground italic">
                                                                                    No
                                                                                    members
                                                                                    listed
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </React.Fragment>
                                            );
                                        })
                                    ) : (
                                        <TableRow>
                                            <TableCell
                                                colSpan={6}
                                                className="h-32 text-center text-muted-foreground"
                                            >
                                                No projects found matching
                                                filters.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Full project details */}
            <Dialog
                open={!!viewProject}
                onOpenChange={(open) => !open && setViewProject(null)}
            >
                <DialogContent className="max-h-[90dvh] w-[calc(100vw-2rem)] max-w-5xl overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="pr-8 text-xl">
                            {viewProject?.title ?? 'Project details'}
                        </DialogTitle>
                        <DialogDescription>
                            {[
                                viewProject?.pcode,
                                viewProject?.session?.name,
                                viewProject?.category?.name,
                            ]
                                .filter(Boolean)
                                .join(' · ')}
                        </DialogDescription>
                    </DialogHeader>
                    {viewProject && (
                        <div className="grid gap-4 py-2 md:grid-cols-2">
                            <section className="space-y-3 rounded-lg border border-border/50 bg-muted/10 p-4">
                                <h3 className="text-sm font-semibold">
                                    Project information
                                </h3>
                                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            Status
                                        </dt>
                                        <dd className="mt-1">
                                            <Badge
                                                variant={getStatusBadgeVariant(
                                                    viewProject.status,
                                                )}
                                            >
                                                {viewProject.status_label}
                                            </Badge>
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            Category
                                        </dt>
                                        <dd className="mt-1 font-medium">
                                            {viewProject.category?.code}{' '}
                                            {viewProject.category?.name ??
                                                'Not available'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            Competition session
                                        </dt>
                                        <dd className="mt-1 font-medium">
                                            {viewProject.session?.name ??
                                                'Not available'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-xs text-muted-foreground">
                                            Institution
                                        </dt>
                                        <dd className="mt-1 font-medium">
                                            {viewProject.institution_type ===
                                            'utem'
                                                ? 'UTeM'
                                                : 'Other institution / IPT'}
                                        </dd>
                                    </div>
                                </dl>
                            </section>

                            <section className="space-y-3 rounded-lg border border-border/50 bg-muted/10 p-4">
                                <h3 className="text-sm font-semibold">
                                    Participant
                                </h3>
                                <div className="text-sm font-medium">
                                    {viewProject.user?.name ??
                                        'Unknown participant'}
                                </div>
                                {viewProject.user?.email && (
                                    <a
                                        className="block text-sm break-all text-muted-foreground hover:text-foreground"
                                        href={`mailto:${viewProject.user.email}`}
                                    >
                                        {viewProject.user.email}
                                    </a>
                                )}
                                <div className="border-t border-border/50 pt-3">
                                    <h4 className="text-xs font-semibold text-muted-foreground">
                                        Supervisor
                                    </h4>
                                    <p className="mt-1 text-sm font-medium">
                                        {viewProject.supervisor_name ||
                                            'Not provided'}
                                    </p>
                                    {viewProject.supervisor_email && (
                                        <a
                                            className="block text-sm break-all text-muted-foreground hover:text-foreground"
                                            href={`mailto:${viewProject.supervisor_email}`}
                                        >
                                            {viewProject.supervisor_email}
                                        </a>
                                    )}
                                    {viewProject.supervisor_phone && (
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            {viewProject.supervisor_phone}
                                        </p>
                                    )}
                                </div>
                            </section>

                            <section className="space-y-2 rounded-lg border border-border/50 bg-muted/10 p-4 md:col-span-2">
                                <h3 className="text-sm font-semibold">
                                    Abstract
                                </h3>
                                <p className="text-sm leading-6 break-words whitespace-pre-wrap text-muted-foreground">
                                    {viewProject.abstract ||
                                        'No abstract provided.'}
                                </p>
                            </section>

                            <section className="space-y-3 rounded-lg border border-border/50 bg-muted/10 p-4">
                                <h3 className="text-sm font-semibold">
                                    Team members
                                </h3>
                                {viewProject.team_members?.length ? (
                                    <ul className="space-y-3">
                                        {viewProject.team_members.map(
                                            (member, index) => (
                                                <li
                                                    key={`${member.email ?? member.name}-${index}`}
                                                    className="border-b border-border/40 pb-2 last:border-0 last:pb-0"
                                                >
                                                    <p className="text-sm font-medium">
                                                        {member.name}
                                                    </p>
                                                    {member.email && (
                                                        <p className="text-xs break-all text-muted-foreground">
                                                            {member.email}
                                                        </p>
                                                    )}
                                                    {member.phone && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {member.phone}
                                                        </p>
                                                    )}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-muted-foreground">
                                        No team members listed.
                                    </p>
                                )}
                            </section>

                            <section className="space-y-3 rounded-lg border border-border/50 bg-muted/10 p-4">
                                <h3 className="text-sm font-semibold">
                                    Project materials
                                </h3>
                                <div className="flex flex-col items-start gap-2">
                                    {viewProject.video_url && (
                                        <a
                                            href={viewProject.video_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                                        >
                                            <Video className="h-4 w-4" /> Watch
                                            video demo{' '}
                                            <ExternalLink className="h-3.5 w-3.5" />
                                        </a>
                                    )}
                                    {viewProject.poster_url && (
                                        <a
                                            href={viewProject.poster_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                                        >
                                            <FileText className="h-4 w-4" />{' '}
                                            View project poster{' '}
                                            <ExternalLink className="h-3.5 w-3.5" />
                                        </a>
                                    )}
                                    {!viewProject.video_url &&
                                        !viewProject.poster_url && (
                                            <p className="text-sm text-muted-foreground">
                                                No links provided.
                                            </p>
                                        )}
                                </div>
                            </section>

                            {viewProject.admin_comments && (
                                <section className="space-y-2 rounded-lg border border-border/50 bg-muted/10 p-4 md:col-span-2">
                                    <h3 className="text-sm font-semibold">
                                        Review comments
                                    </h3>
                                    <p className="text-sm whitespace-pre-wrap text-muted-foreground">
                                        {viewProject.admin_comments}
                                    </p>
                                </section>
                            )}
                        </div>
                    )}
                    <DialogFooter>
                        {userRole === 'admin' && viewProject && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    const project = viewProject;
                                    setViewProject(null);
                                    openProjectEdit(project);
                                }}
                            >
                                <Edit3 className="mr-2 h-4 w-4" />
                                Edit project
                            </Button>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setViewProject(null)}
                        >
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Admin project editor */}
            <Dialog
                open={!!editingProject}
                onOpenChange={(open) => {
                    if (!open) {
                        setEditingProject(null);
                    }
                }}
            >
                <DialogContent className="max-h-[90dvh] w-[calc(100vw-2rem)] max-w-4xl overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit project</DialogTitle>
                        <DialogDescription>
                            Update project details for{' '}
                            {editingProject?.pcode ?? editingProject?.title}.
                            The competition session and category stay unchanged
                            to preserve judging links.
                        </DialogDescription>
                    </DialogHeader>
                    {editingProject && (
                        <form
                            onSubmit={handleEditProjectSubmit}
                            className="space-y-5 py-2"
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="edit-project-title">
                                        Project title
                                    </Label>
                                    <Input
                                        id="edit-project-title"
                                        value={editProjectForm.data.title}
                                        onChange={(event) =>
                                            editProjectForm.setData(
                                                'title',
                                                event.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError
                                        message={editProjectForm.errors.title}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="edit-project-institution">
                                        Institution type
                                    </Label>
                                    <Select
                                        value={
                                            editProjectForm.data
                                                .institution_type
                                        }
                                        onValueChange={(value) =>
                                            editProjectForm.setData(
                                                'institution_type',
                                                value,
                                            )
                                        }
                                    >
                                        <SelectTrigger id="edit-project-institution">
                                            <SelectValue placeholder="Select institution type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="utem">
                                                UTeM
                                            </SelectItem>
                                            <SelectItem value="ipt">
                                                Other institution / IPT
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={
                                            editProjectForm.errors
                                                .institution_type
                                        }
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-project-abstract">
                                    Abstract
                                </Label>
                                <Textarea
                                    id="edit-project-abstract"
                                    value={editProjectForm.data.abstract}
                                    onChange={(event) =>
                                        editProjectForm.setData(
                                            'abstract',
                                            event.target.value,
                                        )
                                    }
                                    className="min-h-36 resize-y"
                                    required
                                />
                                <InputError
                                    message={editProjectForm.errors.abstract}
                                />
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-3 rounded-lg border border-border/50 p-4">
                                    <h3 className="text-sm font-semibold">
                                        Supervisor
                                    </h3>
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-project-supervisor">
                                            Name
                                        </Label>
                                        <Input
                                            id="edit-project-supervisor"
                                            value={
                                                editProjectForm.data
                                                    .supervisor_name
                                            }
                                            onChange={(event) =>
                                                editProjectForm.setData(
                                                    'supervisor_name',
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                        <InputError
                                            message={
                                                editProjectForm.errors
                                                    .supervisor_name
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-project-supervisor-email">
                                            Email
                                        </Label>
                                        <Input
                                            id="edit-project-supervisor-email"
                                            type="email"
                                            value={
                                                editProjectForm.data
                                                    .supervisor_email
                                            }
                                            onChange={(event) =>
                                                editProjectForm.setData(
                                                    'supervisor_email',
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                        <InputError
                                            message={
                                                editProjectForm.errors
                                                    .supervisor_email
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-project-supervisor-phone">
                                            Phone
                                        </Label>
                                        <Input
                                            id="edit-project-supervisor-phone"
                                            value={
                                                editProjectForm.data
                                                    .supervisor_phone
                                            }
                                            onChange={(event) =>
                                                editProjectForm.setData(
                                                    'supervisor_phone',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={
                                                editProjectForm.errors
                                                    .supervisor_phone
                                            }
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3 rounded-lg border border-border/50 p-4">
                                    <h3 className="text-sm font-semibold">
                                        Project links
                                    </h3>
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-project-video">
                                            Video demo URL
                                        </Label>
                                        <Input
                                            id="edit-project-video"
                                            type="url"
                                            value={
                                                editProjectForm.data.video_url
                                            }
                                            onChange={(event) =>
                                                editProjectForm.setData(
                                                    'video_url',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="https://"
                                        />
                                        <InputError
                                            message={
                                                editProjectForm.errors.video_url
                                            }
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="edit-project-poster">
                                            Poster URL
                                        </Label>
                                        <Input
                                            id="edit-project-poster"
                                            type="url"
                                            value={
                                                editProjectForm.data.poster_url
                                            }
                                            onChange={(event) =>
                                                editProjectForm.setData(
                                                    'poster_url',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="https://"
                                        />
                                        <InputError
                                            message={
                                                editProjectForm.errors
                                                    .poster_url
                                            }
                                        />
                                    </div>
                                </div>
                            </div>

                            <section className="space-y-3 rounded-lg border border-border/50 p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <h3 className="text-sm font-semibold">
                                            Team members
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            Update participant names and contact
                                            details.
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addEditTeamMember}
                                        disabled={
                                            editingProject.category
                                                ?.allow_team === false
                                        }
                                    >
                                        <Plus className="mr-1.5 h-4 w-4" /> Add
                                        member
                                    </Button>
                                </div>
                                {editingProject.category?.allow_team ===
                                    false && (
                                    <p className="text-xs text-muted-foreground">
                                        Team members are disabled for this
                                        category.
                                    </p>
                                )}
                                {editProjectForm.data.team_members.map(
                                    (member, index) => (
                                        <div
                                            key={`${member.email ?? member.name}-${index}`}
                                            className="grid gap-3 rounded-md bg-muted/20 p-3 md:grid-cols-[1fr_1fr_1fr_auto]"
                                        >
                                            <div className="space-y-1">
                                                <Label
                                                    htmlFor={`edit-team-${index}-name`}
                                                >
                                                    Name
                                                </Label>
                                                <Input
                                                    id={`edit-team-${index}-name`}
                                                    value={member.name}
                                                    onChange={(event) =>
                                                        updateEditTeamMember(
                                                            index,
                                                            'name',
                                                            event.target.value,
                                                        )
                                                    }
                                                    required
                                                />
                                                <InputError
                                                    message={
                                                        editProjectForm.errors[
                                                            `team_members.${index}.name` as any
                                                        ]
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label
                                                    htmlFor={`edit-team-${index}-email`}
                                                >
                                                    Email
                                                </Label>
                                                <Input
                                                    id={`edit-team-${index}-email`}
                                                    type="email"
                                                    value={member.email ?? ''}
                                                    onChange={(event) =>
                                                        updateEditTeamMember(
                                                            index,
                                                            'email',
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                <InputError
                                                    message={
                                                        editProjectForm.errors[
                                                            `team_members.${index}.email` as any
                                                        ]
                                                    }
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label
                                                    htmlFor={`edit-team-${index}-phone`}
                                                >
                                                    Phone
                                                </Label>
                                                <Input
                                                    id={`edit-team-${index}-phone`}
                                                    value={member.phone ?? ''}
                                                    onChange={(event) =>
                                                        updateEditTeamMember(
                                                            index,
                                                            'phone',
                                                            event.target.value,
                                                        )
                                                    }
                                                />
                                                <InputError
                                                    message={
                                                        editProjectForm.errors[
                                                            `team_members.${index}.phone` as any
                                                        ]
                                                    }
                                                />
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                className="self-end text-destructive"
                                                aria-label={`Remove team member ${index + 1}`}
                                                onClick={() =>
                                                    removeEditTeamMember(index)
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    ),
                                )}
                            </section>

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditingProject(null)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={editProjectForm.processing}
                                >
                                    {editProjectForm.processing
                                        ? 'Saving...'
                                        : 'Save changes'}
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            {/* Rejection Comments Dialog */}
            <Dialog
                open={!!rejectProject}
                onOpenChange={(open) => !open && setRejectProject(null)}
            >
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>
                            {rejectMode === 'reopen'
                                ? 'Reopen Cancelled Project'
                                : 'Reject & Request Modification'}
                        </DialogTitle>
                        <DialogDescription>
                            {rejectMode === 'reopen'
                                ? 'The project returns to the participant as "Edit Project" so they can update and resubmit it. Explain why it is being reopened.'
                                : 'Explain what changes the participant needs to make to their project registration.'}
                        </DialogDescription>
                    </DialogHeader>
                    {rejectProject && (
                        <form
                            onSubmit={handleRejectSubmit}
                            className="space-y-4 py-2"
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="comments">
                                    Audit / Review Comments
                                </Label>
                                <Textarea
                                    id="comments"
                                    value={rejectForm.data.admin_comments}
                                    onChange={(e) =>
                                        rejectForm.setData(
                                            'admin_comments',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g. Please upload a higher resolution poster and fill in the correct student email address."
                                    className="h-32 resize-none bg-background/50"
                                    required
                                />
                                <InputError
                                    message={rejectForm.errors.admin_comments}
                                />
                            </div>
                            <DialogFooter className="pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setRejectProject(null)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant={
                                        rejectMode === 'reopen'
                                            ? 'default'
                                            : 'destructive'
                                    }
                                    disabled={rejectForm.processing}
                                >
                                    {rejectMode === 'reopen'
                                        ? rejectForm.processing
                                            ? 'Reopening...'
                                            : 'Confirm Reopen'
                                        : rejectForm.processing
                                          ? 'Rejecting...'
                                          : 'Confirm Rejection'}
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit Code Dialog */}
            <Dialog
                open={!!editCodeProject}
                onOpenChange={(open) => !open && setEditCodeProject(null)}
            >
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Override Project Code</DialogTitle>
                        <DialogDescription>
                            Override the automatically generated code for this
                            competition session.
                        </DialogDescription>
                    </DialogHeader>
                    {editCodeProject && (
                        <form
                            onSubmit={handleEditCodeSubmit}
                            className="space-y-4 py-2"
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="pcode">Project Code</Label>
                                <Input
                                    id="pcode"
                                    value={editCodeForm.data.pcode}
                                    onChange={(e) =>
                                        editCodeForm.setData(
                                            'pcode',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g. C1-002"
                                    className="bg-background/50 font-mono"
                                    required
                                />
                                <InputError
                                    message={editCodeForm.errors.pcode}
                                />
                            </div>
                            <DialogFooter className="pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditCodeProject(null)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={editCodeForm.processing}
                                >
                                    {editCodeForm.processing
                                        ? 'Saving...'
                                        : 'Update Code'}
                                </Button>
                            </DialogFooter>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            {/* Register Project Dialog */}
            <Dialog
                open={isRegisterOpen}
                onOpenChange={(open) => !open && handleCloseRegister()}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto border border-border/50 bg-card/95 backdrop-blur-md sm:max-w-[700px]">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl font-bold text-foreground">
                            <Plus className="h-5 w-5 text-primary" />
                            Register New Project
                        </DialogTitle>
                        <DialogDescription>
                            Create a direct, approved project registration for
                            an existing registered student.
                        </DialogDescription>
                    </DialogHeader>

                    {!activeSession && (
                        <div className="flex items-center gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>
                                No active competition session is currently open.
                                You cannot register a project.
                            </span>
                        </div>
                    )}

                    <form
                        onSubmit={handleRegisterSubmit}
                        className="space-y-6 py-2"
                    >
                        {/* Student Search Select */}
                        <div className="student-search-container relative space-y-2">
                            <Label
                                htmlFor="student-search"
                                className="text-sm font-semibold"
                            >
                                Select Student (Registered User)
                            </Label>
                            {selectedStudent ? (
                                <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                                            <User className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-foreground">
                                                {selectedStudent.name}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {selectedStudent.email}
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            setData('user_id', '');
                                            setStudentSearch('');
                                        }}
                                        className="text-xs text-destructive hover:bg-destructive/10"
                                    >
                                        Change Student
                                    </Button>
                                </div>
                            ) : (
                                <div className="relative">
                                    <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="student-search"
                                        placeholder="Search by student name or email..."
                                        value={studentSearch}
                                        onChange={(e) => {
                                            setStudentSearch(e.target.value);
                                            setIsStudentDropdownOpen(true);
                                        }}
                                        onFocus={() =>
                                            setIsStudentDropdownOpen(true)
                                        }
                                        className="border-border/50 bg-background/50 pl-9"
                                        disabled={!activeSession}
                                        required
                                    />
                                    {isStudentDropdownOpen && (
                                        <div className="absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-md border border-border bg-popover p-1 shadow-lg backdrop-blur-md">
                                            {filteredStudents.length > 0 ? (
                                                filteredStudents.map(
                                                    (student) => (
                                                        <button
                                                            key={student.id}
                                                            type="button"
                                                            onClick={() => {
                                                                setData(
                                                                    'user_id',
                                                                    student.id.toString(),
                                                                );
                                                                setStudentSearch(
                                                                    student.name,
                                                                );
                                                                setIsStudentDropdownOpen(
                                                                    false,
                                                                );
                                                            }}
                                                            className="flex w-full flex-col rounded-sm px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground"
                                                        >
                                                            <span className="font-medium text-foreground">
                                                                {student.name}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {student.email}
                                                            </span>
                                                        </button>
                                                    ),
                                                )
                                            ) : (
                                                <p className="p-3 text-center text-xs text-muted-foreground">
                                                    No registered students found
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                            <InputError message={errors.user_id} />
                        </div>

                        {/* Category & Institution Type */}
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label
                                    htmlFor="category_id"
                                    className="text-sm font-semibold"
                                >
                                    Category
                                </Label>
                                <Select
                                    value={data.category_id}
                                    onValueChange={(val) =>
                                        setData((current) => ({
                                            ...current,
                                            category_id: val,
                                            // Drop members added under a team category.
                                            team_members: categoryAllowsTeam(
                                                val,
                                            )
                                                ? current.team_members
                                                : [],
                                        }))
                                    }
                                    disabled={!activeSession}
                                >
                                    <SelectTrigger
                                        id="category_id"
                                        className="border-border/50 bg-background/50"
                                    >
                                        <SelectValue placeholder="Select a category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {activeCategories.map((cat) => (
                                            <SelectItem
                                                key={cat.id}
                                                value={cat.id.toString()}
                                            >
                                                {cat.name} ({cat.code})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.category_id} />
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="institution_type"
                                    className="text-sm font-semibold"
                                >
                                    Institution Type
                                </Label>
                                <Select
                                    value={data.institution_type}
                                    onValueChange={(val) =>
                                        setData('institution_type', val)
                                    }
                                    disabled={!activeSession}
                                >
                                    <SelectTrigger
                                        id="institution_type"
                                        className="border-border/50 bg-background/50"
                                    >
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="utem">
                                            UTeM
                                        </SelectItem>
                                        <SelectItem value="ipt">
                                            Other IPT
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.institution_type} />
                            </div>
                        </div>

                        {/* Title & Abstract */}
                        <div className="space-y-2">
                            <Label
                                htmlFor="title"
                                className="text-sm font-semibold"
                            >
                                Project Title
                            </Label>
                            <Input
                                id="title"
                                value={data.title}
                                onChange={(e) =>
                                    setData('title', e.target.value)
                                }
                                placeholder="Enter project title"
                                className="border-border/50 bg-background/50"
                                disabled={!activeSession}
                                required
                            />
                            <InputError message={errors.title} />
                        </div>

                        <div className="space-y-2">
                            <Label
                                htmlFor="abstract"
                                className="text-sm font-semibold"
                            >
                                Abstract Description
                            </Label>
                            <Textarea
                                id="abstract"
                                value={data.abstract}
                                onChange={(e) =>
                                    setData('abstract', e.target.value)
                                }
                                placeholder="Provide a detailed project abstract..."
                                className="h-28 resize-none border-border/50 bg-background/50"
                                disabled={!activeSession}
                                required
                            />
                            <InputError message={errors.abstract} />
                        </div>

                        {/* Supervisor Details */}
                        <div className="space-y-4 rounded-lg border border-border/50 bg-muted/5 p-4">
                            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                <User className="h-4 w-4 text-primary" />
                                Supervisor Information
                            </h3>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="supervisor_name"
                                        className="text-xs font-semibold"
                                    >
                                        Supervisor Name
                                    </Label>
                                    <Input
                                        id="supervisor_name"
                                        value={data.supervisor_name}
                                        onChange={(e) =>
                                            setData(
                                                'supervisor_name',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g. Dr. Ahmad"
                                        className="h-9 border-border/50 bg-background/50"
                                        disabled={!activeSession}
                                        required
                                    />
                                    <InputError
                                        message={errors.supervisor_name}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label
                                        htmlFor="supervisor_email"
                                        className="text-xs font-semibold"
                                    >
                                        Supervisor Email
                                    </Label>
                                    <Input
                                        id="supervisor_email"
                                        type="email"
                                        value={data.supervisor_email}
                                        onChange={(e) =>
                                            setData(
                                                'supervisor_email',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="e.g. supervisor@utem.edu.my"
                                        className="h-9 border-border/50 bg-background/50"
                                        disabled={!activeSession}
                                        required
                                    />
                                    <InputError
                                        message={errors.supervisor_email}
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label
                                    htmlFor="supervisor_phone"
                                    className="text-xs font-semibold"
                                >
                                    Supervisor Phone (Optional)
                                </Label>
                                <Input
                                    id="supervisor_phone"
                                    value={data.supervisor_phone}
                                    onChange={(e) =>
                                        setData(
                                            'supervisor_phone',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="e.g. +60123456789"
                                    className="h-9 border-border/50 bg-background/50"
                                    disabled={!activeSession}
                                />
                                <InputError message={errors.supervisor_phone} />
                            </div>
                        </div>

                        {/* Video & Poster URLs */}
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label
                                    htmlFor="video_url"
                                    className="text-sm font-semibold"
                                >
                                    Video Demo URL (Optional)
                                </Label>
                                <Input
                                    id="video_url"
                                    type="url"
                                    value={data.video_url}
                                    onChange={(e) =>
                                        setData('video_url', e.target.value)
                                    }
                                    placeholder="e.g. https://youtube.com/watch?v=..."
                                    className="border-border/50 bg-background/50"
                                    disabled={!activeSession}
                                />
                                <InputError message={errors.video_url} />
                            </div>
                            <div className="space-y-2">
                                <Label
                                    htmlFor="poster_url"
                                    className="text-sm font-semibold"
                                >
                                    Poster URL (Optional)
                                </Label>
                                <Input
                                    id="poster_url"
                                    type="url"
                                    value={data.poster_url}
                                    onChange={(e) =>
                                        setData('poster_url', e.target.value)
                                    }
                                    placeholder="e.g. https://drive.google.com/..."
                                    className="border-border/50 bg-background/50"
                                    disabled={!activeSession}
                                />
                                <InputError message={errors.poster_url} />
                            </div>
                        </div>

                        {/* Team Members: only for categories that accept teams */}
                        {createTeamAllowed ? (
                            <div className="space-y-4 rounded-lg border border-border/50 bg-muted/5 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                                            <UserPlus className="h-4 w-4 text-primary" />
                                            Team Members (Optional)
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            Add extra team members to this
                                            project registration.
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={addTeamMember}
                                        disabled={!activeSession}
                                        className="h-8 gap-1 text-xs"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Add Member
                                    </Button>
                                </div>

                                {data.team_members.length > 0 ? (
                                    <div className="space-y-3">
                                        {data.team_members.map(
                                            (member, index) => (
                                                <div
                                                    key={index}
                                                    className="relative space-y-3 rounded-lg border border-border/40 bg-background/30 p-3"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                                            Member #{index + 1}
                                                        </span>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                removeTeamMember(
                                                                    index,
                                                                )
                                                            }
                                                            className="h-7 w-7 text-destructive hover:bg-destructive/10"
                                                            aria-label={`Remove member ${index + 1}`}
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </div>
                                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                                        <div className="space-y-1">
                                                            <Label
                                                                htmlFor={`member-${index}-name`}
                                                                className="text-[11px] font-semibold"
                                                            >
                                                                Full Name
                                                            </Label>
                                                            <Input
                                                                id={`member-${index}-name`}
                                                                value={
                                                                    member.name
                                                                }
                                                                onChange={(e) =>
                                                                    updateTeamMember(
                                                                        index,
                                                                        'name',
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                                placeholder="Member Name"
                                                                className="h-8 border-border/50 bg-background/50 text-xs"
                                                                required
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors[
                                                                        `team_members.${index}.name` as any
                                                                    ]
                                                                }
                                                            />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <Label
                                                                htmlFor={`member-${index}-email`}
                                                                className="text-[11px] font-semibold"
                                                            >
                                                                Email
                                                            </Label>
                                                            <Input
                                                                id={`member-${index}-email`}
                                                                type="email"
                                                                value={
                                                                    member.email ||
                                                                    ''
                                                                }
                                                                onChange={(e) =>
                                                                    updateTeamMember(
                                                                        index,
                                                                        'email',
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                                placeholder="member@email.com"
                                                                className="h-8 border-border/50 bg-background/50 text-xs"
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors[
                                                                        `team_members.${index}.email` as any
                                                                    ]
                                                                }
                                                            />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <Label
                                                                htmlFor={`member-${index}-phone`}
                                                                className="text-[11px] font-semibold"
                                                            >
                                                                Phone
                                                            </Label>
                                                            <Input
                                                                id={`member-${index}-phone`}
                                                                value={
                                                                    member.phone ||
                                                                    ''
                                                                }
                                                                onChange={(e) =>
                                                                    updateTeamMember(
                                                                        index,
                                                                        'phone',
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                                placeholder="+601..."
                                                                className="h-8 border-border/50 bg-background/50 text-xs"
                                                            />
                                                            <InputError
                                                                message={
                                                                    errors[
                                                                        `team_members.${index}.phone` as any
                                                                    ]
                                                                }
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                ) : (
                                    <p className="rounded-lg border border-dashed border-border/40 bg-background/10 py-4 text-center text-xs text-muted-foreground italic">
                                        No team members added yet.
                                        Single-presenter project.
                                    </p>
                                )}
                                <InputError message={errors.team_members} />
                            </div>
                        ) : (
                            <p className="rounded-lg border border-dashed border-border/50 bg-muted/5 p-4 text-xs text-muted-foreground">
                                {data.category_id
                                    ? 'This category is for individual projects: one participant, no team members. Team members are only allowed in categories that accept teams, such as IDP.'
                                    : 'Choose a category. Team members can be added only for categories that accept teams, such as IDP.'}
                            </p>
                        )}

                        <DialogFooter className="gap-2 pt-4 sm:gap-0">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleCloseRegister}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing || !activeSession}
                                className="bg-primary text-white hover:bg-primary/95"
                            >
                                {processing
                                    ? 'Registering...'
                                    : 'Register Project'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

ApprovalsIndex.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: '/dashboard',
        },
        {
            title: 'Project Approvals',
            href: '/dashboard/approvals',
        },
    ],
};
