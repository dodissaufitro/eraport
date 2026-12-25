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
    { title: 'Data Siswa', href: '/master/students' },
];

interface Student {
    id: number;
    nis: string;
    nisn?: string;
    name: string;
    gender: 'L' | 'P';
    religion: string;
    email?: string;
    phone?: string;
    status: 'aktif' | 'lulus' | 'pindah' | 'keluar';
    student_classrooms?: { classroom_id: number; classroom?: { id: number; name: string } }[];
}

export default function StudentsIndex({
    students,
    classrooms,
    filters,
}: {
    students: PaginatedData<Student>;
    classrooms: { id: number; name: string }[];
    filters: { search: string; classroom_id: string; status: string };
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [classroomFilter, setClassroomFilter] = useState(filters.classroom_id ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);
    const [editing, setEditing] = useState<Student | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

    const { data, setData, post, put, processing, reset } = useForm({
        nis: '',
        nisn: '',
        name: '',
        gender: 'L' as 'L' | 'P',
        religion: 'Islam',
        email: '',
        phone: '',
        status: 'aktif' as 'aktif' | 'lulus' | 'pindah' | 'keluar',
        classroom_id: '',
        create_account: true as boolean,
    });

    const importForm = useForm({ file: null as File | null });

    const openCreate = () => {
        setEditing(null);
        reset();
        setModalOpen(true);
    };

    const openEdit = (s: Student) => {
        setEditing(s);
        setData({
            nis: s.nis,
            nisn: s.nisn ?? '',
            name: s.name,
            gender: s.gender,
            religion: s.religion ?? 'Islam',
            email: s.email ?? '',
            phone: s.phone ?? '',
            status: s.status,
            classroom_id: String(s.student_classrooms?.[0]?.classroom_id ?? ''),
            create_account: false,
        });
        setModalOpen(true);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editing) {
            put(`/master/students/${editing.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/master/students', { onSuccess: () => setModalOpen(false) });
        }
    };

    const applyFilter = (e?: React.FormEvent) => {
        e?.preventDefault();
        router.get('/master/students', { search, classroom_id: classroomFilter }, { preserveState: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Data Siswa" />
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Data Siswa</h1>
                        <p className="text-xs text-slate-500">Kelola biodata siswa, penempatan kelas, dan import Excel</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" onClick={() => setImportOpen(true)}>
                            <Upload className="mr-2 h-4 w-4" /> Import Excel
                        </Button>
                        <Button onClick={openCreate} className="bg-blue-700 text-white hover:bg-blue-800">
                            <Plus className="mr-2 h-4 w-4" /> Tambah Siswa
                        </Button>
                    </div>
                </div>

                <form onSubmit={applyFilter} className="flex flex-wrap gap-2">
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, NIS, atau NISN..." className="max-w-xs" />
                    <select
                        value={classroomFilter}
                        onChange={(e) => {
                            setClassroomFilter(e.target.value);
                            router.get('/master/students', { search, classroom_id: e.target.value }, { preserveState: true });
                        }}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="">Semua Kelas</option>
                        {classrooms.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                    <Button type="submit" variant="outline"><Search className="h-4 w-4" /></Button>
                </form>

                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-4 py-3">Siswa</th>
                                <th className="px-4 py-3">NIS / NISN</th>
                                <th className="px-4 py-3">Kelas</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {students.data.map((s) => (
                                <tr key={s.id}>
                                    <td className="px-4 py-3">
                                        <p className="font-semibold">{s.name}</p>
                                        <p className="text-xs text-slate-500">{s.gender === 'L' ? 'Laki-laki' : 'Perempuan'} • {s.email || '-'}</p>
                                    </td>
                                    <td className="px-4 py-3 text-xs">
                                        <p>NIS: {s.nis}</p>
                                        <p className="text-slate-500">NISN: {s.nisn || '-'}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge variant="outline">{s.student_classrooms?.[0]?.classroom?.name ?? 'Belum ada'}</Badge>
                                    </td>
                                    <td className="px-4 py-3">
                                        <Badge className={s.status === 'aktif' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}>
                                            {s.status.toUpperCase()}
                                        </Badge>
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <Button size="sm" variant="ghost" onClick={() => openEdit(s)}><Edit className="h-4 w-4" /></Button>
                                        <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(s)}><Trash2 className="h-4 w-4" /></Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={students.links} />
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader><DialogTitle>{editing ? 'Edit Siswa' : 'Tambah Siswa'}</DialogTitle></DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2 space-y-1.5">
                                <Label>Nama Lengkap</Label>
                                <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>NIS</Label>
                                <Input value={data.nis} onChange={(e) => setData('nis', e.target.value)} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>NISN</Label>
                                <Input value={data.nisn} onChange={(e) => setData('nisn', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Jenis Kelamin</Label>
                                <select value={data.gender} onChange={(e) => setData('gender', e.target.value as 'L' | 'P')} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="L">Laki-laki</option>
                                    <option value="P">Perempuan</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Kelas</Label>
                                <select value={data.classroom_id} onChange={(e) => setData('classroom_id', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="">-- Pilih Kelas --</option>
                                    {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Email</Label>
                                <Input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Status</Label>
                                <select value={data.status} onChange={(e) => setData('status', e.target.value as any)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="aktif">Aktif</option>
                                    <option value="lulus">Lulus</option>
                                    <option value="pindah">Pindah</option>
                                    <option value="keluar">Keluar</option>
                                </select>
                            </div>
                        </div>
                        {!editing && (
                            <label className="flex items-center gap-2 text-sm">
                                <input type="checkbox" checked={data.create_account} onChange={(e) => setData('create_account', e.target.checked)} />
                                <span>Buat akun login siswa otomatis (password: password)</span>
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
                    <DialogHeader><DialogTitle>Import Data Siswa (Excel)</DialogTitle></DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            importForm.post('/master/students/import', { forceFormData: true, onSuccess: () => setImportOpen(false) });
                        }}
                        className="space-y-4"
                    >
                        <a href="/master/students/template" className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline">
                            <Download className="h-4 w-4" /> Unduh Template Excel Siswa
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
                onConfirm={() => deleteTarget && router.delete(`/master/students/${deleteTarget.id}`, { onSuccess: () => setDeleteTarget(null) })}
            />
        </AppLayout>
    );
}
