import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    BarChart3,
    CalendarCheck,
    ChevronRight,
    Download,
    FileText,
    GraduationCap,
    Info,
    MessageSquare,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Data Siswa', href: '/master/students' },
    { title: 'Detail Siswa', href: '#' },
];

export default function StudentShow({
    student,
    classroomName,
    averageScore,
    attendancePct,
    semesterName,
    reportCard,
    waliNote,
    grades,
}: {
    student: { id: number; nis: string; nisn?: string; name: string; status: string };
    classroomName: string;
    averageScore: number;
    attendancePct: number;
    semesterName: string;
    reportCard: { id: number; status: string } | null;
    waliNote: string;
    grades: any[];
}) {
    const initials = student.name
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Profil Siswa - ${student.name}`} />

            {/* ================= ANDROID MOBILE VIEW (Matches Mockup) ================= */}
            <div className="-mx-4 -mt-4 min-h-[calc(100vh-7rem)] bg-[#F4F7FC] pb-6 md:hidden dark:bg-slate-950">
                {/* Curved Sky-Royal Blue Hero */}
                <div className="relative overflow-hidden bg-gradient-to-b from-[#0B57D0] via-[#1E73E8] to-[#5EA5FA] px-5 pt-4 pb-12 text-white">
                    <div className="relative z-10 flex items-center gap-4">
                        <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-4 border-white/85 bg-gradient-to-br from-white/25 to-white/10 text-white shadow-md backdrop-blur-sm">
                            <GraduationCap className="h-7 w-7" />
                            <span className="text-xs font-extrabold">{initials}</span>
                        </div>
                        <div className="min-w-0">
                            <h1 className="truncate text-xl font-extrabold tracking-tight text-white">{student.name}</h1>
                            <p className="mt-0.5 text-sm font-medium text-blue-100">Kelas {classroomName}</p>
                        </div>
                    </div>

                    <svg
                        className="pointer-events-none absolute right-0 -bottom-px left-0 h-8 w-full text-[#F4F7FC] dark:text-slate-950"
                        preserveAspectRatio="none"
                        viewBox="0 0 400 40"
                        fill="currentColor"
                    >
                        <path d="M0,18 Q180,44 400,2 L400,40 L0,40 Z" />
                    </svg>
                </div>

                <div className="space-y-4 px-4">
                    {/* 4 Action Menu Card */}
                    <div className="divide-y divide-slate-100 rounded-2xl bg-white shadow-[0_2px_12px_rgba(15,41,74,0.06)] dark:divide-slate-800 dark:bg-slate-900">
                        <Link href={`/students/${student.id}/grades`} className="flex items-center justify-between gap-3 px-4 py-3.5">
                            <div className="flex items-center gap-3.5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1D6CE0] text-white">
                                    <BarChart3 className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">Nilai Semester</p>
                                    <p className="text-xs text-slate-500">Rata-rata: {Number(averageScore).toFixed(2)}</p>
                                </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                        </Link>

                        <Link href={`/students/${student.id}/report-card`} className="flex items-center justify-between gap-3 px-4 py-3.5">
                            <div className="flex items-center gap-3.5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">Rapor</p>
                                    <p className="text-xs text-slate-500">{semesterName}</p>
                                </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                        </Link>

                        <Link href="/attendance" className="flex items-center justify-between gap-3 px-4 py-3.5">
                            <div className="flex items-center gap-3.5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1E6CE0] text-white">
                                    <CalendarCheck className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">Absensi</p>
                                    <p className="text-xs text-slate-500">{attendancePct}%</p>
                                </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                        </Link>

                        <Link href="/homeroom" className="flex items-center justify-between gap-3 px-4 py-3.5">
                            <div className="flex min-w-0 items-center gap-3.5">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0EA5E9] text-white">
                                    <MessageSquare className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">Catatan Wali Kelas</p>
                                    <p className="text-xs leading-relaxed text-slate-500">{waliNote}</p>
                                </div>
                            </div>
                            <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                        </Link>
                    </div>

                    {/* Bottom Rapor Info Card */}
                    <div className="rounded-2xl bg-[#E8F1FD] p-4 shadow-xs dark:bg-blue-950/50">
                        <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#155EEF] text-white">
                                <Info className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                                <p className="text-sm font-bold text-[#0B57D0] dark:text-blue-300">Rapor {semesterName}</p>
                                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                                    {reportCard ? 'Telah tersedia dan dapat diunduh.' : 'Sedang dalam proses pengisian nilai.'}
                                </p>
                                {reportCard && (
                                    <div className="mt-3 flex justify-end">
                                        <a
                                            href={`/report-cards/${reportCard.id}/pdf`}
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B57D0] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-700"
                                        >
                                            <Download className="h-3.5 w-3.5" /> Unduh Rapor
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= DESKTOP VIEW ================= */}
            <div className="hidden space-y-5 md:block">
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                    <div>
                        <h1 className="text-xl font-bold">{student.name}</h1>
                        <p className="text-xs text-slate-500">NIS: {student.nis} • Kelas {classroomName} • Rata-rata: {averageScore}</p>
                    </div>
                    {reportCard && (
                        <a
                            href={`/report-cards/${reportCard.id}/pdf`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                        >
                            <Download className="h-4 w-4" /> Unduh Rapor PDF
                        </a>
                    )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="mb-3 text-sm font-bold">Ringkasan Nilai ({semesterName})</h2>
                    <div className="grid gap-2 md:grid-cols-3">
                        {grades.map((g) => (
                            <div key={g.id} className="flex items-center justify-between rounded-xl border p-3 text-xs">
                                <span className="font-medium">{g.subject?.name}</span>
                                <span className="font-bold text-blue-700">{g.final_score ?? '-'}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
