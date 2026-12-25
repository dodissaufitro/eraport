import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { CalendarCheck, Save } from 'lucide-react';
import { useEffect, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Absensi Siswa', href: '/attendance' }];

interface AttendanceRow {
    student_id: number;
    nis: string;
    name: string;
    present_days: number;
    sick_days: number;
    permission_days: number;
    absent_days: number;
    late_days: number;
    notes: string;
}

export default function AttendanceIndex({
    isStudentView,
    studentAttendances,
    classrooms,
    selectedClassroomId,
    rows,
    activeSemester,
}: {
    isStudentView: boolean;
    studentAttendances: any[];
    classrooms: { id: number; name: string }[];
    selectedClassroomId: number | null;
    rows: AttendanceRow[];
    activeSemester: { id: number; name: string } | null;
}) {
    const [records, setRecords] = useState<AttendanceRow[]>(rows);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setRecords(rows);
    }, [rows]);

    const updateField = (idx: number, field: keyof AttendanceRow, val: string | number) => {
        setRecords((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
    };

    const saveBulk = () => {
        if (!selectedClassroomId) return;
        setSaving(true);
        router.post(
            '/attendance/bulk',
            { classroom_id: selectedClassroomId, records: records as any },
            { onFinish: () => setSaving(false) },
        );
    };

    if (isStudentView) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Rekap Absensi" />
                <div className="space-y-4">
                    <h1 className="text-xl font-bold">Rekap Kehadiran Siswa</h1>
                    {studentAttendances.length === 0 ? (
                        <div className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500 dark:bg-slate-900">
                            Belum ada data absensi tercatat.
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {studentAttendances.map((att) => (
                                <div key={att.id} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-bold">{att.student?.name}</p>
                                            <p className="text-xs text-slate-500">
                                                Kelas {att.classroom?.name} • Smt {att.semester?.name} ({att.semester?.school_year?.name})
                                            </p>
                                        </div>
                                        <CalendarCheck className="h-5 w-5 text-blue-600" />
                                    </div>
                                    <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                                        <div className="rounded-xl bg-emerald-50 p-2.5 dark:bg-emerald-950/40">
                                            <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{att.present_days}</p>
                                            <p className="text-[11px] text-slate-500">Hadir</p>
                                        </div>
                                        <div className="rounded-xl bg-amber-50 p-2.5 dark:bg-amber-950/40">
                                            <p className="text-lg font-bold text-amber-700 dark:text-amber-300">{att.sick_days}</p>
                                            <p className="text-[11px] text-slate-500">Sakit</p>
                                        </div>
                                        <div className="rounded-xl bg-blue-50 p-2.5 dark:bg-blue-950/40">
                                            <p className="text-lg font-bold text-blue-700 dark:text-blue-300">{att.permission_days}</p>
                                            <p className="text-[11px] text-slate-500">Izin</p>
                                        </div>
                                        <div className="rounded-xl bg-rose-50 p-2.5 dark:bg-rose-950/40">
                                            <p className="text-lg font-bold text-rose-700 dark:text-rose-300">{att.absent_days}</p>
                                            <p className="text-[11px] text-slate-500">Alpha</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Input Absensi Kelas" />
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Absensi Siswa</h1>
                        <p className="text-xs text-slate-500">
                            Input rekap kehadiran semester {activeSemester?.name ?? '-'} per rombel
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <select
                            value={selectedClassroomId ?? ''}
                            onChange={(e) => router.get('/attendance', { classroom_id: e.target.value })}
                            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                        >
                            {classrooms.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        <Button onClick={saveBulk} disabled={saving || records.length === 0} className="bg-blue-700 text-white hover:bg-blue-800">
                            <Save className="mr-2 h-4 w-4" /> {saving ? 'Menyimpan...' : 'Simpan Absensi'}
                        </Button>
                    </div>
                </div>

                {/* Desktop Table */}
                <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-4 py-3">NIS</th>
                                <th className="px-4 py-3">Nama Siswa</th>
                                <th className="w-24 px-3 py-3 text-center">Hadir</th>
                                <th className="w-24 px-3 py-3 text-center">Sakit</th>
                                <th className="w-24 px-3 py-3 text-center">Izin</th>
                                <th className="w-24 px-3 py-3 text-center">Alpha</th>
                                <th className="px-4 py-3">Catatan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {records.map((r, idx) => (
                                <tr key={r.student_id}>
                                    <td className="px-4 py-2.5 text-xs text-slate-500">{r.nis}</td>
                                    <td className="px-4 py-2.5 font-medium">{r.name}</td>
                                    <td className="px-2 py-2"><Input type="number" min={0} value={r.present_days} onChange={(e) => updateField(idx, 'present_days', Number(e.target.value))} className="text-center" /></td>
                                    <td className="px-2 py-2"><Input type="number" min={0} value={r.sick_days} onChange={(e) => updateField(idx, 'sick_days', Number(e.target.value))} className="text-center" /></td>
                                    <td className="px-2 py-2"><Input type="number" min={0} value={r.permission_days} onChange={(e) => updateField(idx, 'permission_days', Number(e.target.value))} className="text-center" /></td>
                                    <td className="px-2 py-2"><Input type="number" min={0} value={r.absent_days} onChange={(e) => updateField(idx, 'absent_days', Number(e.target.value))} className="text-center" /></td>
                                    <td className="px-3 py-2"><Input value={r.notes} onChange={(e) => updateField(idx, 'notes', e.target.value)} placeholder="Catatan..." /></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Android Mobile Card List */}
                <div className="space-y-3 md:hidden">
                    {records.map((r, idx) => (
                        <div key={r.student_id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                            <div className="mb-3 flex items-center justify-between">
                                <div>
                                    <p className="font-semibold">{r.name}</p>
                                    <p className="text-xs text-slate-500">NIS: {r.nis}</p>
                                </div>
                                <Badge variant="outline">Absensi</Badge>
                            </div>
                            <div className="grid grid-cols-4 gap-2 text-xs">
                                <div>
                                    <span className="text-slate-500">Hadir</span>
                                    <Input type="number" min={0} value={r.present_days} onChange={(e) => updateField(idx, 'present_days', Number(e.target.value))} />
                                </div>
                                <div>
                                    <span className="text-slate-500">Sakit</span>
                                    <Input type="number" min={0} value={r.sick_days} onChange={(e) => updateField(idx, 'sick_days', Number(e.target.value))} />
                                </div>
                                <div>
                                    <span className="text-slate-500">Izin</span>
                                    <Input type="number" min={0} value={r.permission_days} onChange={(e) => updateField(idx, 'permission_days', Number(e.target.value))} />
                                </div>
                                <div>
                                    <span className="text-slate-500">Alpha</span>
                                    <Input type="number" min={0} value={r.absent_days} onChange={(e) => updateField(idx, 'absent_days', Number(e.target.value))} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
