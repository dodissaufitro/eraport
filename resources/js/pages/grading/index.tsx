import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { CheckCircle2, Download, Lock, Save, SlidersHorizontal, Upload } from 'lucide-react';
import { KeyboardEvent, useEffect, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Input & Rekap Nilai', href: '/grades' }];

interface GradeComponent {
    id: number;
    code: string;
    name: string;
    weight: number;
}

interface GradeRow {
    student_id: number;
    nis: string;
    name: string;
    scores: Record<string, number | null>;
    remedial_score: number | null;
    enrichment_score: number | null;
    final_score: number | null;
    predicate: string | null;
    description: string;
    status: 'draft' | 'final';
    is_locked: boolean;
}

export default function GradingIndex({
    classrooms,
    subjects,
    selectedClassroomId,
    selectedSubjectId,
    components,
    rows,
    isLocked,
}: {
    classrooms: { id: number; name: string }[];
    subjects: { id: number; code: string; name: string; kkm: number }[];
    selectedClassroomId: number;
    selectedSubjectId: number;
    components: GradeComponent[];
    rows: GradeRow[];
    isLocked: boolean;
}) {
    const [records, setRecords] = useState<GradeRow[]>(rows);
    const [saving, setSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [weightOpen, setWeightOpen] = useState(false);
    const [importOpen, setImportOpen] = useState(false);

    const activeSubject = subjects.find((s) => s.id === selectedSubjectId);
    const kkm = activeSubject?.kkm ?? 75;

    useEffect(() => {
        setRecords(rows);
        setHasChanges(false);
    }, [rows]);

    const weightForm = useForm({
        subject_id: selectedSubjectId || null,
        components: components.map((c) => ({ code: c.code, name: c.name, weight: c.weight })),
    });

    const importForm = useForm({
        classroom_id: selectedClassroomId,
        subject_id: selectedSubjectId,
        file: null as File | null,
    });

    const previewFinal = (row: GradeRow) => {
        let weighted = 0;
        let used = 0;
        for (const c of components) {
            const v = row.scores[c.code];
            if (v !== null && v !== undefined && !Number.isNaN(Number(v))) {
                weighted += Number(v) * c.weight;
                used += c.weight;
            }
        }
        if (used <= 0) return row.remedial_score ?? null;
        let base = weighted / used;
        if (row.remedial_score !== null && row.remedial_score > base) {
            base = Math.min(row.remedial_score, Math.max(kkm, base));
        }
        return Math.round(base * 100) / 100;
    };

    const previewPredicate = (score: number | null) => {
        if (score === null) return '-';
        if (score >= 90) return 'A';
        if (score >= 80) return 'B';
        if (score >= kkm) return 'C';
        return 'D';
    };

    const updateScore = (rowIdx: number, code: string, value: string) => {
        const num = value === '' ? null : Math.max(0, Math.min(100, Number(value)));
        setHasChanges(true);
        setRecords((prev) =>
            prev.map((r, i) => (i === rowIdx ? { ...r, scores: { ...r.scores, [code]: num } } : r)),
        );
    };

    const updateField = (rowIdx: number, field: keyof GradeRow, value: any) => {
        setHasChanges(true);
        setRecords((prev) => prev.map((r, i) => (i === rowIdx ? { ...r, [field]: value } : r)));
    };

    // Spreadsheet keyboard navigation (Enter / ArrowUp / ArrowDown)
    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, rowIdx: number, colIdx: number) => {
        if (e.key === 'ArrowDown' || e.key === 'Enter') {
            e.preventDefault();
            const next = document.querySelector<HTMLInputElement>(`[data-cell="${rowIdx + 1}-${colIdx}"]`);
            next?.focus();
            next?.select();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            const prev = document.querySelector<HTMLInputElement>(`[data-cell="${rowIdx - 1}-${colIdx}"]`);
            prev?.focus();
            prev?.select();
        }
    };

    const saveBulk = (status: 'draft' | 'final') => {
        setSaving(true);
        router.post(
            '/grades/bulk',
            {
                classroom_id: selectedClassroomId,
                subject_id: selectedSubjectId,
                status,
                records: records as any,
            },
            { onFinish: () => setSaving(false) },
        );
    };

    const changeFilter = (classroomId: number, subjectId: number) => {
        router.get('/grades', { classroom_id: classroomId, subject_id: subjectId });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Input Nilai Spreadsheet" />
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Input Nilai Akademik</h1>
                        <p className="text-xs text-slate-500">
                            Mode spreadsheet (gunakan tombol Panah Atas/Bawah atau Enter untuk berpindah baris) • KKM: {kkm}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" onClick={() => setWeightOpen(true)}>
                            <SlidersHorizontal className="mr-1.5 h-4 w-4" /> Bobot Nilai
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
                            <Upload className="mr-1.5 h-4 w-4" /> Import Excel
                        </Button>
                        <a
                            href={`/grades/export?classroom_id=${selectedClassroomId}&subject_id=${selectedSubjectId}`}
                            className="inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-xs font-medium hover:bg-accent"
                        >
                            <Download className="mr-1.5 h-4 w-4" /> Export Excel
                        </a>
                    </div>
                </div>

                {/* Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <Label className="text-xs">Kelas:</Label>
                            <select
                                value={selectedClassroomId}
                                onChange={(e) => changeFilter(Number(e.target.value), selectedSubjectId)}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div className="flex items-center gap-2">
                            <Label className="text-xs">Mata Pelajaran:</Label>
                            <select
                                value={selectedSubjectId}
                                onChange={(e) => changeFilter(selectedClassroomId, Number(e.target.value))}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                            </select>
                        </div>
                    </div>

                    {isLocked ? (
                        <Badge className="bg-amber-100 text-amber-900">
                            <Lock className="mr-1 h-3.5 w-3.5" /> Rapor Sudah Disahkan (Terkunci)
                        </Badge>
                    ) : (
                        <div className="flex flex-wrap items-center gap-2">
                            {hasChanges && (
                                <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                                    Perubahan belum disimpan
                                </Badge>
                            )}
                            <Button variant="outline" disabled={saving || records.length === 0} onClick={() => saveBulk('draft')}>
                                <Save className="mr-1.5 h-4 w-4" /> Simpan Draft
                            </Button>
                            <Button disabled={saving || records.length === 0} onClick={() => saveBulk('final')} className="bg-blue-700 text-white hover:bg-blue-800">
                                <CheckCircle2 className="mr-1.5 h-4 w-4" /> Finalisasi Nilai
                            </Button>
                        </div>
                    )}
                </div>

                {/* Desktop Spreadsheet Table */}
                <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full border-collapse text-left text-xs">
                        <thead className="bg-slate-50 uppercase text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                            <tr>
                                <th className="sticky left-0 z-10 border-b border-r bg-slate-50 px-3 py-3 dark:bg-slate-800">Siswa</th>
                                {components.map((c) => (
                                    <th key={c.id} className="w-20 border-b border-r px-2 py-3 text-center">
                                        {c.name}
                                        <div className="text-[10px] font-normal text-blue-600">{c.weight}%</div>
                                    </th>
                                ))}
                                <th className="w-20 border-b border-r px-2 py-3 text-center">Remedial</th>
                                <th className="w-20 border-b border-r px-2 py-3 text-center">Pengayaan</th>
                                <th className="w-20 border-b border-r bg-blue-50/70 px-2 py-3 text-center text-blue-900 dark:bg-blue-950/40 dark:text-blue-200">Akhir</th>
                                <th className="w-16 border-b border-r px-2 py-3 text-center">Pred</th>
                                <th className="min-w-52 border-b border-r px-3 py-3">Deskripsi Capaian</th>
                                <th className="w-20 border-b px-2 py-3 text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {records.map((r, rIdx) => {
                                const calcScore = previewFinal(r);
                                const calcPred = previewPredicate(calcScore);

                                return (
                                    <tr key={r.student_id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                                        <td className="sticky left-0 z-10 border-r bg-white px-3 py-2 dark:bg-slate-900">
                                            <div className="flex items-center gap-1.5">
                                                <p className="font-semibold text-slate-900 dark:text-white">{r.name}</p>
                                                {r.is_locked && (
                                                    <span title="Rapor sudah disahkan & terkunci">
                                                        <Lock className="h-3.5 w-3.5 text-amber-500" />
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[10px] text-slate-400">{r.nis}</p>
                                        </td>
                                        {components.map((c, cIdx) => (
                                            <td key={c.id} className="border-r p-1">
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={100}
                                                    disabled={r.is_locked}
                                                    data-cell={`${rIdx}-${cIdx}`}
                                                    onFocus={(e) => e.target.select()}
                                                    onKeyDown={(e) => handleKeyDown(e, rIdx, cIdx)}
                                                    value={r.scores[c.code] ?? ''}
                                                    onChange={(e) => updateScore(rIdx, c.code, e.target.value)}
                                                    placeholder="-"
                                                    className={`h-8 w-full rounded-md border px-1 text-center text-xs font-medium transition focus:outline-none ${
                                                        r.is_locked
                                                            ? 'cursor-not-allowed border-transparent bg-slate-100/70 text-slate-400 dark:bg-slate-800/50'
                                                            : 'cursor-text border-slate-200/80 bg-slate-50/50 hover:border-blue-400 hover:bg-blue-50/40 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/70 dark:bg-slate-800/40 dark:hover:border-blue-500 dark:focus:bg-slate-900'
                                                    }`}
                                                />
                                            </td>
                                        ))}
                                        <td className="border-r p-1">
                                            <input
                                                type="number"
                                                min={0}
                                                max={100}
                                                disabled={r.is_locked}
                                                data-cell={`${rIdx}-${components.length}`}
                                                onFocus={(e) => e.target.select()}
                                                onKeyDown={(e) => handleKeyDown(e, rIdx, components.length)}
                                                value={r.remedial_score ?? ''}
                                                onChange={(e) => updateField(rIdx, 'remedial_score', e.target.value === '' ? null : Number(e.target.value))}
                                                placeholder="-"
                                                className={`h-8 w-full rounded-md border px-1 text-center text-xs transition focus:outline-none ${
                                                    r.is_locked
                                                        ? 'cursor-not-allowed border-transparent bg-slate-100/70 text-slate-400 dark:bg-slate-800/50'
                                                        : 'cursor-text border-slate-200/80 bg-slate-50/50 hover:border-blue-400 hover:bg-blue-50/40 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/70 dark:bg-slate-800/40 dark:hover:border-blue-500 dark:focus:bg-slate-900'
                                                }`}
                                            />
                                        </td>
                                        <td className="border-r p-1">
                                            <input
                                                type="number"
                                                min={0}
                                                max={100}
                                                disabled={r.is_locked}
                                                data-cell={`${rIdx}-${components.length + 1}`}
                                                onFocus={(e) => e.target.select()}
                                                onKeyDown={(e) => handleKeyDown(e, rIdx, components.length + 1)}
                                                value={r.enrichment_score ?? ''}
                                                onChange={(e) => updateField(rIdx, 'enrichment_score', e.target.value === '' ? null : Number(e.target.value))}
                                                placeholder="-"
                                                className={`h-8 w-full rounded-md border px-1 text-center text-xs transition focus:outline-none ${
                                                    r.is_locked
                                                        ? 'cursor-not-allowed border-transparent bg-slate-100/70 text-slate-400 dark:bg-slate-800/50'
                                                        : 'cursor-text border-slate-200/80 bg-slate-50/50 hover:border-blue-400 hover:bg-blue-50/40 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/70 dark:bg-slate-800/40 dark:hover:border-blue-500 dark:focus:bg-slate-900'
                                                }`}
                                            />
                                        </td>
                                        <td className="border-r bg-blue-50/40 px-2 py-2 text-center font-bold text-blue-800 dark:bg-blue-950/20 dark:text-blue-300">
                                            {calcScore ?? '-'}
                                        </td>
                                        <td className="border-r px-2 py-2 text-center font-bold">{calcPred}</td>
                                        <td className="border-r p-1">
                                            <input
                                                type="text"
                                                disabled={r.is_locked}
                                                value={r.description}
                                                onChange={(e) => updateField(rIdx, 'description', e.target.value)}
                                                placeholder="Otomatis jika dikosongkan..."
                                                className={`h-8 w-full rounded-md border px-2 text-xs transition focus:outline-none ${
                                                    r.is_locked
                                                        ? 'cursor-not-allowed border-transparent bg-slate-100/70 text-slate-400 dark:bg-slate-800/50'
                                                        : 'cursor-text border-slate-200/80 bg-slate-50/50 hover:border-blue-400 hover:bg-blue-50/40 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/70 dark:bg-slate-800/40 dark:hover:border-blue-500 dark:focus:bg-slate-900'
                                                }`}
                                            />
                                        </td>
                                        <td className="px-2 py-2 text-center">
                                            <Badge className={r.status === 'final' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}>
                                                {r.status}
                                            </Badge>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Android Mobile Card Input */}
                <div className="space-y-3 md:hidden">
                    {records.map((r, rIdx) => {
                        const calcScore = previewFinal(r);
                        return (
                            <div key={r.student_id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                                <div className="mb-3 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold">{r.name}</p>
                                        <p className="text-xs text-slate-500">NIS: {r.nis}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-lg font-bold text-blue-700">{calcScore ?? '-'}</span>
                                        <span className="ml-1 text-xs font-bold">({previewPredicate(calcScore)})</span>
                                    </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2 text-xs">
                                    {components.map((c) => (
                                        <div key={c.id}>
                                            <span className="text-[11px] text-slate-500">{c.name}</span>
                                            <Input
                                                type="number"
                                                min={0}
                                                max={100}
                                                disabled={r.is_locked}
                                                value={r.scores[c.code] ?? ''}
                                                onChange={(e) => updateScore(rIdx, c.code, e.target.value)}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Weight Modal */}
            <Dialog open={weightOpen} onOpenChange={setWeightOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Konfigurasi Bobot Penilaian (%)</DialogTitle></DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            weightForm.post('/grades/weights', { onSuccess: () => setWeightOpen(false) });
                        }}
                        className="space-y-3"
                    >
                        {weightForm.data.components.map((comp, idx) => (
                            <div key={comp.code} className="flex items-center justify-between gap-3">
                                <Label className="w-40">{comp.name}</Label>
                                <Input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={comp.weight}
                                    onChange={(e) => {
                                        const next = [...weightForm.data.components];
                                        next[idx].weight = Number(e.target.value);
                                        weightForm.setData('components', next);
                                    }}
                                />
                            </div>
                        ))}
                        <p className="text-xs text-slate-500">
                            Total Bobot: <strong>{weightForm.data.components.reduce((a, b) => a + Number(b.weight), 0)}%</strong> (harus 100%)
                        </p>
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setWeightOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={weightForm.processing} className="bg-blue-700 text-white">Simpan Bobot</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Import Modal */}
            <Dialog open={importOpen} onOpenChange={setImportOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Import Nilai dari Excel</DialogTitle></DialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            importForm.post('/grades/import', { forceFormData: true, onSuccess: () => setImportOpen(false) });
                        }}
                        className="space-y-4"
                    >
                        <p className="text-xs text-slate-500">Gunakan file hasil Export Excel agar format kolom komponen sesuai.</p>
                        <Input type="file" accept=".xlsx,.xls,.csv" required onChange={(e) => importForm.setData('file', e.target.files?.[0] ?? null)} />
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" onClick={() => setImportOpen(false)}>Batal</Button>
                            <Button type="submit" disabled={importForm.processing} className="bg-blue-700 text-white">Import</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
