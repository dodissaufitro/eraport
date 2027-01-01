import AppLayout from '@/layouts/app-layout';
import { SharedData, type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    Award,
    BarChart3,
    BookOpen,
    Building2,
    CalendarCheck,
    CheckCircle2,
    ChevronRight,
    Clock,
    Download,
    FileSpreadsheet,
    FileText,
    GraduationCap,
    Info,
    Megaphone,
    MessageSquare,
    MonitorPlay,
    TrendingUp,
    Trophy,
    UserCheck,
    Users,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

interface DashboardProps {
    role: string;
    announcements: { id: number; title: string; content: string; published_at: string }[];
    stats: Record<string, any>;
    charts: {
        subjectAverages?: { name: string; fullName: string; average: number; kkm: number }[];
        grades?: { name: string; fullName: string; score: number; kkm: number; predicate: string }[];
    };
    items: {
        assignments?: {
            id: number;
            classroom_id: number;
            classroom_name: string;
            subject_id: number;
            subject_name: string;
            subject_code: string;
            student_count: number;
            graded_count: number;
            finalized_count: number;
        }[];
        children?: {
            id: number;
            name: string;
            nis: string;
            averageScore: number;
            reportCardId?: number;
            reportCardStatus: string;
            latestNote?: string;
            attendance?: { present_days: number; sick_days: number; permission_days: number; absent_days: number };
            grades: { name: string; score: number; kkm: number }[];
        }[];
    };
}

function StatCard({
    title,
    value,
    subtitle,
    icon: Icon,
    accent = 'blue',
}: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: typeof Users;
    accent?: 'blue' | 'emerald' | 'amber' | 'indigo';
}) {
    const colors = {
        blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
        emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
        amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
        indigo: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
    }[accent];

    return (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{title}</p>
                    <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{value}</p>
                    {subtitle && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
                </div>
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colors}`}>
                    <Icon className="h-5 w-5" />
                </div>
            </div>
        </div>
    );
}

export default function Dashboard({ role, announcements, stats, charts, items }: DashboardProps) {
    const { auth, academicContext, school } = usePage<SharedData>().props;
    const user = auth.user;
    const isAdminOrKepsek = ['super_admin', 'admin_sekolah', 'kepala_sekolah'].includes(role);
    const isTeacher = ['guru_mapel', 'wali_kelas'].includes(role);
    const isStudent = role === 'siswa';
    const isParent = role === 'orang_tua';

    const initials = (user?.name ?? 'U')
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            {/* ================= ANDROID MOBILE VIEW ================= */}
            <div className="-mx-4 -mt-4 space-y-5 bg-[#F4F7FC] pb-6 md:hidden dark:bg-slate-950">
                {/* Curved Sky-Royal Blue Hero with White Wave */}
                <div className="relative overflow-hidden bg-gradient-to-b from-[#0B57D0] via-[#1E73E8] to-[#5EA5FA] px-5 pt-3 pb-12 text-white">
                    <div className="relative z-10 flex items-center gap-4">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white/80 bg-gradient-to-br from-white/25 to-white/10 text-2xl font-extrabold text-white shadow-md backdrop-blur-sm">
                            {user?.avatar_path ? (
                                <img src={`/storage/${user.avatar_path}`} alt={initials} className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex flex-col items-center justify-center">
                                    <GraduationCap className="h-8 w-8 text-white/95" />
                                    <span className="mt-0.5 text-xs font-bold tracking-wider">{initials}</span>
                                </div>
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-blue-100">Selamat Datang,</p>
                            <h1 className="truncate text-xl font-extrabold tracking-tight text-white">{user?.name}</h1>
                            <span className="mt-1.5 inline-block rounded-full bg-white/85 px-4 py-0.5 text-xs font-bold text-[#0B57D0] shadow-xs">
                                {user?.role_labels?.[0] ?? 'Pengguna'}
                            </span>
                        </div>
                    </div>

                    {/* Smooth Curved Wave Separator */}
                    <svg
                        className="pointer-events-none absolute right-0 -bottom-px left-0 h-8 w-full text-[#F4F7FC] dark:text-slate-950"
                        preserveAspectRatio="none"
                        viewBox="0 0 400 40"
                        fill="currentColor"
                    >
                        <path d="M0,18 Q180,44 400,2 L400,40 L0,40 Z" />
                    </svg>
                </div>

                <div className="space-y-5 px-4">
                    {/* Mobile Siswa View */}
                    {isStudent && (
                        <>
                            <div>
                                <h2 className="mb-3 text-base font-extrabold text-slate-900 dark:text-slate-100">Ringkasan Akademik</h2>
                                <div className="grid grid-cols-2 gap-3.5">
                                    <Link href="/grades" className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 text-center shadow-[0_2px_10px_rgba(15,41,74,0.05)] transition active:scale-[0.98] dark:bg-slate-900">
                                        <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-950/60">
                                            <Trophy className="h-7 w-7 fill-amber-400 text-amber-500" />
                                        </div>
                                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Rata-rata Nilai</p>
                                        <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                                            {Number(stats.averageScore ?? 0).toFixed(2)}
                                        </p>
                                    </Link>
                                    <Link href="/attendance" className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 text-center shadow-[0_2px_10px_rgba(15,41,74,0.05)] transition active:scale-[0.98] dark:bg-slate-900">
                                        <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60">
                                            <CalendarCheck className="h-7 w-7" />
                                        </div>
                                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Kehadiran</p>
                                        <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">
                                            {stats.presentDays ? `${Math.min(100, Math.round((stats.presentDays / Math.max(1, stats.presentDays + (stats.absentTotal ?? 0))) * 100))}%` : '0%'}
                                        </p>
                                    </Link>
                                    <Link href="/report-cards" className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 text-center shadow-[0_2px_10px_rgba(15,41,74,0.05)] transition active:scale-[0.98] dark:bg-slate-900">
                                        <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#155EEF] dark:bg-blue-950/60">
                                            <FileText className="h-7 w-7" />
                                        </div>
                                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                            Rapor Semester {academicContext.semester?.semester_number ?? 1}
                                        </p>
                                        <p className="mt-1 text-sm font-extrabold text-emerald-600">
                                            {stats.reportCardStatus === 'diterbitkan' || stats.reportCardStatus === 'disahkan' ? 'Tersedia' : 'Proses'}
                                        </p>
                                    </Link>
                                    <Link href="/grades" className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 text-center shadow-[0_2px_10px_rgba(15,41,74,0.05)] transition active:scale-[0.98] dark:bg-slate-900">
                                        <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-500 dark:bg-sky-950/60">
                                            <BarChart3 className="h-7 w-7" />
                                        </div>
                                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Mata Pelajaran</p>
                                        <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white">{stats.subjectsCount ?? 0} Mapel</p>
                                    </Link>
                                    <Link href="/cat" className="col-span-2 flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#5B21B6] p-4 text-white shadow-[0_4px_14px_rgba(124,58,237,0.28)] transition active:scale-[0.98]">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
                                                <MonitorPlay className="h-6 w-6" />
                                            </div>
                                            <div className="text-left">
                                                <p className="text-sm font-bold">Ujian CAT Online</p>
                                                <p className="text-[11px] text-purple-100">Kerjakan ujian & nilai otomatis masuk rapor</p>
                                            </div>
                                        </div>
                                        <ChevronRight className="h-5 w-5 text-white/80" />
                                    </Link>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Mobile Orang Tua "Anak Saya" View */}
                    {isParent && (
                        <div className="space-y-4">
                            {(items.children ?? []).map((child) => (
                                <div key={child.id} className="space-y-3">
                                    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                        <div className="mb-3 flex items-center gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                                                {child.name.slice(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-900 dark:text-white">{child.name}</h3>
                                                <p className="text-xs text-slate-500">NIS: {child.nis}</p>
                                            </div>
                                        </div>

                                        <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                            <Link href="/grades" className="flex items-center justify-between py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><BarChart3 className="h-4 w-4" /></div>
                                                    <div>
                                                        <p className="text-sm font-semibold">Nilai Semester</p>
                                                        <p className="text-xs text-slate-500">Rata-rata: {child.averageScore}</p>
                                                    </div>
                                                </div>
                                                <ChevronRight className="h-4 w-4 text-slate-400" />
                                            </Link>
                                            <Link href={child.reportCardId ? `/report-cards/${child.reportCardId}` : '/report-cards'} className="flex items-center justify-between py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><FileText className="h-4 w-4" /></div>
                                                    <div>
                                                        <p className="text-sm font-semibold">Rapor</p>
                                                        <p className="text-xs text-slate-500">Status: {child.reportCardStatus}</p>
                                                    </div>
                                                </div>
                                                <ChevronRight className="h-4 w-4 text-slate-400" />
                                            </Link>
                                            <Link href="/attendance" className="flex items-center justify-between py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><CalendarCheck className="h-4 w-4" /></div>
                                                    <div>
                                                        <p className="text-sm font-semibold">Absensi</p>
                                                        <p className="text-xs text-slate-500">Hadir: {child.attendance?.present_days ?? 0} hari</p>
                                                    </div>
                                                </div>
                                                <ChevronRight className="h-4 w-4 text-slate-400" />
                                            </Link>
                                            <div className="flex items-start gap-3 py-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600"><MessageSquare className="h-4 w-4" /></div>
                                                <div>
                                                    <p className="text-sm font-semibold">Catatan Wali Kelas</p>
                                                    <p className="text-xs text-slate-500">{child.latestNote ?? 'Belum ada catatan.'}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {child.reportCardId && (
                                        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/50">
                                            <div className="flex items-start gap-3">
                                                <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#155EEF]" />
                                                <div className="flex-1">
                                                    <p className="text-sm font-bold text-slate-900 dark:text-white">Rapor Semester</p>
                                                    <p className="text-xs text-slate-600 dark:text-slate-300">Telah tersedia dan dapat diunduh.</p>
                                                    <a
                                                        href={`/report-cards/${child.reportCardId}/pdf`}
                                                        className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-[#155EEF] px-4 py-2 text-xs font-semibold text-white"
                                                    >
                                                        <Download className="h-3.5 w-3.5" /> Unduh Rapor
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Mobile Guru View */}
                    {isTeacher && (
                        <>
                            <div className="grid grid-cols-2 gap-3">
                                <Link href="/grades" className="rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                    <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]"><Building2 className="h-5 w-5" /></div>
                                    <p className="text-xs text-slate-500">Kelas Diampu</p>
                                    <p className="mt-0.5 text-lg font-extrabold">{stats.assignedClassesCount ?? 0}</p>
                                </Link>
                                <Link href="/grades" className="rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                    <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><TrendingUp className="h-5 w-5" /></div>
                                    <p className="text-xs text-slate-500">Progres Nilai</p>
                                    <p className="mt-0.5 text-lg font-extrabold">{stats.gradedProgress ?? 0}%</p>
                                </Link>
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-sm font-bold">Kelas & Mapel Anda</h2>
                                {(items.assignments ?? []).map((a) => (
                                    <Link
                                        key={a.id}
                                        href={`/grades?classroom_id=${a.classroom_id}&subject_id=${a.subject_id}`}
                                        className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                                    >
                                        <div>
                                            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#155EEF]">{a.classroom_name}</span>
                                            <p className="mt-1 text-sm font-semibold">{a.subject_name}</p>
                                            <p className="text-xs text-slate-500">Terisi: {a.graded_count}/{a.student_count} siswa</p>
                                        </div>
                                        <ChevronRight className="h-4 w-4 text-slate-400" />
                                    </Link>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Mobile Admin / Kepsek View */}
                    {isAdminOrKepsek && (
                        <div className="grid grid-cols-2 gap-3">
                            <Link href="/master/students" className="rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#155EEF]"><GraduationCap className="h-5 w-5" /></div>
                                <p className="text-xs text-slate-500">Siswa Aktif</p>
                                <p className="mt-0.5 text-lg font-extrabold">{stats.totalStudents ?? 0}</p>
                            </Link>
                            <Link href="/master/teachers" className="rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><UserCheck className="h-5 w-5" /></div>
                                <p className="text-xs text-slate-500">Total Guru</p>
                                <p className="mt-0.5 text-lg font-extrabold">{stats.totalTeachers ?? 0}</p>
                            </Link>
                            <Link href="/grades" className="rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><TrendingUp className="h-5 w-5" /></div>
                                <p className="text-xs text-slate-500">Nilai Final</p>
                                <p className="mt-0.5 text-lg font-extrabold">{stats.gradeCompletionRate ?? 0}%</p>
                            </Link>
                            <Link href="/report-cards" className="rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><FileText className="h-5 w-5" /></div>
                                <p className="text-xs text-slate-500">Rapor Terbit</p>
                                <p className="mt-0.5 text-lg font-extrabold">{stats.reportPublished ?? 0}</p>
                            </Link>
                        </div>
                    )}

                    {/* Mobile Pengumuman Card */}
                    <div>
                        <div className="mb-2.5 flex items-center justify-between">
                            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Pengumuman</h2>
                            <Link href="/notifications" className="text-xs font-semibold text-[#155EEF]">
                                Lihat Semua &gt;
                            </Link>
                        </div>
                        <div className="space-y-2.5">
                            {announcements.length === 0 ? (
                                <p className="rounded-2xl border bg-white p-4 text-xs text-slate-500 dark:bg-slate-900">Belum ada pengumuman.</p>
                            ) : (
                                announcements.slice(0, 3).map((ann) => (
                                    <div key={ann.id} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-[#155EEF] dark:bg-blue-950">
                                            <Megaphone className="h-4 w-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-slate-900 dark:text-white">{ann.title}</p>
                                            <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">{ann.content}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= DESKTOP SAAS VIEW ================= */}
            <div className="hidden space-y-6 md:block">
                {/* Welcome Banner */}
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0F294A] via-[#173B6C] to-[#1D4ED8] p-6 text-white shadow-sm">
                    <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
                        <div>
                            <div className="mb-1 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-0.5 text-xs font-medium text-sky-100">
                                <span>{user?.role_labels?.join(' • ') || 'Pengguna'}</span>
                            </div>
                            <h1 className="text-xl font-bold tracking-tight md:text-2xl">
                                Selamat Datang, {user?.name}
                            </h1>
                            <p className="mt-1 text-sm text-blue-100/90">
                                {school?.name} • Tahun Ajaran {academicContext.school_year?.name ?? '-'} • Semester{' '}
                                {academicContext.semester?.name ?? '-'}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {isTeacher && (
                                <Link
                                    href="/grades"
                                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-blue-900 shadow-xs transition hover:bg-blue-50"
                                >
                                    <FileSpreadsheet className="h-4 w-4" />
                                    Input Nilai Sekarang
                                </Link>
                            )}
                            {isStudent && (
                                <Link
                                    href="/cat"
                                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-purple-800 shadow-xs transition hover:bg-purple-50"
                                >
                                    <MonitorPlay className="h-4 w-4" />
                                    Ikuti Ujian CAT
                                </Link>
                            )}
                            <Link
                                href="/report-cards"
                                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20"
                            >
                                <FileText className="h-4 w-4" />
                                Lihat E-Rapor
                            </Link>
                        </div>
                    </div>
                    <div className="pointer-events-none absolute -right-10 -bottom-10 h-44 w-44 rounded-full bg-sky-400/20 blur-2xl" />
                </div>

                {/* Admin & Kepala Sekolah Stats */}
                {isAdminOrKepsek && (
                    <>
                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            <StatCard title="Total Siswa Aktif" value={stats.totalStudents ?? 0} subtitle="Terdaftar di rombel" icon={GraduationCap} accent="blue" />
                            <StatCard title="Total Guru" value={stats.totalTeachers ?? 0} subtitle="Pendidik aktif" icon={UserCheck} accent="indigo" />
                            <StatCard title="Total Kelas" value={stats.totalClassrooms ?? 0} subtitle={`${stats.totalSubjects ?? 0} mata pelajaran`} icon={Building2} accent="emerald" />
                            <StatCard
                                title="Progres Finalisasi Nilai"
                                value={`${stats.gradeCompletionRate ?? 0}%`}
                                subtitle={`${stats.gradesFinal ?? 0} / ${stats.gradesTotal ?? 0} nilai final`}
                                icon={TrendingUp}
                                accent="amber"
                            />
                        </div>

                        <div className="grid gap-6 lg:grid-cols-3">
                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2 dark:border-slate-800 dark:bg-slate-900">
                                <div className="mb-4 flex items-center justify-between">
                                    <div>
                                        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                                            Rata-Rata Nilai per Mata Pelajaran
                                        </h2>
                                        <p className="text-xs text-slate-500">Perbandingan capaian rata-rata sekolah terhadap KKM</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    {(charts.subjectAverages ?? []).map((sub) => (
                                        <div key={sub.name} className="space-y-1">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-medium text-slate-700 dark:text-slate-200">
                                                    {sub.fullName} <span className="text-slate-400">({sub.name})</span>
                                                </span>
                                                <span className="font-semibold text-blue-700 dark:text-blue-400">
                                                    {sub.average} <span className="text-[11px] font-normal text-slate-400">/ KKM {sub.kkm}</span>
                                                </span>
                                            </div>
                                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                                <div
                                                    className={`h-full rounded-full transition-all ${
                                                        sub.average >= sub.kkm ? 'bg-blue-600' : 'bg-amber-500'
                                                    }`}
                                                    style={{ width: `${Math.min(100, sub.average)}%` }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <h2 className="text-base font-semibold text-slate-900 dark:text-white">Progres E-Rapor</h2>
                                <p className="mb-4 text-xs text-slate-500">Rekap status rapor semester aktif</p>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                                        <span className="text-sm text-slate-600 dark:text-slate-300">Draft</span>
                                        <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-800 dark:bg-slate-700 dark:text-slate-100">
                                            {stats.reportDraft ?? 0}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between rounded-xl bg-amber-50 p-3 dark:bg-amber-950/40">
                                        <span className="text-sm text-amber-800 dark:text-amber-200">Menunggu Pengesahan</span>
                                        <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                                            {stats.reportPending ?? 0}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between rounded-xl bg-blue-50 p-3 dark:bg-blue-950/40">
                                        <span className="text-sm text-blue-800 dark:text-blue-200">Disahkan</span>
                                        <span className="rounded-full bg-blue-200 px-2.5 py-0.5 text-xs font-bold text-blue-900">
                                            {stats.reportApproved ?? 0}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
                                        <span className="text-sm text-emerald-800 dark:text-emerald-200">Diterbitkan</span>
                                        <span className="rounded-full bg-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                                            {stats.reportPublished ?? 0}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* Guru & Wali Kelas Dashboard */}
                {isTeacher && (
                    <>
                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            <StatCard title="Kelas Diampu" value={stats.assignedClassesCount ?? 0} icon={Building2} accent="blue" />
                            <StatCard title="Mata Pelajaran" value={stats.assignedSubjectsCount ?? 0} icon={BookOpen} accent="indigo" />
                            <StatCard title="Progres Input Nilai" value={`${stats.gradedProgress ?? 0}%`} icon={TrendingUp} accent="emerald" />
                            <StatCard
                                title="Deadline Rapor"
                                value={stats.gradeDeadline ?? 'Belum diatur'}
                                subtitle={stats.homeroomClass ? `Wali Kelas: ${stats.homeroomClass}` : undefined}
                                icon={Clock}
                                accent="amber"
                            />
                        </div>

                        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">
                                Daftar Kelas & Mata Pelajaran Diampu
                            </h2>
                            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                                {(items.assignments ?? []).map((a) => (
                                    <Link
                                        key={a.id}
                                        href={`/grades?classroom_id=${a.classroom_id}&subject_id=${a.subject_id}`}
                                        className="group rounded-xl border border-slate-200 p-4 transition hover:border-blue-400 hover:bg-blue-50/40 dark:border-slate-800 dark:hover:border-blue-700 dark:hover:bg-blue-950/30"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-800 dark:bg-blue-900/60 dark:text-blue-200">
                                                {a.classroom_name}
                                            </span>
                                            <span className="text-xs text-slate-500">{a.student_count} siswa</span>
                                        </div>
                                        <p className="mt-2 font-semibold text-slate-900 group-hover:text-blue-700 dark:text-white dark:group-hover:text-blue-300">
                                            {a.subject_name}
                                        </p>
                                        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                                            <span>Terisi: {a.graded_count}/{a.student_count}</span>
                                            <span className="text-emerald-600 dark:text-emerald-400">Final: {a.finalized_count}</span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {/* Siswa Dashboard */}
                {isStudent && (
                    <>
                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            <StatCard title="Rata-Rata Nilai" value={stats.averageScore ?? 0} icon={Award} accent="blue" />
                            <StatCard title="Mata Pelajaran" value={stats.subjectsCount ?? 0} icon={BookOpen} accent="indigo" />
                            <StatCard title="Kehadiran" value={`${stats.presentDays ?? 0} hari`} subtitle={`Tidak hadir: ${stats.absentTotal ?? 0} hari`} icon={CalendarCheck} accent="emerald" />
                            <StatCard
                                title="Status Rapor"
                                value={(stats.reportCardStatus ?? 'belum').toUpperCase()}
                                icon={CheckCircle2}
                                accent="amber"
                            />
                        </div>

                        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-white">Grafik Capaian Nilai</h2>
                            <div className="space-y-3">
                                {(charts.grades ?? []).map((g) => (
                                    <div key={g.name} className="space-y-1">
                                        <div className="flex justify-between text-xs">
                                            <span className="font-medium text-slate-700 dark:text-slate-200">{g.fullName}</span>
                                            <span className="font-bold text-blue-700 dark:text-blue-400">
                                                {g.score} ({g.predicate ?? '-'})
                                            </span>
                                        </div>
                                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                            <div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.min(100, g.score)}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </>
                )}

                {/* Orang Tua Dashboard */}
                {isParent && (
                    <div className="space-y-4">
                        {(items.children ?? []).map((child) => (
                            <div key={child.id} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{child.name}</h2>
                                        <p className="text-xs text-slate-500">NIS: {child.nis} • Rata-rata: {child.averageScore}</p>
                                    </div>
                                    {child.reportCardId && (
                                        <Link
                                            href={`/report-cards/${child.reportCardId}`}
                                            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                                        >
                                            Lihat Rapor ({child.reportCardStatus})
                                        </Link>
                                    )}
                                </div>

                                <div className="mt-4 grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <p className="text-xs font-semibold text-slate-500 uppercase">Ringkasan Nilai</p>
                                        {child.grades.map((g) => (
                                            <div key={g.name} className="flex items-center justify-between text-sm">
                                                <span>{g.name}</span>
                                                <span className="font-bold text-blue-700 dark:text-blue-400">{g.score}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-xs font-semibold text-slate-500 uppercase">Kehadiran</p>
                                            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                                                Hadir: {child.attendance?.present_days ?? 0} hari • Sakit: {child.attendance?.sick_days ?? 0} • Izin:{' '}
                                                {child.attendance?.permission_days ?? 0} • Alpha: {child.attendance?.absent_days ?? 0}
                                            </p>
                                        </div>
                                        {child.latestNote && (
                                            <div className="rounded-xl bg-blue-50 p-3 text-xs text-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
                                                <p className="font-semibold">Catatan Wali Kelas:</p>
                                                <p className="mt-1">{child.latestNote}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Pengumuman Sekolah */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-3 flex items-center gap-2">
                        <Megaphone className="h-5 w-5 text-blue-600" />
                        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Pengumuman Akademik</h2>
                    </div>
                    {announcements.length === 0 ? (
                        <p className="text-sm text-slate-500">Belum ada pengumuman terbaru.</p>
                    ) : (
                        <div className="space-y-3">
                            {announcements.map((ann) => (
                                <div key={ann.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{ann.title}</p>
                                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{ann.content}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
