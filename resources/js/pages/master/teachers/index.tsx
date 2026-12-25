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
import { Download, Edit, Plus, Search, Trash2, Upload } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '#' },
    { title: 'Data Guru', href: '/master/teachers' },
];

interface Teacher {
    id: number;
    nip?: string;
    nuptk?: string;
    name: string;
    gender: 'L' | 'P';
    phone?: string;
    email?: string;
    education?: string;
    employment_status: string;
    is_active: boolean;
}

export default function TeachersIndex({
    teachers,
    filters,
}: {
    teachers: PaginatedData<Teacher>;
    filters: { search: string; status: string };
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const [editing, setEditing] = useState<Teacher | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Teacher | null>(null);

    const { data, setData, post, put, processing, reset } = useForm({
        nip: '',
        nuptk: '',
        name: '',
        gender: 'L' as 'L' | 'P',
        phone: '',
        email: '',
        education: 'S1 Pendidikan',
        employment_status: 'PNS',
        is_active: true as boolean,
        create_account: true as boolean,
    });

    const importForm = useForm({ file: null as File | null });

    const openCreate = () => {
        setEditing(null);
        reset();
        setModalOpen(true);
    };

    const openEdit = (t: Teacher) => {
        setEditing(t);
        setData({
            nip: t.nip ?? '',
            nuptk: t.nuptk ?? '',
            name: t.name,
            gender: t.gender,
            phone: t.phone ?? '',
            email: t.email ?? '',
            education: t.education ?? '',
            employment_status: t.employment_status,
            is_active: t.is_active,
            create_account: false,
        });
        setModalOpen(true);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editing) {
            put(`/master/teachers/${editing.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/master/teachers', { onSuccess: () => setModalOpen(false) });
        }
    };

    const submitImport: FormEventHandler = (e) => {
        e.preventDefault();
        importForm.post('/master/teachers/import', {
            forceFormData: true,
            onSuccess: () => setImportOpen(false),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Data Guru" />
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Data Guru</h1>
                        <p className="text-xs text-slate-500">Kelola profil pendidik, NIP/NUPTK, dan akun login guru</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" onClick={() => setImportOpen(true)}>
                            <Upload className="mr-2 h-4 w-4" /> Import Excel
                        </Button>
                        <Button onClick={openCreate} className="bg-blue-700 text-white hover:bg-blue-800">
                            <Plus className="mr-2 h-4 w-4" /> Tambah Guru
                        </Button>
                    </div>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get('/master/teachers', { search }, { preserveState: true });
                    }}
                    className="flex max-w-md gap-2"
                >
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, NIP, atau email..." />
                    <Button type="submit" variant="outline"><Search className="h-4 w-4" /></Button>
                </form>

                <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-4 py-3">Nama / NIP</th>
                                <th className="px-4 py-3">L/P</th>
                                <th className="px-4 py-3">Kontak</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {teachers.data.map((t) => (
                                <tr key={t.id}>
                                    <td className="px-4 py-3">
                                        <p className="font-semibold">{t.name}</p>
                                        <p className="text-xs text-slate-500">NIP: {t.nip || '-'}</p>
                                    </td>
                                    <td className="px-4 py-3">{t.gender}</td>
                                    <td className="px-4 py-3 text-xs">
                                        <p>{t.email || '-'}</p>
                                        <p className="text-slate-500">{t.phone || '-'}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge className={t.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}>
                                            {t.employment_status} • {t.is_active ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button size="sm" variant="ghost" onClick={() => openEdit(t)}><Edit className="h-4 w-4" /></Button>
                                        <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(t)}><Trash2 className="h-4 w-4" /></Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={teachers.links} />

                {/* Android Mobile Card List */}
                <div className="space-y-3 md:hidden">
                    {teachers.data.map((t) => (
                        <div key={t.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="font-bold text-slate-900 dark:text-white">{t.name}</p>
                                    <p className="text-xs text-slate-500">NIP: {t.nip || '-'}</p>
                                    <p className="text-xs text-slate-400">{t.email || '-'}</p>
                                </div>
                                <Badge className={t.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}>
                                    {t.employment_status}
                                </Badge>
                            </div>
                            <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                                <Button size="sm" variant="outline" onClick={() => openEdit(t)}><Edit className="mr-1 h-3.5 w-3.5" /> Edit</Button>
                                <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(t)}><Trash2 className="h-3.5 w-3.5" /></Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader><DialogTitle>{editing ? 'Edit Guru' : 'Tambah Guru'}</DialogTitle></DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5 col-span-2">
                                <Label>Nama Lengkap & Gelar</Label>
                                <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>NIP</Label>
                                <Input value={data.nip} onChange={(e) => setData('nip', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>NUPTK</Label>
                                <Input value={data.nuptk} onChange={(e) => setData('nuptk', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Jenis Kelamin</Label>
                                <select value={data.gender} onChange={(e) => setData('gender', e.target.value as 'L' | 'P')} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="L">Laki-laki</option>
                                    <option value="P">Perempuan</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Status Kepegawaian</Label>
                                <select value={data.employment_status} onChange={(e) => setData('employment_status', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="PNS">PNS</option>
                                    <option value="PPPK">PPPK</option>
                                    <option value="GTY">GTY</option>
                                    <option value="Honorer">Honorer</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Email</Label>
                                <Input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>No. Telepon</Label>
                                <Input value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                            </div>
                        </div>
                        {!editing && (
                            <label className="flex items-center gap-2 text-sm">
                                <input type="checkbox" checked={data.create_account} onChange={(e) => setData('create_account', e.target.checked)} />
                                <span>Buat akun login otomatis (password default: password)</span>
                            </label>
                        )}
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={processing} className="bg-blue-700 text-white">Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={importOpen} onOpenChange={setImportOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Import Data Guru (Excel)</DialogTitle></DialogHeader>
                    <form onSubmit={submitImport} className="space-y-4">
                        <a href="/master/teachers/template" className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline">
                            <Download className="h-4 w-4" /> Unduh Template Excel Guru
                        </a>
                        <Input type="file" accept=".xlsx,.xls,.csv" required onChange={(e) => importForm.setData('file', e.target.files?.[0] ?? null)} />
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setImportOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={importForm.processing} className="bg-blue-700 text-white">Import</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(v) => !v && setDeleteTarget(null)}
                onConfirm={() => deleteTarget && router.delete(`/master/teachers/${deleteTarget.id}`, { onSuccess: () => setDeleteTarget(null) })}
            />
        </AppLayout>
    );
}
