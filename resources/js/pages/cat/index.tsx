import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { PaginatedData, type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { CheckCircle2, Clock, FileCheck2, KeyRound, MonitorPlay, Plus, Settings2, Trash2 } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Ujian CAT', href: '/cat' }];

interface CatExam {
    id: number;
    title: string;
    description?: string;
    exam_token?: string;
    token_expires_at?: string;
    target_component_code: string;
    duration_minutes: number;
    passing_score: number;
    auto_sync_to_grade: boolean;
    status: 'draft' | 'published' | 'closed';
    questions_count: number;
    attempts_count: number;
    subject?: { id: number; code: string; name: string };
    classroom?: { id: number; name: string };
}

export default function CatIndex({
    exams,
    classrooms,
    subjects,
    components,
    activeSemester,
}: {
    exams: PaginatedData<CatExam>;
    classrooms: { id: number; name: string }[];
    subjects: { id: number; code: string; name: string; kkm: number }[];
    components: { code: string; name: string; weight: number }[];
    activeSemester: { id: number; name: string } | null;
}) {
    const [modalOpen, setModalOpen] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<CatExam | null>(null);

    const { data, setData, post, processing, reset } = useForm({
        title: '',
        description: '',
        exam_token: '',
        subject_id: String(subjects[0]?.id ?? ''),
        classroom_id: String(classrooms[0]?.id ?? ''),
        target_component_code: components.find((c) => c.code === 'ujian')?.code ?? components[0]?.code ?? 'ujian',
        duration_minutes: 60,
        passing_score: 75,
        shuffle_questions: true as boolean,
        show_result_to_student: true as boolean,
        auto_sync_to_grade: true as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/cat', {
            onSuccess: () => {
                setModalOpen(false);
                reset();
            },
        });
    };

    const statusBadge = (status: string) => {
        if (status === 'published') return 'bg-emerald-100 text-emerald-800';
        if (status === 'closed') return 'bg-rose-100 text-rose-800';
        return 'bg-slate-100 text-slate-700';
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manajemen Ujian CAT" />
            <div className="-mx-4 -mt-4 min-h-[calc(100vh-7rem)] bg-[#0B57D0] md:mx-0 md:mt-0 md:min-h-0 md:bg-transparent">
                <div className="min-h-[calc(100vh-7rem)] space-y-4 rounded-t-[24px] bg-[#F4F7FC] px-4 pt-4 pb-6 md:min-h-0 md:space-y-5 md:rounded-none md:bg-transparent md:p-0 dark:bg-slate-950">
                    {/* Desktop Header */}
                    <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Ujian Berbasis Komputer (CAT)</h1>
                            <p className="text-xs text-slate-500">
                                Semester {activeSemester?.name ?? '-'} • Nilai ujian CAT otomatis masuk ke komponen nilai siswa
                            </p>
                        </div>
                        <Button onClick={() => setModalOpen(true)} className="bg-blue-700 text-white hover:bg-blue-800">
                            <Plus className="mr-2 h-4 w-4" /> Buat Ujian CAT
                        </Button>
                    </div>

                    {/* Mobile Top Action */}
                    <div className="flex items-center justify-between gap-2 md:hidden">
                        <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Semester {activeSemester?.name ?? '-'}
                        </span>
                        <Button onClick={() => setModalOpen(true)} className="h-9 rounded-xl bg-[#0B57D0] px-3.5 text-xs font-bold text-white">
                            <Plus className="mr-1 h-4 w-4" /> Buat Ujian CAT
                        </Button>
                    </div>

                    {/* Exam Cards Grid */}
                    {exams.data.length === 0 ? (
                        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-xs dark:bg-slate-900">
                            Belum ada ujian CAT. Klik "Buat Ujian CAT" untuk membuat ujian baru.
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {exams.data.map((exam) => (
                                <div key={exam.id} className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_2px_12px_rgba(15,41,74,0.06)] dark:border-slate-800 dark:bg-slate-900">
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0B57D0] dark:bg-blue-950/60">
                                                    <MonitorPlay className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <span className="text-[11px] font-bold text-[#0B57D0]">
                                                        {exam.classroom?.name} • {exam.subject?.code}
                                                    </span>
                                                    <h2 className="text-sm font-bold text-slate-900 dark:text-white">{exam.title}</h2>
                                                </div>
                                            </div>
                                            <Badge className={statusBadge(exam.status)}>{exam.status.toUpperCase()}</Badge>
                                        </div>

                                        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                                            <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {exam.duration_minutes} menit</span>
                                            <span className="flex items-center gap-1"><FileCheck2 className="h-3.5 w-3.5" /> {exam.questions_count} soal</span>
                                            <span className="flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> {exam.attempts_count} peserta</span>
                                        </div>

                                        {exam.exam_token && (
                                            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
                                                <span className="flex items-center gap-1.5">
                                                    <KeyRound className="h-3.5 w-3.5" />
                                                    Token: <strong className="font-mono tracking-wider">{exam.exam_token}</strong>
                                                </span>
                                                <span className="text-[10px] font-normal text-indigo-600 dark:text-indigo-300">Reset /10 mnt</span>
                                            </div>
                                        )}

                                        {exam.auto_sync_to_grade && (
                                            <p className="mt-2.5 inline-block rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                                                Auto-sync ke komponen: {exam.target_component_code.toUpperCase()}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                                        <Link
                                            href={`/cat/${exam.id}/manage`}
                                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0B57D0] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                                        >
                                            <Settings2 className="h-3.5 w-3.5" /> Kelola Soal & Nilai
                                        </Link>
                                        <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(exam)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <Pagination links={exams.links} />
                </div>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader><DialogTitle>Buat Ujian CAT Baru</DialogTitle></DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Judul Ujian</Label>
                            <Input value={data.title} onChange={(e) => setData('title', e.target.value)} required placeholder="Contoh: Ujian Akhir Semester Matematika" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label>Kelas</Label>
                                <select value={data.classroom_id} onChange={(e) => setData('classroom_id', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Mata Pelajaran</Label>
                                <select value={data.subject_id} onChange={(e) => setData('subject_id', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Masuk ke Komponen Nilai</Label>
                                <select value={data.target_component_code} onChange={(e) => setData('target_component_code', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    {components.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.weight}%)</option>)}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Durasi (Menit)</Label>
                                <Input type="number" min={5} max={300} value={data.duration_minutes} onChange={(e) => setData('duration_minutes', Number(e.target.value))} required />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Token Ujian (Opsional, otomatis dibuat jika kosong)</Label>
                            <Input
                                value={data.exam_token}
                                onChange={(e) => setData('exam_token', e.target.value.toUpperCase())}
                                maxLength={12}
                                placeholder="Contoh: MTK101"
                                className="font-mono uppercase"
                            />
                        </div>
                        <label className="flex items-center gap-2 text-xs">
                            <input type="checkbox" checked={data.auto_sync_to_grade} onChange={(e) => setData('auto_sync_to_grade', e.target.checked)} />
                            <span>Otomatis masukkan nilai CAT ke nilai akademik siswa saat selesai ujian</span>
                        </label>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={processing} className="bg-[#0B57D0] text-white">Simpan & Tambah Soal</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(v) => !v && setDeleteTarget(null)}
                onConfirm={() => deleteTarget && router.delete(`/cat/${deleteTarget.id}`, { onSuccess: () => setDeleteTarget(null) })}
            />
        </AppLayout>
    );
}
