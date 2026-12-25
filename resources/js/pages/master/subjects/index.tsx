import { ConfirmDeleteDialog } from '@/components/confirm-delete-dialog';
import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { PaginatedData, type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Edit, Plus, Search, Trash2, UserPlus } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '#' },
    { title: 'Mata Pelajaran', href: '/master/subjects' },
];

interface Subject {
    id: number;
    code: string;
    name: string;
    category: string;
    kkm: number;
    sort_order: number;
    is_active: boolean;
    curriculum_id?: number;
}

interface Assignment {
    id: number;
    teacher: { id: number; name: string };
    subject: { id: number; code: string; name: string };
    classroom: { id: number; name: string };
}

export default function SubjectsIndex({
    subjects,
    assignments,
    curriculums,
    teachers,
    classrooms,
    filters,
}: {
    subjects: PaginatedData<Subject>;
    assignments: Assignment[];
    curriculums: { id: number; name: string }[];
    teachers: { id: number; name: string }[];
    classrooms: { id: number; name: string }[];
    filters: { search: string; category: string };
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [assignOpen, setAssignOpen] = useState(false);
    const [editing, setEditing] = useState<Subject | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);

    const { data, setData, post, put, processing, reset } = useForm({
        curriculum_id: String(curriculums[0]?.id ?? ''),
        code: '',
        name: '',
        category: 'Wajib',
        kkm: 75,
        sort_order: 1,
        is_active: true as boolean,
    });

    const assignForm = useForm({
        teacher_id: String(teachers[0]?.id ?? ''),
        subject_id: String(subjects.data[0]?.id ?? ''),
        classroom_id: String(classrooms[0]?.id ?? ''),
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        setModalOpen(true);
    };

    const openEdit = (s: Subject) => {
        setEditing(s);
        setData({
            curriculum_id: String(s.curriculum_id ?? ''),
            code: s.code,
            name: s.name,
            category: s.category,
            kkm: s.kkm,
            sort_order: s.sort_order,
            is_active: s.is_active,
        });
        setModalOpen(true);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editing) {
            put(`/master/subjects/${editing.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/master/subjects', { onSuccess: () => setModalOpen(false) });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Mata Pelajaran & Guru Pengampu" />
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Mata Pelajaran & Guru Pengampu</h1>
                        <p className="text-xs text-slate-500">Kelola mata pelajaran, KKM, dan penugasan guru per kelas</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" onClick={() => setAssignOpen(true)}>
                            <UserPlus className="mr-2 h-4 w-4" /> Tugaskan Guru Pengampu
                        </Button>
                        <Button onClick={openCreate} className="bg-blue-700 text-white hover:bg-blue-800">
                            <Plus className="mr-2 h-4 w-4" /> Tambah Mapel
                        </Button>
                    </div>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get('/master/subjects', { search }, { preserveState: true });
                    }}
                    className="flex max-w-sm gap-2"
                >
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari kode atau nama mapel..." />
                    <Button type="submit" variant="outline"><Search className="h-4 w-4" /></Button>
                </form>

                <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-4 py-3">Kode</th>
                                <th className="px-4 py-3">Mata Pelajaran</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3">KKM</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {subjects.data.map((s) => (
                                <tr key={s.id}>
                                    <td className="px-4 py-3 font-bold text-blue-700 dark:text-blue-400">{s.code}</td>
                                    <td className="px-4 py-3 font-medium">{s.name}</td>
                                    <td className="px-4 py-3"><Badge variant="outline">{s.category}</Badge></td>
                                    <td className="px-4 py-3 font-semibold">{s.kkm}</td>
                                    <td className="px-4 py-3 text-right">
                                        <Button size="sm" variant="ghost" onClick={() => openEdit(s)}><Edit className="h-4 w-4" /></Button>
                                        <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(s)}><Trash2 className="h-4 w-4" /></Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={subjects.links} />

                {/* Android Mobile Card List */}
                <div className="space-y-3 md:hidden">
                    {subjects.data.map((s) => (
                        <div key={s.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <span className="text-xs font-bold text-[#155EEF]">{s.code} • {s.category}</span>
                                    <p className="font-bold text-slate-900 dark:text-white">{s.name}</p>
                                    <p className="text-xs text-slate-500">KKM: {s.kkm}</p>
                                </div>
                                <div className="flex gap-1">
                                    <Button size="sm" variant="ghost" onClick={() => openEdit(s)}><Edit className="h-4 w-4" /></Button>
                                    <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(s)}><Trash2 className="h-4 w-4" /></Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Guru Pengampu List */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="mb-3 text-base font-bold">Penugasan Guru Pengampu (Semester Aktif)</h2>
                    <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                        {assignments.map((a) => (
                            <div key={a.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/60">
                                <div>
                                    <p className="font-semibold text-slate-900 dark:text-white">{a.subject?.name} ({a.classroom?.name})</p>
                                    <p className="text-slate-500">{a.teacher?.name}</p>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="text-rose-600"
                                    onClick={() => router.delete(`/master/subjects/assign/${a.id}`)}
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{editing ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}</DialogTitle></DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label>Kode Mapel</Label>
                                <Input value={data.code} onChange={(e) => setData('code', e.target.value)} required placeholder="MTK" />
                            </div>
                            <div className="space-y-1.5">
                                <Label>KKM</Label>
                                <Input type="number" value={data.kkm} onChange={(e) => setData('kkm', Number(e.target.value))} required />
                            </div>
                            <div className="col-span-2 space-y-1.5">
                                <Label>Nama Mata Pelajaran</Label>
                                <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Kategori</Label>
                                <select value={data.category} onChange={(e) => setData('category', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="Wajib">Wajib</option>
                                    <option value="Peminatan">Peminatan</option>
                                    <option value="Pilihan">Pilihan</option>
                                    <option value="Muatan Lokal">Muatan Lokal</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Urutan Rapor</Label>
                                <Input type="number" value={data.sort_order} onChange={(e) => setData('sort_order', Number(e.target.value))} />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={processing} className="bg-blue-700 text-white">Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Tugaskan Guru Pengampu</DialogTitle></DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            assignForm.post('/master/subjects/assign', { onSuccess: () => setAssignOpen(false) });
                        }}
                        className="space-y-4"
                    >
                        <div className="space-y-1.5">
                            <Label>Guru</Label>
                            <select value={assignForm.data.teacher_id} onChange={(e) => assignForm.setData('teacher_id', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Mata Pelajaran</Label>
                            <select value={assignForm.data.subject_id} onChange={(e) => assignForm.setData('subject_id', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                {subjects.data.map((s) => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Kelas</Label>
                            <select value={assignForm.data.classroom_id} onChange={(e) => assignForm.setData('classroom_id', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setAssignOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={assignForm.processing} className="bg-blue-700 text-white">Tugaskan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(v) => !v && setDeleteTarget(null)}
                onConfirm={() => deleteTarget && router.delete(`/master/subjects/${deleteTarget.id}`, { onSuccess: () => setDeleteTarget(null) })}
            />
        </AppLayout>
    );
}
