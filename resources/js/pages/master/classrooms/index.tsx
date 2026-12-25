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
import { Edit, Plus, Search, Trash2, Users } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '#' },
    { title: 'Kelas & Rombel', href: '/master/classrooms' },
];

interface Classroom {
    id: number;
    name: string;
    grade_level: string;
    major?: string;
    capacity: number;
    room_number?: string;
    school_year_id: number;
    curriculum_id?: number;
    homeroom_teacher_id?: number;
    students_count: number;
    homeroom_teacher?: { id: number; name: string };
    school_year?: { id: number; name: string };
}

export default function ClassroomsIndex({
    classrooms,
    teachers,
    curriculums,
    schoolYears,
    students,
    filters,
}: {
    classrooms: PaginatedData<Classroom>;
    teachers: { id: number; name: string }[];
    curriculums: { id: number; name: string }[];
    schoolYears: { id: number; name: string; is_active: boolean }[];
    students: { id: number; nis: string; name: string }[];
    filters: { search: string; school_year_id: number };
}) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Classroom | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<Classroom | null>(null);
    const [rosterClass, setRosterClass] = useState<Classroom | null>(null);

    const activeYearId = schoolYears.find((y) => y.is_active)?.id ?? schoolYears[0]?.id ?? '';

    const { data, setData, post, put, processing, reset } = useForm({
        school_year_id: String(activeYearId),
        curriculum_id: String(curriculums[0]?.id ?? ''),
        homeroom_teacher_id: '',
        name: '',
        grade_level: '10',
        major: 'Umum',
        capacity: 36,
        room_number: '',
    });

    const rosterForm = useForm({ student_ids: [] as number[] });

    const openCreate = () => {
        setEditing(null);
        reset();
        setModalOpen(true);
    };

    const openEdit = (c: Classroom) => {
        setEditing(c);
        setData({
            school_year_id: String(c.school_year_id),
            curriculum_id: String(c.curriculum_id ?? ''),
            homeroom_teacher_id: String(c.homeroom_teacher_id ?? ''),
            name: c.name,
            grade_level: c.grade_level,
            major: c.major ?? '',
            capacity: c.capacity,
            room_number: c.room_number ?? '',
        });
        setModalOpen(true);
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        if (editing) {
            put(`/master/classrooms/${editing.id}`, { onSuccess: () => setModalOpen(false) });
        } else {
            post('/master/classrooms', { onSuccess: () => setModalOpen(false) });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelas & Rombel" />
            <div className="-mx-4 -mt-4 min-h-[calc(100vh-7rem)] bg-[#0B57D0] md:mx-0 md:mt-0 md:min-h-0 md:bg-transparent">
                <div className="min-h-[calc(100vh-7rem)] space-y-4 rounded-t-[24px] bg-[#F4F7FC] px-4 pt-4 pb-6 md:min-h-0 md:space-y-5 md:rounded-none md:bg-transparent md:p-0 dark:bg-slate-950">
                    {/* Desktop Header */}
                    <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900 dark:text-white">Kelas & Rombongan Belajar</h1>
                            <p className="text-xs text-slate-500">Kelola rombel, wali kelas, dan penempatan siswa</p>
                        </div>
                        <Button onClick={openCreate} className="bg-blue-700 text-white hover:bg-blue-800">
                            <Plus className="mr-2 h-4 w-4" /> Tambah Kelas
                        </Button>
                    </div>

                    {/* Search & Mobile Add Button */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.get('/master/classrooms', { search }, { preserveState: true });
                        }}
                        className="flex items-center gap-2 md:max-w-sm"
                    >
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama kelas..."
                            className="h-10 flex-1 rounded-xl bg-white shadow-2xs md:h-9 md:rounded-md dark:bg-slate-900"
                        />
                        <Button type="submit" variant="outline" className="h-10 rounded-xl bg-white px-3 shadow-2xs md:h-9 md:rounded-md dark:bg-slate-900">
                            <Search className="h-4 w-4" />
                        </Button>
                        <Button type="button" onClick={openCreate} className="h-10 shrink-0 rounded-xl bg-[#0B57D0] px-3.5 text-xs font-bold text-white shadow-xs md:hidden">
                            <Plus className="mr-1 h-4 w-4" /> Tambah
                        </Button>
                    </form>

                    {/* Desktop Grid */}
                    <div className="hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-3">
                        {classrooms.data.map((c) => (
                            <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-lg font-bold">{c.name}</h2>
                                            <Badge variant="outline">Tingkat {c.grade_level}</Badge>
                                        </div>
                                        <p className="mt-1 text-xs text-slate-500">Wali Kelas: {c.homeroom_teacher?.name ?? 'Belum ditentukan'}</p>
                                        <p className="text-xs text-slate-500">Ruang: {c.room_number || '-'} • Kapasitas: {c.students_count}/{c.capacity}</p>
                                    </div>
                                    <div className="flex gap-1">
                                        <Button size="sm" variant="ghost" onClick={() => openEdit(c)}><Edit className="h-4 w-4" /></Button>
                                        <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(c)}><Trash2 className="h-4 w-4" /></Button>
                                    </div>
                                </div>

                                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => {
                                            setRosterClass(c);
                                            rosterForm.setData('student_ids', []);
                                        }}
                                    >
                                        <Users className="mr-2 h-3.5 w-3.5" /> Atur Anggota Rombel
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Android Mobile Unified Card List */}
                    <div className="divide-y divide-slate-100 rounded-2xl bg-white shadow-[0_2px_12px_rgba(15,41,74,0.06)] md:hidden dark:divide-slate-800 dark:bg-slate-900">
                        {classrooms.data.map((c, idx) => {
                            const colors = ['bg-[#0B57D0]', 'bg-[#10B981]', 'bg-[#F59E0B]', 'bg-[#9333EA]'];
                            return (
                                <div key={c.id} className="space-y-2.5 px-4 py-3.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white shadow-2xs ${colors[idx % colors.length]}`}>
                                                {c.name}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <p className="text-sm font-bold text-slate-900 dark:text-white">Kelas {c.name}</p>
                                                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#0B57D0]">
                                                        Tingkat {c.grade_level}
                                                    </span>
                                                </div>
                                                <p className="truncate text-[11px] text-slate-500">
                                                    Wali: {c.homeroom_teacher?.name ?? 'Belum ada'}
                                                </p>
                                                <p className="text-[11px] text-slate-400">
                                                    Ruang {c.room_number || '-'} • {c.students_count}/{c.capacity} siswa
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-0.5">
                                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-500" onClick={() => openEdit(c)}>
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-rose-500" onClick={() => setDeleteTarget(c)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="pl-13">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            className="h-8 w-full rounded-xl border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-700"
                                            onClick={() => {
                                                setRosterClass(c);
                                                rosterForm.setData('student_ids', []);
                                            }}
                                        >
                                            <Users className="mr-1.5 h-3.5 w-3.5 text-[#0B57D0]" /> Atur Anggota Rombel
                                        </Button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <Pagination links={classrooms.links} />
                </div>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>{editing ? 'Edit Kelas' : 'Tambah Kelas'}</DialogTitle></DialogHeader>
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label>Nama Kelas</Label>
                                <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required placeholder="X-1 / XI IPA 1" />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Tingkat</Label>
                                <Input value={data.grade_level} onChange={(e) => setData('grade_level', e.target.value)} required placeholder="10" />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Wali Kelas</Label>
                                <select value={data.homeroom_teacher_id} onChange={(e) => setData('homeroom_teacher_id', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    <option value="">-- Pilih Wali Kelas --</option>
                                    {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Kapasitas</Label>
                                <Input type="number" value={data.capacity} onChange={(e) => setData('capacity', Number(e.target.value))} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Ruangan</Label>
                                <Input value={data.room_number} onChange={(e) => setData('room_number', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Kurikulum</Label>
                                <select value={data.curriculum_id} onChange={(e) => setData('curriculum_id', e.target.value)} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                                    {curriculums.map((cr) => <option key={cr.id} value={cr.id}>{cr.name}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={processing} className="bg-blue-700 text-white">Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={Boolean(rosterClass)} onOpenChange={(v) => !v && setRosterClass(null)}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Anggota Rombel {rosterClass?.name}</DialogTitle></DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            if (!rosterClass) return;
                            rosterForm.post(`/master/classrooms/${rosterClass.id}/students`, { onSuccess: () => setRosterClass(null) });
                        }}
                        className="space-y-4"
                    >
                        <div className="max-h-64 space-y-1.5 overflow-y-auto rounded-xl border p-3">
                            {students.map((s) => (
                                <label key={s.id} className="flex items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={rosterForm.data.student_ids.includes(s.id)}
                                        onChange={() =>
                                            rosterForm.setData(
                                                'student_ids',
                                                rosterForm.data.student_ids.includes(s.id)
                                                    ? rosterForm.data.student_ids.filter((x) => x !== s.id)
                                                    : [...rosterForm.data.student_ids, s.id],
                                            )
                                        }
                                    />
                                    <span>{s.nis} - {s.name}</span>
                                </label>
                            ))}
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setRosterClass(null)}>Batal</Button>
                            <Button type="submit" disabled={rosterForm.processing} className="bg-blue-700 text-white">Simpan Rombel</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(v) => !v && setDeleteTarget(null)}
                onConfirm={() => deleteTarget && router.delete(`/master/classrooms/${deleteTarget.id}`, { onSuccess: () => setDeleteTarget(null) })}
            />
        </AppLayout>
    );
}
