import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
    const [semTab, setSemTab] = useState<1 | 2>(1);
    const [selectedStudentId, setSelectedStudentId] = useState<number>(rows[0]?.student_id ?? 0);
    const [editModalOpen, setEditModalOpen] = useState(false);

    useEffect(() => {
        setRecords(rows);
        if (rows.length > 0 && !rows.some((r) => r.student_id === selectedStudentId)) {
            setSelectedStudentId(rows[0].student_id);
        }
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
        const filtered = studentAttendances.filter((a) => !a.semester?.semester_number || a.semester.semester_number === semTab);
        const current = filtered[0] ?? studentAttendances[0];
        const totalDays = current ? current.present_days + current.sick_days + current.permission_days + current.absent_days : 0;
        const pct = totalDays > 0 ? Math.round((current.present_days / totalDays) * 100) : 100;
        const radius = 42;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (pct / 100) * circumference;

        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Absensi" />

                {/* ================= ANDROID MOBILE VIEW ================= */}
                <div className="space-y-4 md:hidden">
                    <div className="grid grid-cols-2 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                        <button
                            type="button"
                            onClick={() => setSemTab(1)}
                            className={`border-b-2 py-2.5 text-xs font-bold transition ${semTab === 1 ? 'border-[#155EEF] text-[#155EEF]' : 'border-transparent text-slate-500'}`}
                        >
                            Semester 1
                        </button>
                        <button
                            type="button"
                            onClick={() => setSemTab(2)}
                            className={`border-b-2 py-2.5 text-xs font-bold transition ${semTab === 2 ? 'border-[#155EEF] text-[#155EEF]' : 'border-transparent text-slate-500'}`}
                        >
                            Semester 2
                        </button>
                    </div>

                    {!current ? (
                        <div className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500 dark:bg-slate-900">
                            Belum ada data absensi untuk semester ini.
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center justify-around rounded-2xl border border-slate-100 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="relative flex h-28 w-28 items-center justify-center">
                                    <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                                        <circle cx="50" cy="50" r={radius} strokeWidth="10" className="fill-none stroke-slate-100 dark:stroke-slate-800" />
                                        <circle
                                            cx="50"
                                            cy="50"
                                            r={radius}
                                            strokeWidth="10"
                                            strokeDasharray={circumference}
                                            strokeDashoffset={offset}
                                            strokeLinecap="round"
                                            className="fill-none stroke-[#155EEF]"
                                        />
                                    </svg>
                                    <div className="absolute text-center">
                                        <p className="text-xl font-extrabold text-slate-900 dark:text-white">{pct}%</p>
                                        <p className="text-[10px] text-slate-500">Kehadiran</p>
                                    </div>
                                </div>

                                <div className="space-y-2 text-xs">
                                    <div className="flex items-center justify-between gap-5">
                                        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#155EEF]" /> Hadir</span>
                                        <span className="font-bold">{current.present_days}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-5">
                                        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Sakit</span>
                                        <span className="font-bold">{current.sick_days}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-5">
                                        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Izin</span>
                                        <span className="font-bold">{current.permission_days}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-5">
                                        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Alpa</span>
                                        <span className="font-bold">{current.absent_days}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <p className="mb-3 text-sm font-bold">Rekap Bulanan</p>
                                <div className="flex h-28 items-end justify-between gap-2 px-2">
                                    {['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'].map((m, i) => (
                                        <div key={m} className="flex flex-1 flex-col items-center gap-1">
                                            <div className="w-full rounded-t-md bg-[#155EEF]" style={{ height: `${Math.max(45, pct - (i % 3) * 3)}%` }} />
                                            <span className="text-[10px] text-slate-500">{m}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* ================= DESKTOP VIEW ================= */}
                <div className="hidden space-y-4 md:block">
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

    const selectedIdx = Math.max(0, records.findIndex((r) => r.student_id === selectedStudentId));
    const selectedRecord = records[selectedIdx];
    const selTotal = selectedRecord
        ? Number(selectedRecord.present_days) + Number(selectedRecord.sick_days) + Number(selectedRecord.permission_days) + Number(selectedRecord.absent_days)
        : 0;
    const selPct = selTotal > 0 ? Math.round((Number(selectedRecord.present_days) / selTotal) * 100) : 100;
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (selPct / 100) * circumference;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Input Absensi Kelas" />
            <div className="-mx-4 -mt-4 min-h-[calc(100vh-7rem)] bg-[#0B57D0] md:mx-0 md:mt-0 md:min-h-0 md:bg-transparent">
                <div className="min-h-[calc(100vh-7rem)] space-y-4 rounded-t-[24px] bg-[#F4F7FC] px-4 pt-4 pb-6 md:min-h-0 md:space-y-5 md:rounded-none md:bg-transparent md:p-0 dark:bg-slate-950">
                    {/* Desktop Header */}
                    <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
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

                    {/* Mobile Android: Class & Student Selector + Semester Tabs */}
                    <div className="space-y-3 md:hidden">
                        <div className="grid grid-cols-2 gap-2.5">
                            <select
                                value={selectedClassroomId ?? ''}
                                onChange={(e) => router.get('/attendance', { classroom_id: e.target.value })}
                                className="h-10 rounded-xl border border-slate-200/80 bg-white px-3 text-xs font-bold text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            >
                                {classrooms.map((c) => (
                                    <option key={c.id} value={c.id}>Kelas {c.name}</option>
                                ))}
                            </select>
                            <select
                                value={selectedStudentId}
                                onChange={(e) => setSelectedStudentId(Number(e.target.value))}
                                className="h-10 rounded-xl border border-slate-200/80 bg-white px-3 text-xs font-bold text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
                            >
                                {records.map((r) => (
                                    <option key={r.student_id} value={r.student_id}>{r.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 rounded-xl bg-slate-200/60 p-1 dark:bg-slate-900">
                            <button
                                type="button"
                                onClick={() => setSemTab(1)}
                                className={`rounded-lg py-2 text-xs font-bold transition ${
                                    semTab === 1
                                        ? 'border-b-2 border-[#0B57D0] bg-white text-[#0B57D0] shadow-2xs dark:bg-slate-800 dark:text-blue-400'
                                        : 'text-slate-500'
                                }`}
                            >
                                Semester 1
                            </button>
                            <button
                                type="button"
                                onClick={() => setSemTab(2)}
                                className={`rounded-lg py-2 text-xs font-bold transition ${
                                    semTab === 2
                                        ? 'border-b-2 border-[#0B57D0] bg-white text-[#0B57D0] shadow-2xs dark:bg-slate-800 dark:text-blue-400'
                                        : 'text-slate-500'
                                }`}
                            >
                                Semester 2
                            </button>
                        </div>
                    </div>

                    {/* Mobile Selected Student Attendance Card (Matches Reference Image) */}
                    {selectedRecord ? (
                        <div className="space-y-4 rounded-2xl bg-white p-5 shadow-[0_2px_12px_rgba(15,41,74,0.06)] md:hidden dark:bg-slate-900">
                            <div className="flex items-center justify-around">
                                <div className="relative flex h-28 w-28 items-center justify-center">
                                    <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                                        <circle cx="50" cy="50" r={radius} strokeWidth="10" className="fill-none stroke-slate-100 dark:stroke-slate-800" />
                                        <circle
                                            cx="50"
                                            cy="50"
                                            r={radius}
                                            strokeWidth="10"
                                            strokeDasharray={circumference}
                                            strokeDashoffset={offset}
                                            strokeLinecap="round"
                                            className="fill-none stroke-[#0B57D0]"
                                        />
                                    </svg>
                                    <div className="absolute text-center">
                                        <p className="text-xl font-extrabold text-slate-900 dark:text-white">{selPct}%</p>
                                        <p className="text-[10px] text-slate-500">Kehadiran</p>
                                    </div>
                                </div>

                                <div className="space-y-2 text-xs">
                                    <div className="flex items-center justify-between gap-7">
                                        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-[#0B57D0]" /> Hadir</span>
                                        <span className="font-bold">{selectedRecord.present_days}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-7">
                                        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Sakit</span>
                                        <span className="font-bold">{selectedRecord.sick_days}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-7">
                                        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Izin</span>
                                        <span className="font-bold">{selectedRecord.permission_days}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-7">
                                        <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Alpa</span>
                                        <span className="font-bold">{selectedRecord.absent_days}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                                <div className="mb-3 flex items-center justify-between">
                                    <p className="text-sm font-bold text-slate-900 dark:text-white">Rekap Bulanan</p>
                                    <button
                                        type="button"
                                        onClick={() => setEditModalOpen(true)}
                                        className="text-xs font-semibold text-[#0B57D0]"
                                    >
                                        Ubah Data &gt;
                                    </button>
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex h-28 flex-col justify-between text-[10px] text-slate-400">
                                        <span>100%</span>
                                        <span>75%</span>
                                        <span>50%</span>
                                        <span>25%</span>
                                        <span>0%</span>
                                    </div>
                                    <div className="flex flex-1 items-end justify-between gap-2 border-b border-slate-200 px-1 pb-1 dark:border-slate-700">
                                        {(semTab === 1 ? ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'] : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun']).map((m) => (
                                            <div key={m} className="flex flex-1 flex-col items-center gap-1">
                                                <div className="w-full rounded-t bg-[#0B57D0]" style={{ height: `${Math.max(20, selPct * 0.9)}px` }} />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="mt-1 flex justify-between pl-8 text-[10px] text-slate-500">
                                    {(semTab === 1 ? ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'] : ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun']).map((m) => (
                                        <span key={m} className="flex-1 text-center">{m}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 md:hidden dark:bg-slate-900">
                            Belum ada data siswa di kelas ini.
                        </div>
                    )}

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

                {/* Mobile Edit Modal */}
                <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Ubah Absensi - {selectedRecord?.name}</DialogTitle>
                        </DialogHeader>
                        {selectedRecord && (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Hadir (hari)</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={selectedRecord.present_days}
                                            onChange={(e) => updateField(selectedIdx, 'present_days', Number(e.target.value))}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Sakit (hari)</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={selectedRecord.sick_days}
                                            onChange={(e) => updateField(selectedIdx, 'sick_days', Number(e.target.value))}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Izin (hari)</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={selectedRecord.permission_days}
                                            onChange={(e) => updateField(selectedIdx, 'permission_days', Number(e.target.value))}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Alpa (hari)</Label>
                                        <Input
                                            type="number"
                                            min={0}
                                            value={selectedRecord.absent_days}
                                            onChange={(e) => updateField(selectedIdx, 'absent_days', Number(e.target.value))}
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2">
                                    <Button type="button" variant="outline" onClick={() => setEditModalOpen(false)}>Tutup</Button>
                                    <Button
                                        type="button"
                                        disabled={saving}
                                        className="bg-[#0B57D0] text-white"
                                        onClick={() => {
                                            saveBulk();
                                            setEditModalOpen(false);
                                        }}
                                    >
                                        Simpan Absensi
                                    </Button>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
                </div>
            </div>
        </AppLayout>
    );
}
