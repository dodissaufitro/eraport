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
            <div className="-mx-4 -mt-4 min-h-[calc(100vh-7rem)] bg-[#0B57D0] md:mx-0 md:mt-0 md:min-h-0 md:bg-transparent">
                <div className="min-h-[calc(100vh-7rem)] space-y-4 rounded-t-[24px] bg-[#F4F7FC] px-4 pt-4 pb-6 md:min-h-0 md:space-y-5 md:rounded-none md:bg-transparent md:p-0 dark:bg-slate-950">
                    {/* Desktop Header */}
                    <div className="hidden flex-wrap items-center justify-between gap-3 md:flex">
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

                    {/* Mobile Android Action Card */}
                    {canProcess && classrooms.length > 0 && (
                        <div className="space-y-2.5 rounded-2xl bg-white p-3.5 shadow-[0_2px_12px_rgba(15,41,74,0.06)] md:hidden dark:bg-slate-900">
                            <div className="flex items-center gap-2">
                                <select
                                    value={genClassroomId}
                                    onChange={(e) => setGenClassroomId(Number(e.target.value))}
                                    className="h-10 w-24 shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-bold dark:border-slate-700 dark:bg-slate-800"
                                >
                                    {classrooms.map((c) => <option key={c.id} value={c.id}>Kelas {c.name}</option>)}
                                </select>
                                <Button onClick={handleGenerate} disabled={processingGen} className="h-10 flex-1 rounded-xl bg-[#0B57D0] text-xs font-bold text-white hover:bg-blue-700">
                                    <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${processingGen ? 'animate-spin' : ''}`} />
                                    Proses Rapor
                                </Button>
                            </div>
                            <a
                                href={`/report-cards/class-pdf?classroom_id=${genClassroomId}&semester_id=${filters.semester_id}`}
                                className="flex h-9 w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                            >
                                <Printer className="mr-1.5 h-3.5 w-3.5 text-[#0B57D0]" /> Cetak Rapor 1 Kelas (PDF)
                            </a>
                        </div>
                    )}

                    {/* Filters */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.get('/report-cards', { ...filters, search }, { preserveState: true });
                        }}
                        className="space-y-2 md:flex md:flex-wrap md:gap-2 md:space-y-0"
                    >
                        <div className="flex gap-2 md:w-64">
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama atau NIS siswa..."
                                className="h-10 rounded-xl bg-white shadow-2xs md:h-9 md:rounded-md dark:bg-slate-900"
                            />
                            <Button type="submit" variant="outline" className="h-10 rounded-xl bg-white px-3 shadow-2xs md:h-9 md:rounded-md dark:bg-slate-900">
                                <Search className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="grid grid-cols-3 gap-2 md:flex md:gap-2">
                            <select
                                value={filters.semester_id}
                                onChange={(e) => router.get('/report-cards', { ...filters, semester_id: e.target.value })}
                                className="h-9 truncate rounded-xl border border-input bg-white px-2 text-xs font-semibold shadow-2xs md:rounded-md md:px-3 md:text-sm dark:bg-slate-900"
                            >
                                {semesters.map((s) => (
                                    <option key={s.id} value={s.id}>
                                        {s.school_year?.name} - {s.name}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filters.classroom_id}
                                onChange={(e) => router.get('/report-cards', { ...filters, classroom_id: e.target.value })}
                                className="h-9 truncate rounded-xl border border-input bg-white px-2 text-xs font-semibold shadow-2xs md:rounded-md md:px-3 md:text-sm dark:bg-slate-900"
                            >
                                <option value="0">Semua Kelas</option>
                                {classrooms.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <select
                                value={filters.status}
                                onChange={(e) => router.get('/report-cards', { ...filters, status: e.target.value })}
                                className="h-9 truncate rounded-xl border border-input bg-white px-2 text-xs font-semibold shadow-2xs md:rounded-md md:px-3 md:text-sm dark:bg-slate-900"
                            >
                                <option value="">Semua Status</option>
                                <option value="draft">Draft</option>
                                <option value="pemeriksaan">Pemeriksaan</option>
                                <option value="disahkan">Disahkan</option>
                                <option value="diterbitkan">Diterbitkan</option>
                            </select>
                        </div>
                    </form>

                <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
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

                {/* Android Mobile Unified Card List */}
                <div className="divide-y divide-slate-100 rounded-2xl bg-white shadow-[0_2px_12px_rgba(15,41,74,0.06)] md:hidden dark:divide-slate-800 dark:bg-slate-900">
                    {paginated.data.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500">
                            Belum ada data rapor.
                        </div>
                    ) : (
                        paginated.data.map((rc) => {
                            const initials = (rc.student?.name ?? 'S')
                                .split(' ')
                                .slice(0, 2)
                                .map((n: string) => n[0])
                                .join('')
                                .toUpperCase();

                            return (
                                <div key={rc.id} className="space-y-2.5 px-4 py-3.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B57D0] text-xs font-extrabold text-white">
                                                {initials}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{rc.student?.name}</p>
                                                <p className="text-[11px] text-slate-500">NIS: {rc.student?.nis} • Kelas {rc.classroom?.name}</p>
                                            </div>
                                        </div>
                                        <Badge className={`shrink-0 ${statusMap[rc.status]?.cls ?? ''}`}>
                                            {statusMap[rc.status]?.label ?? rc.status}
                                        </Badge>
                                    </div>
                                    <div className="flex items-center justify-between pl-12 text-xs">
                                        <div>
                                            <span className="text-slate-500">Rata-rata: </span>
                                            <strong className="text-[#0B57D0]">{rc.average_score ?? '-'}</strong>
                                            <span className="ml-1.5 text-slate-400">#{rc.class_rank ?? '-'}</span>
                                        </div>
                                        <div className="flex gap-1.5">
                                            <Link href={`/report-cards/${rc.id}`} className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold">
                                                Preview
                                            </Link>
                                            <a href={`/report-cards/${rc.id}/pdf`} className="rounded-lg bg-[#0B57D0] px-3 py-1.5 text-[11px] font-semibold text-white">
                                                PDF
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
                </div>
            </div>
        </AppLayout>
    );
}
