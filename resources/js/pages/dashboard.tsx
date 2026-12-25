import AppLayout from '@/layouts/app-layout';
import { SharedData, type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    Award,
    BookOpen,
    Building2,
    CalendarCheck,
    CheckCircle2,
    Clock,
    FileSpreadsheet,
    FileText,
    GraduationCap,
    Megaphone,
    TrendingUp,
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="space-y-6">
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
                            {/* Bar Chart Rata-Rata Nilai per Mapel */}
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

                            {/* Status Progres Rapor */}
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
