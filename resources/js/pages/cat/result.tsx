import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Award, CheckCircle2, Home, Trophy } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Ujian CAT', href: '/cat' },
    { title: 'Hasil Ujian', href: '#' },
];

export default function CatResult({
    exam,
    attempt,
    correctCount,
    totalQuestions,
}: {
    exam: any;
    attempt: any;
    correctCount: number;
    totalQuestions: number;
}) {
    const passed = (attempt.score ?? 0) >= (exam.passing_score ?? 75);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Hasil CAT - ${exam.title}`} />

            <div className="mx-auto max-w-md space-y-4">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl ${passed ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                        <Trophy className="h-9 w-9" />
                    </div>

                    <Badge className={passed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}>
                        {passed ? 'TUNTAS (LULUS KKM)' : 'PERLU REMEDIAL'}
                    </Badge>

                    <h1 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{exam.title}</h1>
                    <p className="text-xs text-slate-500">{exam.subject?.name} • {exam.classroom?.name}</p>

                    <div className="my-5 rounded-2xl bg-gradient-to-br from-[#0B57D0] to-[#1D4ED8] p-5 text-white">
                        <p className="text-xs text-blue-100">Nilai Akhir CAT</p>
                        <p className="mt-1 text-4xl font-extrabold">{attempt.score ?? 0}</p>
                        <p className="mt-1 text-xs text-blue-100">
                            Benar: {correctCount} / {totalQuestions} soal • KKM: {exam.passing_score}
                        </p>
                    </div>

                    {attempt.synced_to_grade_at && (
                        <div className="mb-5 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>Nilai otomatis tersimpan ke komponen {exam.target_component_code?.toUpperCase()}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-2.5">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B57D0] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
                        >
                            <Home className="h-4 w-4" /> Kembali ke Beranda
                        </Link>
                        <Link
                            href="/grades"
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                        >
                            <Award className="h-4 w-4" /> Lihat Nilai
                        </Link>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
