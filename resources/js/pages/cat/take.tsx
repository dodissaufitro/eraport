import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Head, router } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Clock, KeyRound, Lock, Send } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';

export default function CatTake({
    exam,
    questions,
    answers: initialAnswers,
    remainingSeconds: initialRemaining,
}: {
    exam: any;
    attempt: any;
    questions: { id: number; question_text: string; options: { key: string; text: string }[]; points: number }[];
    answers: Record<number, string>;
    remainingSeconds: number;
}) {
    const [currentIdx, setCurrentIdx] = useState(0);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>(initialAnswers ?? {});
    const [secondsLeft, setSecondsLeft] = useState<number>(Math.max(0, Math.floor(initialRemaining)));
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [isLocked, setIsLocked] = useState(false);
    const [unlockToken, setUnlockToken] = useState('');
    const [unlockError, setUnlockError] = useState('');
    const [unlocking, setUnlocking] = useState(false);

    const getCsrfHeaders = () => {
        const metaToken = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
        const xsrfCookie = document.cookie
            .split('; ')
            .find((row) => row.startsWith('XSRF-TOKEN='))
            ?.split('=')[1];
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        };
        if (metaToken) {
            headers['X-CSRF-TOKEN'] = metaToken;
        }
        if (xsrfCookie) {
            headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfCookie);
        }
        return headers;
    };

    useEffect(() => {
        const triggerLock = () => {
            setIsLocked(true);
            setUnlockToken('');
            setUnlockError('');
            fetch(`/cat/${exam.id}/lock`, {
                method: 'POST',
                keepalive: true,
                credentials: 'same-origin',
                headers: getCsrfHeaders(),
            }).catch(() => {});
        };

        const onVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                triggerLock();
            }
        };

        const onPageHide = () => {
            triggerLock();
        };

        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', onPageHide);
        return () => {
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('pagehide', onPageHide);
        };
    }, [exam.id]);

    const handleUnlock = async (e: FormEvent) => {
        e.preventDefault();
        if (unlocking) return;
        setUnlocking(true);
        setUnlockError('');
        try {
            const res = await fetch(`/cat/${exam.id}/unlock`, {
                method: 'POST',
                credentials: 'same-origin',
                headers: getCsrfHeaders(),
                body: JSON.stringify({ exam_token: unlockToken }),
            });
            const json = await res.json();
            if (!res.ok) {
                setUnlockError(json.message || 'Token ujian tidak valid.');
            } else {
                setIsLocked(false);
                setUnlockToken('');
            }
        } catch {
            setUnlockError('Gagal memverifikasi token. Periksa koneksi internet Anda.');
        } finally {
            setUnlocking(false);
        }
    };

    useEffect(() => {
        if (secondsLeft <= 0) {
            handleSubmit();
            return;
        }
        const timer = setInterval(() => {
            setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [secondsLeft === 0]);

    const formatTime = (sec: number) => {
        const clean = Math.max(0, Math.floor(sec));
        const m = Math.floor(clean / 60);
        const s = clean % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    const currentQ = questions[currentIdx];

    const selectOption = async (questionId: number, optionKey: string) => {
        setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionKey }));
        await fetch(`/cat/${exam.id}/answer`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: getCsrfHeaders(),
            body: JSON.stringify({ question_id: questionId, selected_option: optionKey }),
        }).catch(() => {});
    };

    const handleSubmit = () => {
        if (submitting) return;
        setSubmitting(true);
        router.post(
            `/cat/${exam.id}/submit`,
            { answers: selectedAnswers },
            { onFinish: () => setSubmitting(false) },
        );
    };

    if (!currentQ) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F4F7FC] p-4 dark:bg-slate-950">
                <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-xs dark:bg-slate-900">
                    Soal belum tersedia.
                </div>
            </div>
        );
    }

    const answeredCount = Object.keys(selectedAnswers).length;

    return (
        <div className="min-h-screen bg-[#F4F7FC] pt-[env(safe-area-inset-top)] pb-[max(1.5rem,env(safe-area-inset-bottom))] dark:bg-slate-950">
            <Head title={`Ujian CAT - ${exam.title}`} />

            {/* Locked Exam Top Bar (no back button / no menu) */}
            <header className="sticky top-0 z-20 bg-[#0B57D0] px-4 py-3 text-white shadow-sm">
                <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-100">
                            <Lock className="h-3 w-3 shrink-0" />
                            <span>Mode Ujian CAT • {exam.subject?.name} • {exam.classroom?.name}</span>
                        </div>
                        <p className="truncate text-sm font-bold">{exam.title}</p>
                    </div>
                    <div className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-extrabold tabular-nums ${secondsLeft < 120 ? 'bg-rose-600' : 'bg-white/20'}`}>
                        <Clock className="h-4 w-4" />
                        <span>{formatTime(secondsLeft)}</span>
                    </div>
                </div>
            </header>

            <main className="mx-auto max-w-3xl space-y-4 px-4 pt-4">

                {/* Question Number Navigator */}
                <div className="flex flex-wrap gap-1.5 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
                    {questions.map((q, idx) => {
                        const isAnswered = Boolean(selectedAnswers[q.id]);
                        const isCurrent = idx === currentIdx;
                        return (
                            <button
                                key={q.id}
                                type="button"
                                onClick={() => setCurrentIdx(idx)}
                                className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition ${
                                    isCurrent
                                        ? 'bg-[#0B57D0] text-white ring-2 ring-blue-300'
                                        : isAnswered
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                }`}
                            >
                                {idx + 1}
                            </button>
                        );
                    })}
                </div>

                {/* Question Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
                        <span className="font-bold text-[#0B57D0]">Soal {currentIdx + 1} dari {questions.length}</span>
                        <span>{currentQ.points} poin</span>
                    </div>
                    <p className="text-base leading-relaxed font-semibold text-slate-900 dark:text-white">
                        {currentQ.question_text}
                    </p>

                    <div className="mt-5 space-y-2.5">
                        {currentQ.options.map((opt) => {
                            const selected = selectedAnswers[currentQ.id] === opt.key;
                            return (
                                <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() => selectOption(currentQ.id, opt.key)}
                                    className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                                        selected
                                            ? 'border-[#0B57D0] bg-blue-50/80 font-semibold text-[#0B57D0] dark:border-blue-500 dark:bg-blue-950/50 dark:text-blue-200'
                                            : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60'
                                    }`}
                                >
                                    <span
                                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                            selected ? 'bg-[#0B57D0] text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                                        }`}
                                    >
                                        {opt.key}
                                    </span>
                                    <span className="flex-1">{opt.text}</span>
                                    {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0B57D0]" />}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Navigation Footer */}
                <div className="flex items-center justify-between gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={currentIdx === 0}
                        onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    >
                        <ChevronLeft className="mr-1 h-4 w-4" /> Sebelumnya
                    </Button>

                    {currentIdx < questions.length - 1 ? (
                        <Button type="button" onClick={() => setCurrentIdx((i) => i + 1)} className="bg-[#0B57D0] text-white">
                            Berikutnya <ChevronRight className="ml-1 h-4 w-4" />
                        </Button>
                    ) : (
                        <Button type="button" onClick={() => setConfirmOpen(true)} className="bg-emerald-600 text-white hover:bg-emerald-700">
                            <Send className="mr-1.5 h-4 w-4" /> Selesai & Kumpulkan
                        </Button>
                    )}
                </div>
            </main>

            <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Kumpulkan Ujian CAT?</DialogTitle>
                        <DialogDescription>
                            Anda telah menjawab {answeredCount} dari {questions.length} soal. Nilai akan langsung dihitung dan masuk ke nilai akademik Anda.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" onClick={() => setConfirmOpen(false)}>Cek Lagi</Button>
                        <Button type="button" disabled={submitting} onClick={handleSubmit} className="bg-emerald-600 text-white hover:bg-emerald-700">
                            {submitting ? 'Mengumpulkan...' : 'Ya, Kumpulkan Sekarang'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Fullscreen Re-Auth Lock Overlay when app minimized or left */}
            {isLocked && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md">
                    <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl dark:bg-slate-900">
                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60">
                            <AlertTriangle className="h-7 w-7" />
                        </div>
                        <h2 className="text-center text-lg font-bold text-slate-900 dark:text-white">Ujian Terkunci</h2>
                        <p className="mt-1.5 text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                            Anda terdeteksi keluar dari aplikasi atau meminimalkan layar ujian. Masukkan kembali token ujian dari pengawas untuk melanjutkan.
                        </p>

                        <form onSubmit={handleUnlock} className="mt-5 space-y-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="unlock_token" className="flex items-center gap-1.5 text-xs">
                                    <KeyRound className="h-3.5 w-3.5 text-[#0B57D0]" /> Token Ujian
                                </Label>
                                <Input
                                    id="unlock_token"
                                    value={unlockToken}
                                    onChange={(e) => setUnlockToken(e.target.value.toUpperCase())}
                                    placeholder="Masukkan kode token..."
                                    className="h-11 text-center font-mono text-base font-bold tracking-widest uppercase"
                                    autoFocus
                                    required
                                />
                                {unlockError && (
                                    <p className="text-xs font-medium text-rose-600">{unlockError}</p>
                                )}
                            </div>
                            <Button type="submit" disabled={unlocking} className="h-11 w-full rounded-xl bg-[#0B57D0] text-sm font-bold text-white hover:bg-blue-700">
                                {unlocking ? 'Memverifikasi...' : 'Buka Kunci & Lanjutkan'}
                            </Button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
