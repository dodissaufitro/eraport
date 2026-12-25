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
    { title: 'Akun & Hak Akses', href: '/master/users' },
];

interface RoleItem {
    id: number;
    name: string;
    display_name: string;
}

interface UserItem {
    id: number;
    name: string;
    email: string;
    phone?: string;
    is_active: boolean;
    roles: RoleItem[];
}

export default function UsersIndex({
    users,
    roles,
    filters,
}: {
    users: PaginatedData<UserItem>;
    roles: RoleItem[];
    filters: { search: string; role: string };
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<UserItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<UserItem | null>(null);

    const { data, setData, post, put, processing, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        role_ids: [] as number[],
        is_active: true as boolean,
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        setModalOpen(true);
    };

    const openEdit = (u: UserItem) => {
        setEditing(u);
        setData({
            name: u.name,
            email: u.email,
            phone: u.phone ?? '',
            password: '',
            role_ids: u.roles.map((r) => r.id),
            is_active: u.is_active,
        });
        setModalOpen(true);
    };

    const toggleRole = (id: number) => {
        setData('role_ids', data.role_ids.includes(id) ? data.role_ids.filter((r) => r !== id) : [...data.role_ids, id]);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editing) {
            put(`/master/users/${editing.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/master/users', { onSuccess: () => setModalOpen(false) });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Akun & Hak Akses" />
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Akun Pengguna & Multi-Role</h1>
                        <p className="text-xs text-slate-500">Kelola akun login dan pembagian hak akses role pengguna</p>
                    </div>
                    <Button onClick={openCreate} className="bg-blue-700 text-white hover:bg-blue-800">
                        <Plus className="mr-2 h-4 w-4" /> Tambah Akun
                    </Button>
                </div>

                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get('/master/users', { search }, { preserveState: true });
                    }}
                    className="flex max-w-sm gap-2"
                >
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau email..." />
                    <Button type="submit" variant="outline"><Search className="h-4 w-4" /></Button>
                </form>

                <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-4 py-3">Pengguna</th>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {users.data.map((u) => (
                                <tr key={u.id}>
                                    <td className="px-4 py-3">
                                        <p className="font-semibold">{u.name}</p>
                                        <p className="text-xs text-slate-500">{u.email}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap gap-1">
                                            {u.roles.map((r) => (
                                                <Badge key={r.id} className="bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                                                    {r.display_name}
                                                </Badge>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge className={u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}>
                                            {u.is_active ? 'Aktif' : 'Nonaktif'}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button size="sm" variant="ghost" onClick={() => openEdit(u)}><Edit className="h-4 w-4" /></Button>
                                        <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(u)}><Trash2 className="h-4 w-4" /></Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={users.links} />

                {/* Android Mobile Card List */}
                <div className="space-y-3 md:hidden">
                    {users.data.map((u) => (
                        <div key={u.id} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
                                    <p className="text-xs text-slate-500">{u.email}</p>
                                </div>
                                <Badge className={u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}>
                                    {u.is_active ? 'Aktif' : 'Nonaktif'}
                                </Badge>
                            </div>
                            <div className="mt-2 flex flex-wrap gap-1">
                                {u.roles.map((r) => (
                                    <Badge key={r.id} className="bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                                        {r.display_name}
                                    </Badge>
                                ))}
                            </div>
                            <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
                                <Button size="sm" variant="outline" onClick={() => openEdit(u)}><Edit className="mr-1 h-3.5 w-3.5" /> Edit</Button>
                                <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(u)}><Trash2 className="h-3.5 w-3.5" /></Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{editing ? 'Edit Akun' : 'Tambah Akun'}</DialogTitle></DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Nama Lengkap</Label>
                            <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Email</Label>
                            <Input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} required />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Password {editing && '(kosongkan jika tidak diubah)'}</Label>
                            <Input type="password" value={data.password} onChange={(e) => setData('password', e.target.value)} required={!editing} />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Role Pengguna (bisa lebih dari satu)</Label>
                            <div className="grid grid-cols-2 gap-2 rounded-xl border p-3">
                                {roles.map((r) => (
                                    <label key={r.id} className="flex items-center gap-2 text-xs">
                                        <input type="checkbox" checked={data.role_ids.includes(r.id)} onChange={() => toggleRole(r.id)} />
                                        <span>{r.display_name}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} />
                            <span>Akun Aktif</span>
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
                onConfirm={() => deleteTarget && router.delete(`/master/users/${deleteTarget.id}`, { onSuccess: () => setDeleteTarget(null) })}
            />
        </AppLayout>
    );
}
