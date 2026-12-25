import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { MessageSquarePlus, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Wali Kelas & Ekskul', href: '/homeroom' }];

export default function HomeroomIndex({
    classrooms,
    selectedClassroomId,
    students,
    subjects,
    gradeMatrix,
    notesByStudent,
    extrasByStudent,
    extracurriculars,
}: {
    classrooms: { id: number; name: string }[];
    selectedClassroomId: number;
    students: { id: number; nis: string; name: string }[];
    subjects: { id: number; code: string; name: string; kkm: number }[];
    gradeMatrix: Record<number, Record<number, { final_score: number | null; predicate: string | null }>>;
    notesByStudent: Record<number, { id: number; note_type: string; content: string }[]>;
    extrasByStudent: Record<number, { id: number; grade: string; description: string; extracurricular: { name: string } }[]>;
    extracurriculars: { id: number; name: string }[];
}) {
    const [noteStudent, setNoteStudent] = useState<{ id: number; name: string } | null>(null);
    const [extraStudent, setExtraStudent] = useState<{ id: number; name: string } | null>(null);

    const noteForm = useForm({
        student_id: 0,
        classroom_id: selectedClassroomId,
        note_type: 'wali_kelas',
        content: '',
    });

    const extraForm = useForm({
        student_id: 0,
        classroom_id: selectedClassroomId,
        extracurricular_id: extracurriculars[0]?.id ?? 0,
        grade: 'Baik',
        description: '',
    });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Wali Kelas & Ekstrakurikuler" />
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Panel Wali Kelas</h1>
                        <p className="text-xs text-slate-500">Rekap nilai seluruh mata pelajaran, catatan wali kelas, dan nilai ekstrakurikuler</p>
                    </div>
                    <select
                        value={selectedClassroomId}
                        onChange={(e) => router.get('/homeroom', { classroom_id: e.target.value })}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>

                {/* Rekap Nilai Matrix (Desktop) */}
                <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 uppercase text-slate-500 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-3 py-3">Siswa</th>
                                {subjects.map((s) => (
                                    <th key={s.id} className="px-2 py-3 text-center" title={s.name}>{s.code}</th>
                                ))}
                                <th className="px-3 py-3">Ekstrakurikuler</th>
                                <th className="px-3 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {students.map((st) => {
                                const stExtras = extrasByStudent[st.id] ?? [];
                                const stNotes = notesByStudent[st.id] ?? [];
                                const waliNote = stNotes.find((n) => n.note_type === 'wali_kelas');

                                return (
                                    <tr key={st.id}>
                                        <td className="px-3 py-3">
                                            <p className="font-semibold text-slate-900 dark:text-white">{st.name}</p>
                                            <p className="text-[11px] text-slate-500">NIS: {st.nis}</p>
                                            {waliNote && <p className="mt-1 line-clamp-1 text-[11px] text-blue-600">“{waliNote.content}”</p>}
                                        </td>
                                        {subjects.map((s) => {
                                            const cell = gradeMatrix[st.id]?.[s.id];
                                            return (
                                                <td key={s.id} className="px-2 py-3 text-center font-semibold">
                                                    {cell?.final_score ?? '-'}
                                                </td>
                                            );
                                        })}
                                        <td className="px-3 py-3">
                                            <div className="flex flex-wrap gap-1">
                                                {stExtras.map((ex) => (
                                                    <Badge key={ex.id} variant="outline" className="gap-1">
                                                        {ex.extracurricular?.name}: {ex.grade}
                                                        <button
                                                            type="button"
                                                            onClick={() => router.delete(`/homeroom/extracurriculars/${ex.id}`)}
                                                            className="text-rose-500 hover:text-rose-700"
                                                        >
                                                            <Trash2 className="h-3 w-3" />
                                                        </button>
                                                    </Badge>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-3 py-3 text-right">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        setNoteStudent(st);
                                                        noteForm.setData({
                                                            student_id: st.id,
                                                            classroom_id: selectedClassroomId,
                                                            note_type: 'wali_kelas',
                                                            content: waliNote?.content ?? '',
                                                        });
                                                    }}
                                                >
                                                    <MessageSquarePlus className="mr-1 h-3.5 w-3.5" /> Catatan
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => {
                                                        setExtraStudent(st);
                                                        extraForm.setData({
                                                            student_id: st.id,
                                                            classroom_id: selectedClassroomId,
                                                            extracurricular_id: extracurriculars[0]?.id ?? 0,
                                                            grade: 'Baik',
                                                            description: '',
                                                        });
                                                    }}
                                                >
                                                    <Sparkles className="mr-1 h-3.5 w-3.5" /> Ekskul
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Android Mobile Card View */}
                <div className="space-y-3 md:hidden">
                    {students.map((st) => {
                        const stExtras = extrasByStudent[st.id] ?? [];
                        const stNotes = notesByStudent[st.id] ?? [];
                        const waliNote = stNotes.find((n) => n.note_type === 'wali_kelas');
                        return (
                            <div key={st.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="mb-2 flex items-start justify-between">
                                    <div>
                                        <p className="font-bold text-slate-900 dark:text-white">{st.name}</p>
                                        <p className="text-xs text-slate-500">NIS: {st.nis}</p>
                                    </div>
                                    <div className="flex gap-1.5">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                setNoteStudent(st);
                                                noteForm.setData({
                                                    student_id: st.id,
                                                    classroom_id: selectedClassroomId,
                                                    note_type: 'wali_kelas',
                                                    content: waliNote?.content ?? '',
                                                });
                                            }}
                                        >
                                            <MessageSquarePlus className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                setExtraStudent(st);
                                                extraForm.setData({
                                                    student_id: st.id,
                                                    classroom_id: selectedClassroomId,
                                                    extracurricular_id: extracurriculars[0]?.id ?? 0,
                                                    grade: 'Baik',
                                                    description: '',
                                                });
                                            }}
                                        >
                                            <Sparkles className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-50 p-2 text-[11px] dark:bg-slate-800/60">
                                    {subjects.map((s) => (
                                        <div key={s.id} className="flex justify-between px-1">
                                            <span className="text-slate-500">{s.code}</span>
                                            <span className="font-bold">{gradeMatrix[st.id]?.[s.id]?.final_score ?? '-'}</span>
                                        </div>
                                    ))}
                                </div>
                                {stExtras.length > 0 && (
                                    <div className="mt-2 flex flex-wrap gap-1">
                                        {stExtras.map((ex) => (
                                            <Badge key={ex.id} variant="outline" className="text-[10px]">
                                                {ex.extracurricular?.name}: {ex.grade}
                                            </Badge>
                                        ))}
                                    </div>
                                )}
                                {waliNote && <p className="mt-2 text-xs text-[#155EEF]">“{waliNote.content}”</p>}
                            </div>
                        );
                    })}
                </div>
            </div>

            <Dialog open={Boolean(noteStudent)} onOpenChange={(v) => !v && setNoteStudent(null)}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Catatan Wali Kelas - {noteStudent?.name}</DialogTitle></DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            noteForm.post('/homeroom/notes', { onSuccess: () => setNoteStudent(null) });
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Isi Catatan</Label>
                            <textarea
                                rows={4}
                                required
                                value={noteForm.data.content}
                                onChange={(e) => noteForm.setData('content', e.target.value)}
                                className="w-full rounded-md border border-input bg-background p-3 text-sm"
                                placeholder="Tuliskan catatan perkembangan sikap dan akademik siswa..."
                            />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setNoteStudent(null)}>Batal</Button>
                            <Button type="submit" disabled={noteForm.processing} className="bg-blue-700 text-white">Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={Boolean(extraStudent)} onOpenChange={(v) => !v && setExtraStudent(null)}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Nilai Ekstrakurikuler - {extraStudent?.name}</DialogTitle></DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            extraForm.post('/homeroom/extracurriculars', { onSuccess: () => setExtraStudent(null) });
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Ekstrakurikuler</Label>
                            <select
                                value={extraForm.data.extracurricular_id}
                                onChange={(e) => extraForm.setData('extracurricular_id', Number(e.target.value))}
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                {extracurriculars.map((ex) => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Predikat</Label>
                            <select
                                value={extraForm.data.grade}
                                onChange={(e) => extraForm.setData('grade', e.target.value)}
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                            >
                                <option value="Sangat Baik">Sangat Baik</option>
                                <option value="Baik">Baik</option>
                                <option value="Cukup">Cukup</option>
                                <option value="Kurang">Kurang</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Deskripsi</Label>
                            <Input value={extraForm.data.description} onChange={(e) => extraForm.setData('description', e.target.value)} placeholder="Aktif dan berprestasi..." />
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setExtraStudent(null)}>Batal</Button>
                            <Button type="submit" disabled={extraForm.processing} className="bg-blue-700 text-white">Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
