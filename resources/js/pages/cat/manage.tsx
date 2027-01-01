import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, Clock, Copy, KeyRound, Play, Plus, RefreshCw, StopCircle, Trash2 } from 'lucide-react';
import { FormEventHandler, useEffect, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Ujian CAT', href: '/cat' },
    { title: 'Kelola Soal & Nilai', href: '#' },
];

export default function CatManage({
    exam,
}: {
    exam: any;
    components: { code: string; name: string; weight: number }[];
}) {
    const [qModalOpen, setQModalOpen] = useState(false);
    const [tokenSecondsLeft, setTokenSecondsLeft] = useState<number>(() => {
        if (!exam.token_expires_at) return 0;
        return Math.max(0, Math.floor((new Date(exam.token_expires_at).getTime() - Date.now()) / 1000));
    });

    useEffect(() => {
        if (!exam.token_expires_at) return;
        const calc = () => Math.max(0, Math.floor((new Date(exam.token_expires_at).getTime() - Date.now()) / 1000));
        setTokenSecondsLeft(calc());
        const t = setInterval(() => {
            const left = calc();
            setTokenSecondsLeft(left);
            if (left === 0) {
                router.reload({ only: ['exam'] });
            }
        }, 1000);
        return () => clearInterval(t);
    }, [exam.token_expires_at, exam.exam_token]);

    const formatTokenCountdown = (sec: number) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    const qForm = useForm({
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'A' as 'A' | 'B' | 'C' | 'D',
        points: 20,
    });

    const submitQuestion: FormEventHandler = (e) => {
        e.preventDefault();
        qForm.post(`/cat/${exam.id}/questions`, {
            onSuccess: () => {
                setQModalOpen(false);
                qForm.reset();
            },
        });
    };

    const setStatus = (status: 'draft' | 'published' | 'closed') => {
        router.put(`/cat/${exam.id}`, { status });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Kelola CAT - ${exam.title}`} />

            <div className="space-y-6">
                {/* Exam Header & Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <div>
                        <div className="flex items-center gap-2">
                            <Badge variant="outline">{exam.classroom?.name} • {exam.subject?.name}</Badge>
                            <Badge className={exam.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'}>
                                {exam.status.toUpperCase()}
                            </Badge>
                        </div>
                        <h1 className="mt-1.5 text-xl font-bold">{exam.title}</h1>
                        <p className="text-xs text-slate-500">
                            Durasi: {exam.duration_minutes} menit • Target Komponen Nilai: <strong>{exam.target_component_code.toUpperCase()}</strong>
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">
                                <KeyRound className="h-3.5 w-3.5" />
                                Token Ujian: <span className="font-mono tracking-widest">{exam.exam_token || '-'}</span>
                            </span>
                            {exam.token_expires_at && (
                                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 tabular-nums dark:bg-amber-950/50 dark:text-amber-200">
                                    <Clock className="h-3 w-3" />
                                    Reset dlm {formatTokenCountdown(tokenSecondsLeft)}
                                </span>
                            )}
                            {exam.exam_token && (
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 px-2 text-xs"
                                    onClick={() => navigator.clipboard?.writeText(exam.exam_token)}
                                >
                                    <Copy className="mr-1 h-3 w-3" /> Salin
                                </Button>
                            )}
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="h-7 px-2.5 text-xs"
                                onClick={() => router.post(`/cat/${exam.id}/regenerate-token`)}
                            >
                                <RefreshCw className="mr-1 h-3 w-3" /> Acak Token
                            </Button>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {exam.status !== 'published' && (
                            <Button onClick={() => setStatus('published')} className="bg-emerald-600 text-white hover:bg-emerald-700">
                                <Play className="mr-1.5 h-4 w-4" /> Publikasikan Ujian
                            </Button>
                        )}
                        {exam.status === 'published' && (
                            <Button variant="outline" onClick={() => setStatus('closed')} className="text-rose-600">
                                <StopCircle className="mr-1.5 h-4 w-4" /> Tutup Ujian
                            </Button>
                        )}
                        <Button variant="outline" onClick={() => router.post(`/cat/${exam.id}/sync-grades`)}>
                            <RefreshCw className="mr-1.5 h-4 w-4 text-[#0B57D0]" /> Sinkronkan ke Nilai Siswa
                        </Button>
                        <Button onClick={() => setQModalOpen(true)} className="bg-[#0B57D0] text-white">
                            <Plus className="mr-1.5 h-4 w-4" /> Tambah Soal
                        </Button>
                    </div>
                </div>

                {/* Questions List */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="mb-4 text-base font-bold">Daftar Soal ({exam.questions?.length ?? 0})</h2>
                    {(!exam.questions || exam.questions.length === 0) ? (
                        <p className="text-sm text-slate-500">Belum ada soal. Klik "Tambah Soal" untuk memulai.</p>
                    ) : (
                        <div className="space-y-3">
                            {exam.questions.map((q: any, idx: number) => (
                                <div key={q.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="text-sm font-semibold">
                                            {idx + 1}. {q.question_text} <span className="text-xs font-normal text-slate-400">({q.points} poin)</span>
                                        </p>
                                        <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => router.delete(`/cat/questions/${q.id}`)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="mt-2 grid gap-1.5 text-xs md:grid-cols-2">
                                        {(q.options ?? []).map((opt: any) => (
                                            <div
                                                key={opt.key}
                                                className={`rounded-lg border px-2.5 py-1.5 ${
                                                    opt.key === q.correct_option
                                                        ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                                                        : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                                                }`}
                                            >
                                                {opt.key}. {opt.text}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Student Results Table */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="mb-4 text-base font-bold">Hasil Ujian Siswa ({exam.attempts?.length ?? 0})</h2>
                    {(!exam.attempts || exam.attempts.length === 0) ? (
                        <p className="text-sm text-slate-500">Belum ada siswa yang mengerjakan ujian ini.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-slate-50 uppercase text-slate-500 dark:bg-slate-800/60">
                                    <tr>
                                        <th className="px-3 py-2.5">Siswa</th>
                                        <th className="px-3 py-2.5 text-center">Skor</th>
                                        <th className="px-3 py-2.5 text-center">Status</th>
                                        <th className="px-3 py-2.5 text-center">Sinkron Nilai</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {exam.attempts.map((att: any) => (
                                        <tr key={att.id}>
                                            <td className="px-3 py-2.5 font-semibold">{att.student?.name} ({att.student?.nis})</td>
                                            <td className="px-3 py-2.5 text-center text-sm font-bold text-[#0B57D0]">{att.score ?? '-'}</td>
                                            <td className="px-3 py-2.5 text-center"><Badge variant="outline">{att.status}</Badge></td>
                                            <td className="px-3 py-2.5 text-center">
                                                {att.synced_to_grade_at ? (
                                                    <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                                                        <CheckCircle2 className="h-3.5 w-3.5" /> Masuk Nilai
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-400">Belum</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <Dialog open={qModalOpen} onOpenChange={setQModalOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader><DialogTitle>Tambah Soal Pilihan Ganda</DialogTitle></DialogHeader>
                    <form onSubmit={submitQuestion} className="space-y-3">
                        <div className="space-y-1">
                            <Label>Pertanyaan</Label>
                            <textarea
                                rows={3}
                                required
                                value={qForm.data.question_text}
                                onChange={(e) => qForm.setData('question_text', e.target.value)}
                                className="w-full rounded-md border border-input bg-background p-2.5 text-sm"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                            <div><Label className="text-xs">Opsi A</Label><Input value={qForm.data.option_a} onChange={(e) => qForm.setData('option_a', e.target.value)} required /></div>
                            <div><Label className="text-xs">Opsi B</Label><Input value={qForm.data.option_b} onChange={(e) => qForm.setData('option_b', e.target.value)} required /></div>
                            <div><Label className="text-xs">Opsi C</Label><Input value={qForm.data.option_c} onChange={(e) => qForm.setData('option_c', e.target.value)} required /></div>
                            <div><Label className="text-xs">Opsi D</Label><Input value={qForm.data.option_d} onChange={(e) => qForm.setData('option_d', e.target.value)} required /></div>
                            <div>
                                <Label className="text-xs">Kunci Jawaban</Label>
                                <select value={qForm.data.correct_option} onChange={(e) => qForm.setData('correct_option', e.target.value as any)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="A">A</option>
                                    <option value="B">B</option>
                                    <option value="C">C</option>
                                    <option value="D">D</option>
                                </select>
                            </div>
                            <div>
                                <Label className="text-xs">Bobot Poin</Label>
                                <Input type="number" min={1} value={qForm.data.points} onChange={(e) => qForm.setData('points', Number(e.target.value))} required />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setQModalOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={qForm.processing} className="bg-[#0B57D0] text-white">Simpan Soal</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
