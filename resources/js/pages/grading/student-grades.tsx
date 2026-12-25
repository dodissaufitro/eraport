import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    BookOpen,
    Calculator,
    ChevronDown,
    FileText,
    FlaskConical,
    Globe,
    Languages,
    Laptop,
    ShieldCheck,
} from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Nilai Akademik', href: '/grades' }];

const solidIconStyles = [
    { bg: 'bg-[#10B981]', Icon: ShieldCheck },
    { bg: 'bg-[#EF4444]', Icon: BookOpen },
    { bg: 'bg-[#F59E0B]', Icon: FileText },
    { bg: 'bg-[#2563EB]', Icon: Calculator },
    { bg: 'bg-[#059669]', Icon: FlaskConical },
    { bg: 'bg-[#0284C7]', Icon: Globe },
    { bg: 'bg-[#9333EA]', Icon: Languages },
    { bg: 'bg-[#1D4ED8]', Icon: Laptop },
];

const predicateText = (p?: string | null) => {
    switch (p) {
        case 'A':
            return 'Sangat Baik';
        case 'B':
            return 'Baik';
        case 'C':
            return 'Cukup';
        default:
            return 'Perlu Bimbingan';
    }
};

export default function StudentGrades({
    grades,
    activeSemester,
}: {
    grades: any[];
    activeSemester: { name: string; semester_number?: number } | null;
}) {
    const validScores = grades.map((g) => Number(g.final_score)).filter((n) => !Number.isNaN(n) && n > 0);
    const avg = validScores.length > 0 ? (validScores.reduce((a, b) => a + b, 0) / validScores.length).toFixed(2) : '0.00';
    const classroomName = grades[0]?.classroom?.name ?? '-';

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nilai Akademik" />

            {/* ================= ANDROID MOBILE VIEW ================= */}
            <div className="-mx-4 -mt-4 min-h-[calc(100vh-7rem)] bg-[#0B57D0] md:hidden">
                <div className="min-h-[calc(100vh-7rem)] space-y-4 rounded-t-[24px] bg-[#F4F7FC] px-4 pt-4 pb-6 dark:bg-slate-950">
                {/* Filter Pills (Semester & Kelas) */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                        <span>Semester {activeSemester?.semester_number ?? 1}</span>
                        <ChevronDown className="h-4 w-4 text-slate-500" />
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                        <span>Kelas {classroomName}</span>
                        <ChevronDown className="h-4 w-4 text-slate-500" />
                    </div>
                </div>

                {grades.length === 0 ? (
                    <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-xs dark:bg-slate-900">
                        Belum ada nilai untuk semester ini.
                    </div>
                ) : (
                    <>
                        {/* Subject List Card */}
                        <div className="divide-y divide-slate-100 rounded-2xl bg-white shadow-[0_2px_12px_rgba(15,41,74,0.06)] dark:divide-slate-800 dark:bg-slate-900">
                            {grades.map((g, idx) => {
                                const style = solidIconStyles[idx % solidIconStyles.length];
                                const IconComp = style.Icon;

                                return (
                                    <div key={g.id} className="flex items-center justify-between gap-3 px-4 py-3.5">
                                        <div className="flex min-w-0 items-center gap-3.5">
                                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs ${style.bg}`}>
                                                <IconComp className="h-5 w-5" />
                                            </div>
                                            <p className="text-sm leading-snug font-bold text-slate-800 dark:text-white">
                                                {g.subject?.name}
                                            </p>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <p className="text-base leading-tight font-extrabold text-slate-900 dark:text-white">
                                                {g.final_score !== null ? Number(g.final_score).toFixed(2) : '-'}
                                            </p>
                                            <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                                ({predicateText(g.predicate)})
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Bottom Rata-rata Nilai Summary Card */}
                        <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#EFF6FF] to-[#DBEAFE]/80 px-5 py-4 shadow-xs dark:from-blue-950/60 dark:to-slate-900">
                            <div className="flex items-center gap-4">
                                {/* Green Ascending 3-Bar Icon */}
                                <div className="flex items-end gap-1">
                                    <span className="h-3.5 w-2 rounded-sm bg-emerald-500" />
                                    <span className="h-5 w-2 rounded-sm bg-emerald-500" />
                                    <span className="h-7 w-2 rounded-sm bg-emerald-600" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-slate-600 dark:text-slate-300">Rata-rata Nilai</p>
                                    <p className="text-2xl leading-tight font-extrabold text-slate-900 dark:text-white">{avg}</p>
                                </div>
                            </div>
                            {/* Blue Ascending 4-Bar Chart */}
                            <div className="flex items-end gap-1.5">
                                <span className="h-4 w-2.5 rounded-t-sm bg-[#3B82F6]" />
                                <span className="h-6 w-2.5 rounded-t-sm bg-[#2563EB]" />
                                <span className="h-8 w-2.5 rounded-t-sm bg-[#1D4ED8]" />
                                <span className="h-11 w-2.5 rounded-t-sm bg-[#0B57D0]" />
                            </div>
                        </div>
                    </>
                )}
                </div>
            </div>

            {/* ================= DESKTOP VIEW ================= */}
            <div className="hidden space-y-5 md:block">
                <div>
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">Daftar Nilai Akademik</h1>
                    <p className="text-xs text-slate-500">Semester {activeSemester?.name ?? '-'}</p>
                </div>

                {grades.length === 0 ? (
                    <div className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500 dark:bg-slate-900">
                        Belum ada nilai yang dipublikasikan untuk semester ini.
                    </div>
                ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                        {grades.map((g) => (
                            <div key={g.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="text-xs font-semibold text-blue-600">{g.subject?.code} • KKM {g.subject?.kkm}</p>
                                        <h2 className="font-bold text-slate-900 dark:text-white">{g.subject?.name}</h2>
                                        <p className="text-xs text-slate-500">{g.student?.name} ({g.classroom?.name})</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{g.final_score ?? '-'}</p>
                                        <Badge variant="outline">Predikat {g.predicate ?? '-'}</Badge>
                                    </div>
                                </div>
                                {g.description && (
                                    <p className="mt-3 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
                                        {g.description}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
