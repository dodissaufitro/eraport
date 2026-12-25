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
import { Edit, Plus, Search, Trash2 } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '#' },
    { title: 'Data Orang Tua', href: '/master/parents' },
];

interface ParentItem {
    id: number;
    nik?: string;
    name: string;
    gender: 'L' | 'P';
    phone?: string;
    email?: string;
    occupation?: string;
    address?: string;
    students: { id: number; nis: string; name: string }[];
}

export default function ParentsIndex({
    parents,
    students,
    filters,
}: {
    parents: PaginatedData<ParentItem>;
    students: { id: number; nis: string; name: string }[];
    filters: { search: string };
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<ParentItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<ParentItem | null>(null);

    const { data, setData, post, put, processing, reset } = useForm({
        nik: '',
        name: '',
        gender: 'L' as 'L' | 'P',
        phone: '',
        email: '',
        occupation: '',
        address: '',
        student_ids: [] as number[],
        relationship: 'ayah' as 'ayah' | 'ibu' | 'wali',
        create_account: true as boolean,
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        setModalOpen(true);
    };

    const openEdit = (p: ParentItem) => {
        setEditing(p);
        setData({
            nik: p.nik ?? '',
            name: p.name,
            gender: p.gender,
            phone: p.phone ?? '',
            email: p.email ?? '',
            occupation: p.occupation ?? '',
            address: p.address ?? '',
            student_ids: p.students.map((s) => s.id),
            relationship: 'ayah',
            create_account: false,
        });
        setModalOpen(true);
    };

    const toggleStudent = (id: number) => {
        setData(
            'student_ids',
            data.student_ids.includes(id) ? data.student_ids.filter((x) => x !== id) : [...data.student_ids, id],
        );
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editing) {
            put(`/master/parents/${editing.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/master/parents', { onSuccess: () => setModalOpen(false) });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Data Orang Tua" />
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Data Orang Tua / Wali</h1>
                        <p className="text-xs text-slate-500">Hubungkan akun orang tua dengan data siswa</p>
                    </div>
                    <Button onClick={openCreate} className="bg-blue-700 text-white hover:bg-blue-800">
                        <Plus className="mr-2 h-4 w-4" /> Tambah Orang Tua
                    </Button>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get('/master/parents', { search }, { preserveState: true });
                    }}
                    className="flex max-w-sm gap-2"
                >
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, email, telepon..." />
                    <Button type="submit" variant="outline"><Search className="h-4 w-4" /></Button>
                </form>

                <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-4 py-3">Nama</th>
                                <th className="px-4 py-3">Kontak</th>
                                <th className="px-4 py-3">Anak Terhubung</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {parents.data.map((p) => (
                                <tr key={p.id}>
                                    <td className="px-4 py-3">
                                        <p className="font-semibold">{p.name}</p>
                                        <p className="text-xs text-slate-500">{p.occupation || '-'}</p>
                                    </td>
                                    <td className="px-4 py-3 text-xs">
                                        <p>{p.email || '-'}</p>
                                        <p className="text-slate-500">{p.phone || '-'}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap gap-1">
                                            {p.students.map((s) => (
                                                <Badge key={s.id} variant="outline">{s.name}</Badge>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button size="sm" variant="ghost" onClick={() => openEdit(p)}><Edit className="h-4 w-4" /></Button>
                                        <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(p)}><Trash2 className="h-4 w-4" /></Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={parents.links} />

                {/* Android Mobile Card List */}
                <div className="space-y-3 md:hidden">
                    {parents.data.map((p) => (
                        <div key={p.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <p className="font-bold text-slate-900 dark:text-white">{p.name}</p>
                            <p className="text-xs text-slate-500">{p.email || '-'} • {p.phone || '-'}</p>
                            <div className="mt-2 flex flex-wrap gap-1">
                                {p.students.map((s) => <Badge key={s.id} variant="outline">{s.name}</Badge>)}
                            </div>
                            <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                                <Button size="sm" variant="outline" onClick={() => openEdit(p)}><Edit className="mr-1 h-3.5 w-3.5" /> Edit</Button>
                                <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(p)}><Trash2 className="h-3.5 w-3.5" /></Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader><DialogTitle>{editing ? 'Edit Orang Tua' : 'Tambah Orang Tua'}</DialogTitle></DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2 space-y-1.5">
                                <Label>Nama Lengkap</Label>
                                <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Email</Label>
                                <Input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Telepon</Label>
                                <Input value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Pekerjaan</Label>
                                <Input value={data.occupation} onChange={(e) => setData('occupation', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Hubungan</Label>
                                <select value={data.relationship} onChange={(e) => setData('relationship', e.target.value as any)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="ayah">Ayah</option>
                                    <option value="ibu">Ibu</option>
                                    <option value="wali">Wali</option>
                                </select>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label>Hubungkan dengan Siswa</Label>
                            <div className="max-h-36 space-y-1 overflow-y-auto rounded-lg border p-2">
                                {students.map((s) => (
                                    <label key={s.id} className="flex items-center gap-2 text-xs">
                                        <input type="checkbox" checked={data.student_ids.includes(s.id)} onChange={() => toggleStudent(s.id)} />
                                        <span>{s.nis} - {s.name}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={processing} className="bg-blue-700 text-white">Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(v) => !v && setDeleteTarget(null)}
                onConfirm={() => deleteTarget && router.delete(`/master/parents/${deleteTarget.id}`, { onSuccess: () => setDeleteTarget(null) })}
            />
        </AppLayout>
    );
}
