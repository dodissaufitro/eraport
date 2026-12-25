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
import { Calendar, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '#' },
    { title: 'Tahun Ajaran & Semester', href: '/master/school-years' },
];

interface Semester {
    id: number;
    name: string;
    semester_number: number;
    start_date: string;
    end_date: string;
    grade_deadline?: string;
    report_date?: string;
    report_place?: string;
    is_active: boolean;
}

interface SchoolYear {
    id: number;
    name: string;
    start_date: string;
    end_date: string;
    is_active: boolean;
    semesters: Semester[];
}

export default function SchoolYearsIndex({ schoolYears }: { schoolYears: PaginatedData<SchoolYear> }) {
    const [openModal, setOpenModal] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<SchoolYear | null>(null);
    const [editingSem, setEditingSem] = useState<Semester | null>(null);

    const { data, setData, post, processing, reset } = useForm({
        name: '',
        start_date: '',
        end_date: '',
        is_active: true as boolean,
    });

    const semForm = useForm({
        start_date: '',
        end_date: '',
        grade_deadline: '',
        report_date: '',
        report_place: '',
        is_active: false as boolean,
    });

    const submitYear: FormEventHandler = (e) => {
        e.preventDefault();
        post('/master/school-years', {
            onSuccess: () => {
                setOpenModal(false);
                reset();
            },
        });
    };

    const openEditSemester = (sem: Semester) => {
        setEditingSem(sem);
        semForm.setData({
            start_date: sem.start_date?.slice(0, 10) ?? '',
            end_date: sem.end_date?.slice(0, 10) ?? '',
            grade_deadline: sem.grade_deadline?.slice(0, 10) ?? '',
            report_date: sem.report_date?.slice(0, 10) ?? '',
            report_place: sem.report_place ?? '',
            is_active: sem.is_active,
        });
    };

    const submitSem: FormEventHandler = (e) => {
        e.preventDefault();
        if (!editingSem) return;
        semForm.put(`/master/semesters/${editingSem.id}`, {
            onSuccess: () => setEditingSem(null),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tahun Ajaran & Semester" />

            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Tahun Ajaran & Semester</h1>
                        <p className="text-xs text-slate-500">Atur tahun ajaran aktif, semester Ganjil/Genap, dan deadline pengisian nilai</p>
                    </div>
                    <Button onClick={() => setOpenModal(true)} className="bg-blue-700 text-white hover:bg-blue-800">
                        <Plus className="mr-2 h-4 w-4" /> Tambah Tahun Ajaran
                    </Button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    {schoolYears.data.map((sy) => (
                        <div key={sy.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                    <Calendar className="h-5 w-5 text-blue-600" />
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">TA {sy.name}</h2>
                                        <p className="text-xs text-slate-500">
                                            {sy.start_date?.slice(0, 10)} s/d {sy.end_date?.slice(0, 10)}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {sy.is_active ? (
                                        <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">Aktif</Badge>
                                    ) : (
                                        <>
                                            <Button size="sm" variant="outline" onClick={() => router.post(`/master/school-years/${sy.id}/activate`)}>
                                                <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Aktifkan
                                            </Button>
                                            <Button size="sm" variant="ghost" className="text-rose-600" onClick={() => setDeleteTarget(sy)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                                {sy.semesters.map((sem) => (
                                    <div key={sem.id} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800/60">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-semibold">Semester {sem.name}</span>
                                                {sem.is_active && <Badge className="bg-blue-600 text-[10px] text-white">Aktif</Badge>}
                                            </div>
                                            <p className="text-[11px] text-slate-500">
                                                Deadline Nilai: {sem.grade_deadline?.slice(0, 10) || '-'} • Tgl Rapor: {sem.report_date?.slice(0, 10) || '-'}
                                            </p>
                                        </div>
                                        <Button size="sm" variant="outline" onClick={() => openEditSemester(sem)}>
                                            Atur
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <Pagination links={schoolYears.links} />
            </div>

            <Dialog open={openModal} onOpenChange={setOpenModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Tahun Ajaran</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitYear} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label>Nama Tahun Ajaran (contoh: 2026/2027)</Label>
                            <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required placeholder="2026/2027" />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label>Tanggal Mulai</Label>
                                <Input type="date" value={data.start_date} onChange={(e) => setData('start_date', e.target.value)} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Tanggal Selesai</Label>
                                <Input type="date" value={data.end_date} onChange={(e) => setData('end_date', e.target.value)} required />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setOpenModal(false)}>Batal</Button>
                            <Button type="submit" disabled={processing} className="bg-blue-700 text-white">Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={Boolean(editingSem)} onOpenChange={(v) => !v && setEditingSem(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Pengaturan Semester {editingSem?.name}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitSem} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label>Mulai</Label>
                                <Input type="date" value={semForm.data.start_date} onChange={(e) => semForm.setData('start_date', e.target.value)} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Selesai</Label>
                                <Input type="date" value={semForm.data.end_date} onChange={(e) => semForm.setData('end_date', e.target.value)} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Deadline Input Nilai</Label>
                                <Input type="date" value={semForm.data.grade_deadline} onChange={(e) => semForm.setData('grade_deadline', e.target.value)} />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Tanggal Penerbitan Rapor</Label>
                                <Input type="date" value={semForm.data.report_date} onChange={(e) => semForm.setData('report_date', e.target.value)} />
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Tempat Penerbitan Rapor</Label>
                            <Input value={semForm.data.report_place} onChange={(e) => semForm.setData('report_place', e.target.value)} placeholder="Jakarta Selatan" />
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" checked={semForm.data.is_active} onChange={(e) => semForm.setData('is_active', e.target.checked)} />
                            <span>Jadikan Semester Aktif</span>
                        </label>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setEditingSem(null)}>Batal</Button>
                            <Button type="submit" disabled={semForm.processing} className="bg-blue-700 text-white">Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <ConfirmDeleteDialog
                open={Boolean(deleteTarget)}
                onOpenChange={(v) => !v && setDeleteTarget(null)}
                onConfirm={() => {
                    if (deleteTarget) {
                        router.delete(`/master/school-years/${deleteTarget.id}`, { onSuccess: () => setDeleteTarget(null) });
                    }
                }}
            />
        </AppLayout>
    );
}
