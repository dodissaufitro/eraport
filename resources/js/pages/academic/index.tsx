import AppLayout from '@/layouts/app-layout';
import { SharedData, type BreadcrumbItem } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    CalendarCheck,
    ChevronDown,
    ChevronRight,
    ClipboardCheck,
    FileSpreadsheet,
    FileText,
    MonitorPlay,
    Sparkles,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Akademik', href: '/academic' }];

export default function AcademicIndex({
    stats,
}: {
    stats: { classroomsCount: number; subjectsCount: number; gradeCompletionRate: number };
}) {
    const { auth, academicContext } = usePage<SharedData>().props;
    const roles = auth.user?.roles ?? [];
    const isAdmin = roles.includes('super_admin') || roles.includes('admin_sekolah');

    const menuItems = [
        {
            title: 'Input & Rekap Nilai',
            subtitle: 'Kelola nilai siswa',
            href: '/grades',
            bg: 'bg-[#10B981]',
            Icon: FileSpreadsheet,
            show: true,
        },
        {
            title: 'Absensi Siswa',
            subtitle: 'Rekap kehadiran',
            href: '/attendance',
            bg: 'bg-[#EF4444]',
            Icon: CalendarCheck,
            show: true,
        },
        {
            title: 'Wali Kelas & Ekskul',
            subtitle: 'Catatan & ekstrakurikuler',
            href: '/homeroom',
            bg: 'bg-[#F59E0B]',
            Icon: ClipboardCheck,
            show: true,
        },
        {
            title: 'Ujian CAT',
            subtitle: 'Ujian berbasis komputer',
            href: '/cat',
            bg: 'bg-[#7C3AED]',
            Icon: MonitorPlay,
            show: true,
        },
        {
            title: 'Rapor Tahfidz',
            subtitle: 'Kelancaran, Makhraj & Tajwid',
            href: '/tahfidz',
            bg: 'bg-[#0D9488]',
            Icon: BookOpen,
            show: true,
        },
        {
            title: 'E-Rapor Digital',
            subtitle: 'Proses & pengesahan',
            href: '/report-cards',
            bg: 'bg-[#2563EB]',
            Icon: FileText,
            show: true,
        },
        {
            title: 'Mata Pelajaran',
            subtitle: `${stats.subjectsCount} mapel aktif`,
            href: '/master/subjects',
            bg: 'bg-[#059669]',
            Icon: BookOpen,
            show: isAdmin,
        },
        {
            title: 'Kelas & Rombel',
            subtitle: `${stats.classroomsCount} rombel`,
            href: '/master/classrooms',
            bg: 'bg-[#0284C7]',
            Icon: Building2,
            show: isAdmin,
        },
        {
            title: 'Ekstrakurikuler',
            subtitle: 'Master kegiatan',
            href: '/master/extracurriculars',
            bg: 'bg-[#9333EA]',
            Icon: Sparkles,
            show: isAdmin,
        },
    ].filter((item) => item.show);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Akademik" />

            <div className="-mx-4 -mt-4 min-h-[calc(100vh-7rem)] bg-[#0B57D0] md:mx-0 md:mt-0 md:min-h-0 md:bg-transparent">
                <div className="min-h-[calc(100vh-7rem)] space-y-4 rounded-t-[24px] bg-[#F4F7FC] px-4 pt-4 pb-6 md:min-h-0 md:rounded-none md:bg-transparent md:p-0 dark:bg-slate-950">
                {/* Filter Pills (Semester & Tahun Ajaran) */}
                <div className="grid grid-cols-2 gap-3 md:max-w-md">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                        <span>Semester {academicContext.semester?.name ?? 'Ganjil'}</span>
                        <ChevronDown className="h-4 w-4 text-slate-500" />
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                        <span>TA {academicContext.school_year?.name ?? '-'}</span>
                        <ChevronDown className="h-4 w-4 text-slate-500" />
                    </div>
                </div>

                {/* Card List */}
                <div className="divide-y divide-slate-100 rounded-2xl bg-white shadow-[0_2px_12px_rgba(15,41,74,0.06)] dark:divide-slate-800 dark:bg-slate-900">
                    {menuItems.map((item) => {
                        const IconComp = item.Icon;
                        return (
                            <Link
                                key={item.title}
                                href={item.href}
                                className="flex items-center justify-between gap-3 px-4 py-3.5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                            >
                                <div className="flex min-w-0 items-center gap-3.5">
                                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs ${item.bg}`}>
                                        <IconComp className="h-5 w-5" />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-slate-800 dark:text-white">{item.title}</p>
                                        <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">{item.subtitle}</p>
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                            </Link>
                        );
                    })}
                </div>

                {/* Bottom Summary Card */}
                <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE]/80 px-5 py-4 shadow-xs dark:from-blue-950/60 dark:to-slate-900">
                    <div className="flex items-center gap-4">
                        <div className="flex items-end gap-1">
                            <span className="h-3.5 w-2 rounded-sm bg-emerald-500" />
                            <span className="h-5 w-2 rounded-sm bg-emerald-500" />
                            <span className="h-7 w-2 rounded-sm bg-emerald-600" />
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Progres Nilai Final</p>
                            <p className="text-2xl leading-tight font-extrabold text-slate-900 dark:text-white">
                                {Number(stats.gradeCompletionRate).toFixed(2)}%
                            </p>
                        </div>
                    </div>
                    <div className="flex items-end gap-1.5">
                        <span className="h-4 w-2.5 rounded-t-sm bg-[#3B82F6]" />
                        <span className="h-6 w-2.5 rounded-t-sm bg-[#2563EB]" />
                        <span className="h-8 w-2.5 rounded-t-sm bg-[#1D4ED8]" />
                        <span className="h-11 w-2.5 rounded-t-sm bg-[#0B57D0]" />
                    </div>
                </div>
                </div>
            </div>
        </AppLayout>
    );
}
