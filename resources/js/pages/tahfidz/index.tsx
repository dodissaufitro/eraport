import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { BookOpenCheck, Check, CheckCircle2, ChevronDown, Download, Plus, Save, Search, Trash2 } from 'lucide-react';
import { FormEventHandler, useEffect, useMemo, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Rapor Tahfidz', href: '/tahfidz' }];

interface AssessmentRow {
    id: number;
    juz: number;
    surah_name: string;
    kelancaran: number;
    makhraj: number;
    tajwid: number;
    nilai: number;
}

export default function TahfidzIndex({
    isStudentView,
    classrooms,
    students,
    selectedClassroomId,
    selectedStudent,
    assessments,
    note,
    activeSemester,
    activeYear,
}: {
    isStudentView: boolean;
    classrooms: { id: number; name: string }[];
    students: { id: number; nis: string; name: string }[];
    selectedClassroomId: number;
    selectedStudent: { id: number; nis: string; name: string } | null;
    assessments: AssessmentRow[];
    note: { teacher_note?: string; issued_place?: string; issued_date?: string } | null;
    activeSemester: { id: number; name: string; semester_number: number } | null;
    activeYear: { id: number; name: string } | null;
}) {
    const [addOpen, setAddOpen] = useState(false);
    const [editableRows, setEditableRows] = useState<AssessmentRow[]>(assessments);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
    const [studentDropdownOpen, setStudentDropdownOpen] = useState(false);
    const [studentSearch, setStudentSearch] = useState('');
    const studentDropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleOutsideClick = (e: MouseEvent) => {
            if (studentDropdownRef.current && !studentDropdownRef.current.contains(e.target as Node)) {
                setStudentDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    const filteredStudents = useMemo(() => {
        const q = studentSearch.trim().toLowerCase();
        if (!q) return students;
        return students.filter(
            (s) => s.name.toLowerCase().includes(q) || s.nis.toLowerCase().includes(q),
        );
    }, [students, studentSearch]);

    useEffect(() => {
        setEditableRows(assessments);
    }, [assessments]);

    const addForm = useForm({
        student_id: selectedStudent?.id ?? 0,
        classroom_id: selectedClassroomId || 0,
        juz: 30,
        surah_name: '',
        kelancaran: 100,
        makhraj: 100,
        tajwid: 100,
    });

    const noteForm = useForm({
        student_id: selectedStudent?.id ?? 0,
        classroom_id: selectedClassroomId || 0,
        teacher_note: note?.teacher_note ?? '',
        issued_place: note?.issued_place ?? 'Surau Kamba',
        issued_date: note?.issued_date ? String(note.issued_date).slice(0, 10) : new Date().toISOString().slice(0, 10),
    });

    useEffect(() => {
        noteForm.setData({
            student_id: selectedStudent?.id ?? 0,
            classroom_id: selectedClassroomId || 0,
            teacher_note: note?.teacher_note ?? '',
            issued_place: note?.issued_place ?? 'Surau Kamba',
            issued_date: note?.issued_date ? String(note.issued_date).slice(0, 10) : new Date().toISOString().slice(0, 10),
        });
    }, [selectedStudent?.id, selectedClassroomId, note?.teacher_note, note?.issued_place, note?.issued_date]);

    const groupedByJuz = useMemo(() => {
        const map = new Map<number, AssessmentRow[]>();
        for (const row of editableRows) {
            const list = map.get(row.juz) ?? [];
            list.push(row);
            map.set(row.juz, list);
        }
        return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
    }, [editableRows]);

    const formatId = (val: number, forceDecimals = false) => {
        if (forceDecimals) {
            return val.toFixed(2).replace('.', ',');
        }
        return Number.isInteger(val) ? String(val) : val.toFixed(2).replace('.', ',');
    };

    const getCsrfHeaders = () => {
        const metaToken = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '';
        const xsrfCookie = document.cookie
            .split('; ')
            .find((row) => row.startsWith('XSRF-TOKEN='))
            ?.split('=')[1];
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        };
        if (metaToken) headers['X-CSRF-TOKEN'] = metaToken;
        if (xsrfCookie) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfCookie);
        return headers;
    };

    const updateLocalField = (id: number, field: 'surah_name' | 'kelancaran' | 'makhraj' | 'tajwid', rawValue: string) => {
        setEditableRows((prev) =>
            prev.map((row) => {
                if (row.id !== id) return row;
                const next = { ...row };
                if (field === 'surah_name') {
                    next.surah_name = rawValue;
                } else {
                    const num = Math.max(0, Math.min(100, Number(rawValue) || 0));
                    next[field] = num;
                    next.nilai = Math.round((Number(next.kelancaran) + Number(next.makhraj) + Number(next.tajwid)) / 3);
                }
                return next;
            }),
        );
    };

    const persistRow = async (row: AssessmentRow) => {
        if (isStudentView) return;
        setSaveStatus('saving');
        try {
            const res = await fetch(`/tahfidz/${row.id}`, {
                method: 'PUT',
                credentials: 'same-origin',
                headers: getCsrfHeaders(),
                body: JSON.stringify({
                    juz: row.juz,
                    surah_name: row.surah_name.trim() || '-',
                    kelancaran: Number(row.kelancaran),
                    makhraj: Number(row.makhraj),
                    tajwid: Number(row.tajwid),
                }),
            });
            if (res.ok) {
                setSaveStatus('saved');
                setTimeout(() => setSaveStatus('idle'), 1500);
            } else {
                setSaveStatus('idle');
            }
        } catch {
            setSaveStatus('idle');
        }
    };

    const handleClassroomChange = (classroomId: number) => {
        router.get('/tahfidz', { classroom_id: classroomId }, { preserveState: false });
    };

    const handleStudentChange = (studentId: number) => {
        router.get('/tahfidz', { classroom_id: selectedClassroomId, student_id: studentId }, { preserveState: false });
    };

    const submitAdd: FormEventHandler = (e) => {
        e.preventDefault();
        addForm.transform((d) => ({
            ...d,
            student_id: selectedStudent?.id ?? 0,
            classroom_id: selectedClassroomId || 0,
        }));
        addForm.post('/tahfidz', {
            onSuccess: () => {
                setAddOpen(false);
                addForm.setData('surah_name', '');
            },
        });
    };

    const submitNote: FormEventHandler = (e) => {
        e.preventDefault();
        noteForm.transform((d) => ({
            ...d,
            student_id: selectedStudent?.id ?? 0,
            classroom_id: selectedClassroomId || 0,
        }));
        noteForm.post('/tahfidz/note');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Penilaian & Rapor Tahfidz" />

            <div className="-mx-4 -mt-4 min-h-[calc(100vh-7rem)] bg-[#0B57D0] md:mx-0 md:mt-0 md:min-h-0 md:bg-transparent">
                <div className="min-h-[calc(100vh-7rem)] space-y-4 rounded-t-[24px] bg-[#F4F7FC] px-4 pt-4 pb-6 md:min-h-0 md:space-y-5 md:rounded-none md:bg-transparent md:p-0 dark:bg-slate-950">
                    {/* Header & Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="hidden md:block">
                            <div className="flex items-center gap-2.5">
                                <h1 className="text-xl font-bold text-slate-900 dark:text-white">Penilaian & Rapor Tahfidz</h1>
                                {saveStatus === 'saving' && (
                                    <span className="text-xs font-medium text-blue-600">Menyimpan...</span>
                                )}
                                {saveStatus === 'saved' && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                        <CheckCircle2 className="h-3 w-3" /> Tersimpan
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-slate-500">
                                Semester {activeSemester?.name ?? '-'} • Tahun Pelajaran {activeYear?.name ?? '-'} • {!isStudentView ? 'Ketik langsung nilai untuk mengubah (otomatis tersimpan)' : 'Format Kelancaran, Makhraj & Tajwid per Juz'}
                            </p>
                        </div>

                        <div className="grid w-full grid-cols-2 gap-2.5 md:flex md:w-auto md:items-center">
                            {!isStudentView && selectedStudent && (
                                <Button onClick={() => setAddOpen(true)} className="h-10 rounded-xl bg-[#0B57D0] text-xs font-bold text-white shadow-xs hover:bg-blue-700 md:h-9">
                                    <Plus className="mr-1.5 h-4 w-4" /> Tambah Surat
                                </Button>
                            )}
                            {selectedStudent && (
                                <a
                                    href={`/tahfidz/${selectedStudent.id}/pdf`}
                                    download
                                    onClick={(e) => {
                                        const bridge = (window as any).AndroidBridge;
                                        if (bridge?.downloadPdf) {
                                            e.preventDefault();
                                            bridge.downloadPdf(`${window.location.origin}/tahfidz/${selectedStudent.id}/pdf`);
                                        }
                                    }}
                                    className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 md:h-9 ${
                                        isStudentView ? 'col-span-2' : ''
                                    }`}
                                >
                                    <Download className="h-4 w-4" /> Download PDF
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Mobile Save Indicator */}
                    {!isStudentView && saveStatus !== 'idle' && (
                        <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 md:hidden dark:bg-emerald-950/60 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{saveStatus === 'saving' ? 'Menyimpan perubahan...' : 'Perubahan tersimpan otomatis'}</span>
                        </div>
                    )}

                    {/* Filters */}
                    {(!isStudentView || students.length > 1) && (
                        <div className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_10px_rgba(15,41,74,0.05)] md:grid-cols-2 dark:border-slate-800 dark:bg-slate-900">
                            {!isStudentView && (
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Kelas</Label>
                                    <select
                                        value={selectedClassroomId}
                                        onChange={(e) => handleClassroomChange(Number(e.target.value))}
                                        className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
                                    >
                                        {classrooms.map((c) => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div className="space-y-1.5" ref={studentDropdownRef}>
                                <Label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Santri / Siswa</Label>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStudentDropdownOpen((prev) => !prev);
                                            setStudentSearch('');
                                        }}
                                        className="flex h-10 w-full items-center justify-between rounded-xl border border-input bg-background px-3 text-left text-sm"
                                    >
                                        <span className="truncate">
                                            {selectedStudent ? `${selectedStudent.name} (${selectedStudent.nis})` : 'Pilih santri / siswa...'}
                                        </span>
                                        <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-slate-400" />
                                    </button>

                                    {studentDropdownOpen && (
                                        <div className="absolute z-30 mt-1.5 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                                            <div className="border-b border-slate-100 p-2 dark:border-slate-800">
                                                <div className="relative">
                                                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                                    <input
                                                        type="text"
                                                        value={studentSearch}
                                                        onChange={(e) => setStudentSearch(e.target.value)}
                                                        placeholder="Cari nama atau NIS santri..."
                                                        autoFocus
                                                        className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pr-2.5 pl-8 text-xs focus:border-[#0B57D0] focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                                                    />
                                                </div>
                                            </div>
                                            <div className="max-h-56 overflow-y-auto p-1">
                                                {filteredStudents.length === 0 ? (
                                                    <p className="px-3 py-3 text-center text-xs text-slate-500">
                                                        Santri tidak ditemukan.
                                                    </p>
                                                ) : (
                                                    filteredStudents.map((s) => {
                                                        const active = s.id === selectedStudent?.id;
                                                        return (
                                                            <button
                                                                key={s.id}
                                                                type="button"
                                                                onClick={() => {
                                                                    setStudentDropdownOpen(false);
                                                                    handleStudentChange(s.id);
                                                                }}
                                                                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                                                                    active
                                                                        ? 'bg-blue-50 font-bold text-[#0B57D0] dark:bg-blue-950/60 dark:text-blue-300'
                                                                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                                                                }`}
                                                            >
                                                                <span className="truncate">{s.name} <span className="text-slate-400">({s.nis})</span></span>
                                                                {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#0B57D0]" />}
                                                            </button>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {groupedByJuz.length === 0 ? (
                        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-xs dark:bg-slate-900">
                            <BookOpenCheck className="mx-auto mb-2 h-8 w-8 text-slate-400" />
                            Belum ada data penilaian Tahfidz untuk {selectedStudent?.name ?? 'santri ini'} pada semester ini.
                        </div>
                    ) : (
                        <>
                            {/* ANDROID MOBILE CARD VIEW (Direct Inline Editing!) */}
                            <div className="space-y-3.5 md:hidden">
                                {groupedByJuz.map(([juz, rows]) => {
                                    const avg = rows.reduce((sum, r) => sum + Number(r.nilai), 0) / rows.length;
                                    return (
                                        <div key={juz} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,41,74,0.06)] dark:border-slate-800 dark:bg-slate-900">
                                            {/* Juz Header */}
                                            <div className="flex items-center justify-between bg-gradient-to-r from-[#0B57D0] to-[#1D4ED8] px-4 py-2.5 text-white">
                                                <div className="flex items-center gap-2">
                                                    <span className="rounded-lg bg-white/20 px-2.5 py-0.5 text-xs font-extrabold tracking-wide">
                                                        JUZ {juz}
                                                    </span>
                                                    <span className="text-[11px] text-blue-100">{rows.length} Surat</span>
                                                </div>
                                                <div className="rounded-lg bg-white px-2.5 py-0.5 text-xs font-extrabold text-[#0B57D0]">
                                                    Rata-rata: {formatId(avg, true)}
                                                </div>
                                            </div>

                                            {/* Surah List */}
                                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                                {rows.map((r, idx) => (
                                                    <div key={r.id} className="p-3.5">
                                                        <div className="flex items-center justify-between gap-2">
                                                            <div className="flex min-w-0 flex-1 items-center gap-1.5">
                                                                <span className="text-xs font-bold text-slate-400">{idx + 1}.</span>
                                                                {isStudentView ? (
                                                                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{r.surah_name}</p>
                                                                ) : (
                                                                    <input
                                                                        type="text"
                                                                        value={r.surah_name}
                                                                        onChange={(e) => updateLocalField(r.id, 'surah_name', e.target.value)}
                                                                        onBlur={() => persistRow(r)}
                                                                        className="w-full rounded-lg border border-transparent bg-transparent px-1.5 py-0.5 text-sm font-bold text-slate-900 focus:border-blue-400 focus:bg-slate-50 focus:outline-none dark:text-white dark:focus:bg-slate-800"
                                                                    />
                                                                )}
                                                            </div>
                                                            <div className="flex shrink-0 items-center gap-1.5">
                                                                <Badge className="bg-emerald-100 px-2 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                                    Nilai {formatId(Number(r.nilai))}
                                                                </Badge>
                                                                {!isStudentView && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => router.delete(`/tahfidz/${r.id}`)}
                                                                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600 transition active:scale-95 dark:bg-rose-950/60 dark:text-rose-400"
                                                                        title="Hapus"
                                                                    >
                                                                        <Trash2 className="h-3.5 w-3.5" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                                                            <div className="rounded-xl bg-slate-50 px-2 py-1.5 dark:bg-slate-800/70">
                                                                <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Kelancaran</p>
                                                                {isStudentView ? (
                                                                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">{formatId(Number(r.kelancaran))}</p>
                                                                ) : (
                                                                    <input
                                                                        type="number"
                                                                        min={0}
                                                                        max={100}
                                                                        value={r.kelancaran}
                                                                        onChange={(e) => updateLocalField(r.id, 'kelancaran', e.target.value)}
                                                                        onBlur={() => persistRow(r)}
                                                                        className="mt-0.5 w-full rounded-md border border-slate-200 bg-white py-0.5 text-center text-xs font-extrabold text-slate-900 focus:border-[#0B57D0] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                                                    />
                                                                )}
                                                            </div>
                                                            <div className="rounded-xl bg-slate-50 px-2 py-1.5 dark:bg-slate-800/70">
                                                                <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Makhraj</p>
                                                                {isStudentView ? (
                                                                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">{formatId(Number(r.makhraj))}</p>
                                                                ) : (
                                                                    <input
                                                                        type="number"
                                                                        min={0}
                                                                        max={100}
                                                                        value={r.makhraj}
                                                                        onChange={(e) => updateLocalField(r.id, 'makhraj', e.target.value)}
                                                                        onBlur={() => persistRow(r)}
                                                                        className="mt-0.5 w-full rounded-md border border-slate-200 bg-white py-0.5 text-center text-xs font-extrabold text-slate-900 focus:border-[#0B57D0] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                                                    />
                                                                )}
                                                            </div>
                                                            <div className="rounded-xl bg-slate-50 px-2 py-1.5 dark:bg-slate-800/70">
                                                                <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">Tajwid</p>
                                                                {isStudentView ? (
                                                                    <p className="text-xs font-extrabold text-slate-900 dark:text-white">{formatId(Number(r.tajwid))}</p>
                                                                ) : (
                                                                    <input
                                                                        type="number"
                                                                        min={0}
                                                                        max={100}
                                                                        value={r.tajwid}
                                                                        onChange={(e) => updateLocalField(r.id, 'tajwid', e.target.value)}
                                                                        onBlur={() => persistRow(r)}
                                                                        className="mt-0.5 w-full rounded-md border border-slate-200 bg-white py-0.5 text-center text-xs font-extrabold text-slate-900 focus:border-[#0B57D0] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                                                                    />
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* DESKTOP FORMAL TABLE VIEW (Direct Inline Spreadsheet Editing!) */}
                            <div className="hidden space-y-4 md:block">
                                {groupedByJuz.map(([juz, rows]) => {
                                    const avg = rows.reduce((sum, r) => sum + Number(r.nilai), 0) / rows.length;
                                    return (
                                        <div key={juz} className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-900">
                                            <div className="border-b border-slate-300 bg-slate-50 px-4 py-2 text-xs font-extrabold tracking-wide text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                                                JUZ {juz}
                                            </div>
                                            <div className="overflow-x-auto">
                                                <table className="w-full border-collapse text-xs">
                                                    <thead>
                                                        <tr className="bg-[#9BC2E6] text-slate-950">
                                                            <th rowSpan={2} className="w-10 border border-slate-400 px-2 py-1.5 text-center font-bold">NO</th>
                                                            <th rowSpan={2} className="min-w-[180px] border border-slate-400 px-3 py-1.5 text-center font-bold">NAMA SURAT AL - QUR'AN</th>
                                                            <th colSpan={3} className="border border-slate-400 px-2 py-1 text-center font-bold">KRITERIA PENILAIAN</th>
                                                            <th rowSpan={2} className="w-16 border border-slate-400 px-2 py-1.5 text-center font-bold">NILAI</th>
                                                            {!isStudentView && (
                                                                <th rowSpan={2} className="w-12 border border-slate-400 px-2 py-1.5 text-center font-bold">AKSI</th>
                                                            )}
                                                        </tr>
                                                        <tr className="bg-[#9BC2E6] text-slate-950">
                                                            <th className="w-24 border border-slate-400 px-2 py-1 text-center font-bold">KELANCARAN</th>
                                                            <th className="w-24 border border-slate-400 px-2 py-1 text-center font-bold">MAKHRAJ</th>
                                                            <th className="w-24 border border-slate-400 px-2 py-1 text-center font-bold">TAJWID</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {rows.map((r, idx) => (
                                                            <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                                                <td className="border border-slate-300 px-2 py-1.5 text-center dark:border-slate-700">{idx + 1}</td>
                                                                <td className="border border-slate-300 px-2 py-1 font-medium dark:border-slate-700">
                                                                    {isStudentView ? (
                                                                        r.surah_name
                                                                    ) : (
                                                                        <input
                                                                            type="text"
                                                                            value={r.surah_name}
                                                                            onChange={(e) => updateLocalField(r.id, 'surah_name', e.target.value)}
                                                                            onBlur={() => persistRow(r)}
                                                                            className="w-full rounded px-1.5 py-1 text-xs font-medium focus:bg-blue-50 focus:outline-none dark:bg-transparent dark:focus:bg-slate-800"
                                                                        />
                                                                    )}
                                                                </td>
                                                                <td className="border border-slate-300 px-1.5 py-1 text-center dark:border-slate-700">
                                                                    {isStudentView ? (
                                                                        formatId(Number(r.kelancaran))
                                                                    ) : (
                                                                        <input
                                                                            type="number"
                                                                            min={0}
                                                                            max={100}
                                                                            value={r.kelancaran}
                                                                            onChange={(e) => updateLocalField(r.id, 'kelancaran', e.target.value)}
                                                                            onBlur={() => persistRow(r)}
                                                                            className="w-full rounded border border-transparent py-1 text-center text-xs focus:border-blue-400 focus:bg-blue-50 focus:outline-none dark:bg-transparent dark:focus:bg-slate-800"
                                                                        />
                                                                    )}
                                                                </td>
                                                                <td className="border border-slate-300 px-1.5 py-1 text-center dark:border-slate-700">
                                                                    {isStudentView ? (
                                                                        formatId(Number(r.makhraj))
                                                                    ) : (
                                                                        <input
                                                                            type="number"
                                                                            min={0}
                                                                            max={100}
                                                                            value={r.makhraj}
                                                                            onChange={(e) => updateLocalField(r.id, 'makhraj', e.target.value)}
                                                                            onBlur={() => persistRow(r)}
                                                                            className="w-full rounded border border-transparent py-1 text-center text-xs focus:border-blue-400 focus:bg-blue-50 focus:outline-none dark:bg-transparent dark:focus:bg-slate-800"
                                                                        />
                                                                    )}
                                                                </td>
                                                                <td className="border border-slate-300 px-1.5 py-1 text-center dark:border-slate-700">
                                                                    {isStudentView ? (
                                                                        formatId(Number(r.tajwid))
                                                                    ) : (
                                                                        <input
                                                                            type="number"
                                                                            min={0}
                                                                            max={100}
                                                                            value={r.tajwid}
                                                                            onChange={(e) => updateLocalField(r.id, 'tajwid', e.target.value)}
                                                                            onBlur={() => persistRow(r)}
                                                                            className="w-full rounded border border-transparent py-1 text-center text-xs focus:border-blue-400 focus:bg-blue-50 focus:outline-none dark:bg-transparent dark:focus:bg-slate-800"
                                                                        />
                                                                    )}
                                                                </td>
                                                                <td className="border border-slate-300 px-2 py-1.5 text-center font-bold dark:border-slate-700">{formatId(Number(r.nilai))}</td>
                                                                {!isStudentView && (
                                                                    <td className="border border-slate-300 px-2 py-1 text-center dark:border-slate-700">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => router.delete(`/tahfidz/${r.id}`)}
                                                                            className="text-rose-600 hover:text-rose-800"
                                                                            title="Hapus"
                                                                        >
                                                                            <Trash2 className="mx-auto h-3.5 w-3.5" />
                                                                        </button>
                                                                    </td>
                                                                )}
                                                            </tr>
                                                        ))}
                                                        <tr className="bg-slate-50 font-bold dark:bg-slate-800/60">
                                                            <td colSpan={5} className="border border-slate-300 px-3 py-2 text-center dark:border-slate-700">
                                                                NILAI RATA-RATA
                                                            </td>
                                                            <td className="border border-slate-300 px-2 py-2 text-center text-[#0B57D0] dark:border-slate-700 dark:text-blue-400">
                                                                {formatId(avg, true)}
                                                            </td>
                                                            {!isStudentView && <td className="border border-slate-300 dark:border-slate-700" />}
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </>
                    )}

                    {/* Catatan Guru Tahfidz */}
                    {selectedStudent && (
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_2px_10px_rgba(15,41,74,0.05)] dark:border-slate-800 dark:bg-slate-900">
                            <h2 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">Catatan Guru Tahfidz</h2>
                            {isStudentView ? (
                                <p className="rounded-xl bg-slate-50 p-3 text-xs italic leading-relaxed text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                    {note?.teacher_note || 'Belum ada catatan guru Tahfidz.'}
                                </p>
                            ) : (
                                <form onSubmit={submitNote} className="space-y-3">
                                    <textarea
                                        rows={3}
                                        value={noteForm.data.teacher_note}
                                        onChange={(e) => noteForm.setData('teacher_note', e.target.value)}
                                        placeholder="Tulis catatan capaian tajwid, kelancaran, dan motivasi hafalan santri..."
                                        className="w-full rounded-xl border border-input bg-background p-3 text-xs"
                                    />
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div>
                                            <Label className="text-xs">Tempat Penerbitan</Label>
                                            <Input value={noteForm.data.issued_place} onChange={(e) => noteForm.setData('issued_place', e.target.value)} className="h-9 text-xs" />
                                        </div>
                                        <div>
                                            <Label className="text-xs">Tanggal Penerbitan</Label>
                                            <Input type="date" value={noteForm.data.issued_date} onChange={(e) => noteForm.setData('issued_date', e.target.value)} className="h-9 text-xs" />
                                        </div>
                                    </div>
                                    <div className="flex justify-end">
                                        <Button type="submit" disabled={noteForm.processing} size="sm" className="w-full rounded-xl bg-[#0B57D0] text-white sm:w-auto">
                                            <Save className="mr-1.5 h-3.5 w-3.5" /> Simpan Catatan
                                        </Button>
                                    </div>
                                </form>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Tambah Surat */}
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Tambah Penilaian Surat Tahfidz</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={submitAdd} className="space-y-3">
                        <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-1">
                                <Label>Juz</Label>
                                <Input
                                    type="number"
                                    min={1}
                                    max={30}
                                    value={addForm.data.juz}
                                    onChange={(e) => addForm.setData('juz', Number(e.target.value))}
                                    required
                                />
                            </div>
                            <div className="col-span-2 space-y-1">
                                <Label>Nama Surat Al-Qur'an</Label>
                                <Input
                                    value={addForm.data.surah_name}
                                    onChange={(e) => addForm.setData('surah_name', e.target.value)}
                                    placeholder="Contoh: Al-Mulk"
                                    required
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                            <div className="space-y-1">
                                <Label>Kelancaran</Label>
                                <Input type="number" min={0} max={100} value={addForm.data.kelancaran} onChange={(e) => addForm.setData('kelancaran', Number(e.target.value))} required />
                            </div>
                            <div className="space-y-1">
                                <Label>Makhraj</Label>
                                <Input type="number" min={0} max={100} value={addForm.data.makhraj} onChange={(e) => addForm.setData('makhraj', Number(e.target.value))} required />
                            </div>
                            <div className="space-y-1">
                                <Label>Tajwid</Label>
                                <Input type="number" min={0} max={100} value={addForm.data.tajwid} onChange={(e) => addForm.setData('tajwid', Number(e.target.value))} required />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={addForm.processing} className="bg-[#0B57D0] text-white">Simpan</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
