import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { PaginatedData, SharedData, type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Download, Eye, FileText, Printer, RefreshCw, Search } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'E-Rapor Digital', href: '/report-cards' }];

const statusMap: Record<string, { label: string; cls: string }> = {
    draft: { label: 'Draft', cls: 'bg-slate-100 text-slate-700' },
    pemeriksaan: { label: 'Pemeriksaan', cls: 'bg-amber-100 text-amber-800' },
    disahkan: { label: 'Disahkan', cls: 'bg-blue-100 text-blue-800' },
    diterbitkan: { label: 'Diterbitkan', cls: 'bg-emerald-100 text-emerald-800' },
};

export default function ReportCardsIndex({
    isStudentView,
    reportCards,
    classrooms,
    semesters,
    filters,
}: {
    isStudentView: boolean;
    reportCards: any[] | PaginatedData<any>;
    classrooms: { id: number; name: string }[];
    semesters: { id: number; name: string; school_year?: { name: string } }[];
    filters: { semester_id: number; classroom_id: number; status: string; search: string };
}) {
    const { auth } = usePage<SharedData>().props;
    const roles = auth.user?.roles ?? [];
    const canProcess = roles.includes('super_admin') || roles.includes('admin_sekolah') || roles.includes('wali_kelas');

    const [search, setSearch] = useState(filters.search ?? '');
    const [genClassroomId, setGenClassroomId] = useState<number>(filters.classroom_id || classrooms[0]?.id || 0);
    const [processingGen, setProcessingGen] = useState(false);

    if (isStudentView) {
        const list = Array.isArray(reportCards) ? reportCards : reportCards.data;
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="E-Rapor Digital" />
                <div className="space-y-5">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Rapor Digital & Arsip</h1>
                        <p className="text-xs text-slate-500">Daftar rapor resmi yang telah disahkan dan diterbitkan</p>
                    </div>

                    {list.length === 0 ? (
                        <div className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500 dark:bg-slate-900">
                            Belum ada rapor yang diterbitkan.
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {list.map((rc: any) => (
                                <div key={rc.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <Badge className="bg-emerald-100 text-emerald-800">
                                                {statusMap[rc.status]?.label ?? rc.status}
                                            </Badge>
                                            <h2 className="mt-2 text-lg font-bold">{rc.student?.name}</h2>
                                            <p className="text-xs text-slate-500">
                                                Kelas {rc.classroom?.name} • TA {rc.semester?.school_year?.name} • Smt {rc.semester?.name}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-slate-500">Rata-rata</p>
                                            <p className="text-xl font-bold text-blue-700">{rc.average_score ?? '-'}</p>
                                        </div>
                                    </div>
                                    <div className="mt-4 flex gap-2">
                                        <Link
                                            href={`/report-cards/${rc.id}`}
                                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                                        >
                                            <Eye className="h-4 w-4" /> Buka Rapor
                                        </Link>
                                        <a
                                            href={`/report-cards/${rc.id}/pdf`}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                                        >
                                            <Download className="h-4 w-4" /> PDF
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </AppLayout>
        );
    }

    const paginated = reportCards as PaginatedData<any>;

    const handleGenerate = () => {
        if (!genClassroomId) return;
        setProcessingGen(true);
        router.post(
            '/report-cards/generate-class',
            { classroom_id: genClassroomId, semester_id: filters.semester_id },
            { onFinish: () => setProcessingGen(false) },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Manajemen E-Rapor" />
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">E-Rapor Digital & Arsip</h1>
                        <p className="text-xs text-slate-500">Proses rapor per kelas, validasi Kepala Sekolah, dan cetak PDF massal</p>
                    </div>

                    {canProcess && classrooms.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={genClassroomId}
                                onChange={(e) => setGenClassroomId(Number(e.target.value))}
                                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                            >
                                {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <Button onClick={handleGenerate} disabled={processingGen} className="bg-blue-700 text-white hover:bg-blue-800">
                                <RefreshCw className={`mr-1.5 h-4 w-4 ${processingGen ? 'animate-spin' : ''}`} />
                                Proses Rapor Kelas
                            </Button>
                            <a
                                href={`/report-cards/class-pdf?classroom_id=${genClassroomId}&semester_id=${filters.semester_id}`}
                                className="inline-flex h-9 items-center rounded-md border border-input bg-background px-3 text-xs font-medium hover:bg-accent"
                            >
                                <Printer className="mr-1.5 h-4 w-4" /> Cetak 1 Kelas (PDF)
                            </a>
                        </div>
                    )}
                </div>

                {/* Filters */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.get('/report-cards', { ...filters, search }, { preserveState: true });
                    }}
                    className="flex flex-wrap gap-2"
                >
                    <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau NIS siswa..." className="max-w-xs" />
                    <select
                        value={filters.semester_id}
                        onChange={(e) => router.get('/report-cards', { ...filters, semester_id: e.target.value })}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        {semesters.map((s) => (
                            <option key={s.id} value={s.id}>
                                TA {s.school_year?.name} - {s.name}
                            </option>
                        ))}
                    </select>
                    <select
                        value={filters.classroom_id}
                        onChange={(e) => router.get('/report-cards', { ...filters, classroom_id: e.target.value })}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="0">Semua Kelas</option>
                        {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <select
                        value={filters.status}
                        onChange={(e) => router.get('/report-cards', { ...filters, status: e.target.value })}
                        className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                        <option value="">Semua Status</option>
                        <option value="draft">Draft</option>
                        <option value="pemeriksaan">Pemeriksaan</option>
                        <option value="disahkan">Disahkan</option>
                        <option value="diterbitkan">Diterbitkan</option>
                    </select>
                    <Button type="submit" variant="outline"><Search className="h-4 w-4" /></Button>
                </form>

                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-4 py-3">Siswa</th>
                                <th className="px-4 py-3">Kelas</th>
                                <th className="px-4 py-3 text-center">Rata-rata</th>
                                <th className="px-4 py-3 text-center">Peringkat</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {paginated.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                                        Belum ada data rapor. Klik "Proses Rapor Kelas" untuk menghasilkan rapor dari nilai siswa.
                                    </td>
                                </tr>
                            ) : (
                                paginated.data.map((rc) => (
                                    <tr key={rc.id}>
                                        <td className="px-4 py-3">
                                            <p className="font-semibold">{rc.student?.name}</p>
                                            <p className="text-xs text-slate-500">NIS: {rc.student?.nis}</p>
                                        </td>
                                        <td className="px-4 py-3">{rc.classroom?.name}</td>
                                        <td className="px-4 py-3 text-center font-bold text-blue-700">{rc.average_score ?? '-'}</td>
                                        <td className="px-4 py-3 text-center">#{rc.class_rank ?? '-'}</td>
                                        <td className="px-4 py-3">
                                            <Badge className={statusMap[rc.status]?.cls ?? ''}>
                                                {statusMap[rc.status]?.label ?? rc.status}
                                            </Badge>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex justify-end gap-1.5">
                                                <Link
                                                    href={`/report-cards/${rc.id}`}
                                                    className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                                                >
                                                    <FileText className="h-3.5 w-3.5" /> Preview
                                                </Link>
                                                <a
                                                    href={`/report-cards/${rc.id}/pdf`}
                                                    className="inline-flex items-center gap-1 rounded-md bg-blue-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-800"
                                                >
                                                    <Download className="h-3.5 w-3.5" /> PDF
                                                </a>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <Pagination links={paginated.links} />
            </div>
        </AppLayout>
    );
}
