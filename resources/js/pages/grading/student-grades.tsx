import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Nilai Akademik', href: '/grades' }];

export default function StudentGrades({
    grades,
    activeSemester,
}: {
    grades: any[];
    activeSemester: { name: string } | null;
}) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Nilai Akademik" />
            <div className="space-y-5">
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
