import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { CheckCircle2, Clock, FileCheck2, KeyRound, MonitorPlay, Play } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Ujian CAT', href: '/cat' }];

export default function CatStudentIndex({
    exams,
    activeSemester,
}: {
    exams: any[];
    activeSemester: { name: string } | null;
}) {
    const [selectedExam, setSelectedExam] = useState<any | null>(null);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        exam_token: '',
    });

    const handleEnterClick = (exam: any) => {
        if (exam.requires_token) {
            clearErrors();
            setData('exam_token', '');
            setSelectedExam(exam);
            return;
        }
        post(`/cat/${exam.id}/start`);
    };

    const submitToken: FormEventHandler = (e) => {
        e.preventDefault();
        if (!selectedExam) return;
        post(`/cat/${selectedExam.id}/start`, {
            onSuccess: () => {
                setSelectedExam(null);
                reset();
            },
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ujian CAT Siswa" />
            <div className="-mx-4 -mt-4 min-h-[calc(100vh-7rem)] bg-[#0B57D0] md:mx-0 md:mt-0 md:min-h-0 md:bg-transparent">
                <div className="min-h-[calc(100vh-7rem)] space-y-4 rounded-t-[24px] bg-[#F4F7FC] px-4 pt-4 pb-6 md:min-h-0 md:space-y-5 md:rounded-none md:bg-transparent md:p-0 dark:bg-slate-950">
                    <div className="hidden md:block">
                        <h1 className="text-xl font-bold">Ujian Berbasis Komputer (CAT)</h1>
                        <p className="text-xs text-slate-500">Semester {activeSemester?.name ?? '-'} • Masukkan token ujian dari pengawas untuk mulai mengerjakan</p>
                    </div>

                    {exams.length === 0 ? (
                        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-xs dark:bg-slate-900">
                            Belum ada ujian CAT yang tersedia untuk kelas Anda saat ini.
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {exams.map((exam) => {
                                const done = exam.attempt && exam.attempt.status !== 'in_progress';
                                const inProgress = exam.attempt && exam.attempt.status === 'in_progress';

                                return (
                                    <div key={exam.id} className="rounded-2xl bg-white p-4 shadow-[0_2px_12px_rgba(15,41,74,0.06)] dark:bg-slate-900">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B57D0] text-white">
                                                    <MonitorPlay className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <span className="text-[11px] font-bold text-[#0B57D0]">
                                                        {exam.subject?.name} • {exam.classroom?.name}
                                                    </span>
                                                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">{exam.title}</h2>
                                                </div>
                                            </div>
                                            {done ? (
                                                <Badge className="bg-emerald-100 text-emerald-800">Selesai</Badge>
                                            ) : inProgress ? (
                                                <Badge className="bg-amber-100 text-amber-800">Berlangsung</Badge>
                                            ) : (
                                                <Badge className="bg-blue-100 text-blue-800">Tersedia</Badge>
                                            )}
                                        </div>

                                        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {exam.duration_minutes} menit</span>
                                            <span className="flex items-center gap-1"><FileCheck2 className="h-3.5 w-3.5" /> {exam.questions_count} soal</span>
                                            {exam.requires_token && !done && (
                                                <span className="flex items-center gap-1 text-indigo-600 font-medium">
                                                    <KeyRound className="h-3.5 w-3.5" /> Wajib Token
                                                </span>
                                            )}
                                        </div>

                                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                                            {done ? (
                                                <>
                                                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                                                        <CheckCircle2 className="h-4 w-4" />
                                                        Nilai: {exam.attempt.score ?? '-'}
                                                    </div>
                                                    <Link
                                                        href={`/cat/${exam.id}/result`}
                                                        className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold hover:bg-slate-50"
                                                    >
                                                        Lihat Hasil
                                                    </Link>
                                                </>
                                            ) : (
                                                <Button
                                                    onClick={() => handleEnterClick(exam)}
                                                    className="w-full rounded-xl bg-[#0B57D0] text-xs font-bold text-white hover:bg-blue-700"
                                                >
                                                    <Play className="mr-1.5 h-4 w-4" />
                                                    {inProgress ? 'Lanjutkan Ujian' : 'Mulai Ujian CAT'}
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            <Dialog open={Boolean(selectedExam)} onOpenChange={(open) => !open && setSelectedExam(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <KeyRound className="h-5 w-5 text-[#0B57D0]" />
                            Masukkan Token Ujian
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitToken} className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            <p className="font-bold text-slate-900 dark:text-white">{selectedExam?.title}</p>
                            <p className="mt-0.5">{selectedExam?.subject?.name} • {selectedExam?.duration_minutes} menit</p>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="exam_token">Token Ujian</Label>
                            <Input
                                id="exam_token"
                                value={data.exam_token}
                                onChange={(e) => setData('exam_token', e.target.value.toUpperCase())}
                                placeholder="Masukkan kode token..."
                                className="h-11 text-center font-mono text-base font-bold tracking-widest uppercase"
                                autoFocus
                                required
                            />
                            {errors.exam_token && (
                                <p className="text-xs font-medium text-rose-600">{errors.exam_token}</p>
                            )}
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setSelectedExam(null)}>
                                Batal
                            </Button>
                            <Button type="submit" disabled={processing} className="bg-[#0B57D0] text-white hover:bg-blue-700">
                                {processing ? 'Memverifikasi...' : 'Masuk Ujian'}
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
