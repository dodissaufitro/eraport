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
    { title: 'Kurikulum', href: '/master/curriculums' },
];

interface Curriculum {
    id: number;
    code: string;
    name: string;
    description?: string;
    is_active: boolean;
}

export default function CurriculumsIndex({
    curriculums,
    filters,
}: {
    curriculums: PaginatedData<Curriculum>;
    filters: { search: string };
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Curriculum | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Curriculum | null>(null);

    const { data, setData, post, put, processing, reset } = useForm({
        code: '',
        name: '',
        description: '',
        is_active: true as boolean,
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        setModalOpen(true);
    };

    const openEdit = (item: Curriculum) => {
        setEditing(item);
        setData({ code: item.code, name: item.name, description: item.description ?? '', is_active: item.is_active });
        setModalOpen(true);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editing) {
            put(`/master/curriculums/${editing.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/master/curriculums', { onSuccess: () => setModalOpen(false) });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kurikulum" />
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Data Kurikulum</h1>
                        <p className="text-xs text-slate-500">Kelola kurikulum yang berlaku di sekolah</p>
                    </div>
                    <Button onClick={openCreate} className="bg-blue-700 text-white hover:bg-blue-800">
                        <Plus className="mr-2 h-4 w-4" /> Tambah Kurikulum
                    </Button>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get('/master/curriculums', { search }, { preserveState: true });
                    }}
                    className="flex max-w-sm gap-2"
                >
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari kode atau nama kurikulum..." />
                    <Button type="submit" variant="outline"><Search className="h-4 w-4" /></Button>
                </form>

                <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-4 py-3">Kode</th>
                                <th className="px-4 py-3">Nama Kurikulum</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {curriculums.data.map((item) => (
                                <tr key={item.id}>
                                    <td className="px-4 py-3 font-semibold">{item.code}</td>
                                    <td className="px-4 py-3">
                                        <p className="font-medium">{item.name}</p>
                                        <p className="text-xs text-slate-500">{item.description}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge className={item.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}>
                                            {item.is_active ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button size="sm" variant="ghost" onClick={() => openEdit(item)}><Edit className="h-4 w-4" /></Button>
                                        <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(item)}><Trash2 className="h-4 w-4" /></Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={curriculums.links} />

                {/* Android Mobile Card List */}
                <div className="space-y-3 md:hidden">
                    {curriculums.data.map((item) => (
                        <div key={item.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <span className="text-xs font-bold text-[#155EEF]">{item.code}</span>
                                    <p className="font-bold text-slate-900 dark:text-white">{item.name}</p>
                                    <p className="text-xs text-slate-500">{item.description}</p>
                                </div>
                                <Badge className={item.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}>
                                    {item.is_active ? 'Aktif' : 'Nonaktif'}
                                </Badge>
                            </div>
                            <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                                <Button size="sm" variant="outline" onClick={() => openEdit(item)}><Edit className="mr-1 h-3.5 w-3.5" /> Edit</Button>
                                <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(item)}><Trash2 className="h-3.5 w-3.5" /></Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{editing ? 'Edit Kurikulum' : 'Tambah Kurikulum'}</DialogTitle></DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Kode Kurikulum</Label>
                            <Input value={data.code} onChange={(e) => setData('code', e.target.value)} required placeholder="KURMER" />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Nama Kurikulum</Label>
                            <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required placeholder="Kurikulum Merdeka" />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Deskripsi</Label>
                            <Input value={data.description} onChange={(e) => setData('description', e.target.value)} />
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} />
                            <span>Aktif</span>
                        </label>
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
                onConfirm={() => deleteTarget && router.delete(`/master/curriculums/${deleteTarget.id}`, { onSuccess: () => setDeleteTarget(null) })}
            />
        </AppLayout>
    );
}
