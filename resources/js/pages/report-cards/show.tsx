import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { SharedData, type BreadcrumbItem } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, Download, Lock, Printer, Send, Unlock } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'E-Rapor Digital', href: '/report-cards' },
    { title: 'Preview Rapor', href: '#' },
];

export default function ReportCardShow({
    reportCard,
    school,
    extracurriculars,
    waliNote,
    qrSvg,
}: {
    reportCard: any;
    school: any;
    extracurriculars: any[];
    waliNote: string;
    qrSvg: string;
    verifyUrl: string;
}) {
    const { auth } = usePage<SharedData>().props;
    const roles = auth.user?.roles ?? [];
    const isKepsek = roles.includes('super_admin') || roles.includes('kepala_sekolah');
    const isWaliOrAdmin = roles.includes('super_admin') || roles.includes('admin_sekolah') || roles.includes('wali_kelas');

    const [reopenModal, setReopenModal] = useState(false);
    const [revisionNotes, setRevisionNotes] = useState('');
    const [mobileTab, setMobileTab] = useState<'preview' | 'download'>('preview');

    const detailForm = useForm({
        promotion_status: reportCard.promotion_status ?? 'belum_ditentukan',
        achievements: reportCard.achievements ?? '',
        wali_note: waliNote ?? '',
    });

    const transition = (action: 'submit' | 'approve' | 'publish' | 'reopen', notes?: string) => {
        router.post(
            `/report-cards/${reportCard.id}/transition`,
            { action, notes },
            { onSuccess: () => setReopenModal(false) },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Rapor - ${reportCard.student?.name}`} />

            <div className="-mx-4 -mt-4 min-h-[calc(100vh-7rem)] bg-[#0B57D0] md:mx-0 md:mt-0 md:min-h-0 md:bg-transparent">
                <div className="mx-auto max-w-4xl space-y-4 rounded-t-[24px] bg-[#F4F7FC] px-4 pt-4 pb-6 md:space-y-5 md:rounded-none md:bg-transparent md:p-0 dark:bg-slate-950">
                {/* Mobile Android Pill Tabs (Preview | Download) */}
                <div className="grid grid-cols-2 rounded-xl bg-slate-200/60 p-1 md:hidden dark:bg-slate-900">
                    <button
                        type="button"
                        onClick={() => setMobileTab('preview')}
                        className={`rounded-lg py-2 text-xs font-bold transition ${
                            mobileTab === 'preview' ? 'border-b-2 border-[#0B57D0] bg-white text-[#0B57D0] shadow-2xs' : 'text-slate-500'
                        }`}
                    >
                        Preview
                    </button>
                    <a
                        href={`/report-cards/${reportCard.id}/pdf`}
                        onClick={() => setMobileTab('download')}
                        className={`rounded-lg py-2 text-center text-xs font-bold transition ${
                            mobileTab === 'download' ? 'border-b-2 border-[#0B57D0] bg-white text-[#0B57D0] shadow-2xs' : 'text-slate-500'
                        }`}
                    >
                        Download
                    </a>
                </div>

                {/* Mobile Compact Rapor Document Card */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-[0_2px_12px_rgba(15,41,74,0.06)] md:hidden">
                    <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
                        <img src="/images/logo-mahad.png" alt="Logo" className="h-11 w-11 shrink-0 object-contain" />
                        <div className="flex-1 text-center">
                            <p className="text-[10px] font-bold uppercase text-slate-600">Sistem Penilaian Digital</p>
                            <p className="text-xs font-extrabold uppercase text-slate-900">{school?.name}</p>
                            <p className="text-[9px] text-slate-500">NPSN: {school?.npsn} • {school?.city}</p>
                        </div>
                    </div>

                    <p className="my-3 text-center text-sm font-extrabold uppercase tracking-wide text-slate-900">RAPOR PESERTA DIDIK</p>

                    <div className="mb-3 space-y-0.5 text-[11px]">
                        <p><span className="inline-block w-24 text-slate-500">Nama</span>: <strong>{reportCard.student?.name}</strong></p>
                        <p><span className="inline-block w-24 text-slate-500">NIS</span>: {reportCard.student?.nis}</p>
                        <p><span className="inline-block w-24 text-slate-500">NISN</span>: {reportCard.student?.nisn || '-'}</p>
                        <p><span className="inline-block w-24 text-slate-500">Kelas</span>: {reportCard.classroom?.name}</p>
                        <p><span className="inline-block w-24 text-slate-500">Tahun Ajaran</span>: {reportCard.school_year?.name}</p>
                        <p><span className="inline-block w-24 text-slate-500">Semester</span>: {reportCard.semester?.semester_number} ({reportCard.semester?.name})</p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="mb-4 w-full border-collapse border border-slate-300 text-[10px]">
                            <thead className="bg-slate-50 text-slate-800">
                                <tr>
                                    <th className="border border-slate-300 px-1.5 py-1.5 text-center">No</th>
                                    <th className="border border-slate-300 px-2 py-1.5 text-left">Mata Pelajaran</th>
                                    <th className="border border-slate-300 px-1.5 py-1.5 text-center">Nilai</th>
                                    <th className="border border-slate-300 px-2 py-1.5 text-left">Deskripsi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(reportCard.subjects ?? []).map((sub: any, idx: number) => {
                                    const descLabel = sub.predicate === 'A' ? 'Sangat Baik' : sub.predicate === 'B' ? 'Baik' : sub.predicate === 'C' ? 'Cukup' : 'Kurang';
                                    return (
                                        <tr key={sub.id}>
                                            <td className="border border-slate-300 px-1.5 py-1 text-center">{idx + 1}</td>
                                            <td className="border border-slate-300 px-2 py-1 font-medium">{sub.subject_name}</td>
                                            <td className="border border-slate-300 px-1.5 py-1 text-center font-bold">{sub.final_score ?? '-'}</td>
                                            <td className="border border-slate-300 px-2 py-1">{descLabel}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex items-end justify-between gap-2 pt-2 text-[10px]">
                        <div className="text-center">
                            <img src={qrSvg} alt="QR Verifikasi" className="h-20 w-20" />
                        </div>
                        <div className="text-left">
                            <p>{reportCard.issued_place}, {reportCard.issued_date?.slice(0, 10)}</p>
                            <p>Kepala Sekolah</p>
                            <div className="h-10" />
                            <p className="font-bold">{reportCard.principal_name || school?.principal_name}</p>
                            <p className="text-[9px] text-slate-500">NIP. {reportCard.principal_nip || school?.principal_nip}</p>
                        </div>
                    </div>
                </div>

                {/* Action Toolbar (Hidden when printing) */}
                <div className="hidden flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:flex print:hidden dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex items-center gap-2">
                        <Badge className={reportCard.is_locked ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}>
                            {reportCard.is_locked ? <Lock className="mr-1 h-3.5 w-3.5" /> : null}
                            Status: {reportCard.status.toUpperCase()}
                        </Badge>
                        {reportCard.class_rank && <Badge variant="outline">Peringkat #{reportCard.class_rank}</Badge>}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" onClick={() => window.print()}>
                            <Printer className="mr-1.5 h-4 w-4" /> Cetak
                        </Button>
                        <a
                            href={`/report-cards/${reportCard.id}/pdf`}
                            onClick={(e) => {
                                const bridge = (window as any).AndroidBridge;
                                if (bridge?.downloadPdf) {
                                    e.preventDefault();
                                    bridge.downloadPdf(`${window.location.origin}/report-cards/${reportCard.id}/pdf`);
                                }
                            }}
                            className="inline-flex h-8 items-center rounded-md bg-blue-700 px-3 text-xs font-semibold text-white hover:bg-blue-800"
                        >
                            <Download className="mr-1.5 h-4 w-4" /> Unduh PDF
                        </a>
                        <a
                            href={`/tahfidz/${reportCard.student_id}/pdf`}
                            download
                            onClick={(e) => {
                                const bridge = (window as any).AndroidBridge;
                                if (bridge?.downloadPdf) {
                                    e.preventDefault();
                                    bridge.downloadPdf(`${window.location.origin}/tahfidz/${reportCard.student_id}/pdf`);
                                }
                            }}
                            className="inline-flex h-8 items-center rounded-md bg-teal-700 px-3 text-xs font-semibold text-white hover:bg-teal-800"
                        >
                            <Download className="mr-1.5 h-4 w-4" /> Rapor Tahfidz (PDF)
                        </a>

                        {isWaliOrAdmin && !reportCard.is_locked && reportCard.status === 'draft' && (
                            <Button size="sm" variant="outline" onClick={() => transition('submit')}>
                                <Send className="mr-1.5 h-4 w-4" /> Ajukan Pengesahan
                            </Button>
                        )}

                        {isKepsek && !reportCard.is_locked && (
                            <Button size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => transition('publish')}>
                                <CheckCircle2 className="mr-1.5 h-4 w-4" /> Sahkan & Terbitkan
                            </Button>
                        )}

                        {isKepsek && reportCard.is_locked && (
                            <Button size="sm" variant="destructive" onClick={() => setReopenModal(true)}>
                                <Unlock className="mr-1.5 h-4 w-4" /> Buka Revisi Resmi
                            </Button>
                        )}
                    </div>
                </div>

                {/* Formal Rapor Document Sheet (Desktop) */}
                <div className="hidden rounded-2xl border border-slate-300 bg-white p-6 text-slate-900 shadow-sm md:block md:p-10 print:block print:border-0 print:p-0 print:shadow-none">
                    {/* Kop Sekolah */}
                    <div className="border-b-4 border-double border-blue-900 pb-4 text-center">
                        <h1 className="text-xl font-bold uppercase tracking-wide text-blue-950">{school?.name}</h1>
                        <p className="text-xs text-slate-600">
                            NPSN: {school?.npsn} • {school?.address}, {school?.city}, {school?.province}
                        </p>
                        <p className="text-xs text-slate-600">
                            Telp: {school?.phone} • Email: {school?.email}
                        </p>
                    </div>

                    <h2 className="my-5 text-center text-base font-bold uppercase tracking-wider">
                        Laporan Hasil Belajar Siswa (Rapor)
                    </h2>

                    {/* Identitas Siswa */}
                    <div className="mb-6 grid gap-2 text-sm md:grid-cols-2">
                        <div className="space-y-1">
                            <p><span className="inline-block w-32 text-slate-500">Nama Siswa</span>: <strong>{reportCard.student?.name}</strong></p>
                            <p><span className="inline-block w-32 text-slate-500">NIS / NISN</span>: {reportCard.student?.nis} / {reportCard.student?.nisn || '-'}</p>
                            <p><span className="inline-block w-32 text-slate-500">Sekolah</span>: {school?.name}</p>
                        </div>
                        <div className="space-y-1">
                            <p><span className="inline-block w-32 text-slate-500">Kelas</span>: {reportCard.classroom?.name}</p>
                            <p><span className="inline-block w-32 text-slate-500">Semester</span>: {reportCard.semester?.name} ({reportCard.semester?.semester_number})</p>
                            <p><span className="inline-block w-32 text-slate-500">Tahun Ajaran</span>: {reportCard.school_year?.name}</p>
                        </div>
                    </div>

                    {/* A. Nilai Akademik */}
                    <h3 className="mb-2 text-xs font-bold uppercase text-blue-900">A. Nilai Akademik</h3>
                    <div className="mb-6 overflow-x-auto">
                        <table className="w-full border-collapse border border-slate-400 text-xs">
                            <thead className="bg-blue-50 text-blue-950">
                                <tr>
                                    <th className="border border-slate-400 px-2 py-2 text-center">No</th>
                                    <th className="border border-slate-400 px-3 py-2 text-left">Mata Pelajaran</th>
                                    <th className="border border-slate-400 px-2 py-2 text-center">KKM</th>
                                    <th className="border border-slate-400 px-2 py-2 text-center">Nilai</th>
                                    <th className="border border-slate-400 px-2 py-2 text-center">Predikat</th>
                                    <th className="border border-slate-400 px-3 py-2 text-left">Deskripsi Capaian</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(reportCard.subjects ?? []).map((sub: any, idx: number) => (
                                    <tr key={sub.id}>
                                        <td className="border border-slate-400 px-2 py-2 text-center">{idx + 1}</td>
                                        <td className="border border-slate-400 px-3 py-2 font-medium">{sub.subject_name}</td>
                                        <td className="border border-slate-400 px-2 py-2 text-center">{sub.kkm}</td>
                                        <td className="border border-slate-400 px-2 py-2 text-center font-bold">{sub.final_score ?? '-'}</td>
                                        <td className="border border-slate-400 px-2 py-2 text-center font-semibold">{sub.predicate ?? '-'}</td>
                                        <td className="border border-slate-400 px-3 py-2">{sub.description || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* B. Ekstrakurikuler */}
                    <h3 className="mb-2 text-xs font-bold uppercase text-blue-900">B. Ekstrakurikuler</h3>
                    <table className="mb-6 w-full border-collapse border border-slate-400 text-xs">
                        <thead className="bg-blue-50 text-blue-950">
                            <tr>
                                <th className="border border-slate-400 px-2 py-2 text-center">No</th>
                                <th className="border border-slate-400 px-3 py-2 text-left">Kegiatan</th>
                                <th className="border border-slate-400 px-2 py-2 text-center">Predikat</th>
                                <th className="border border-slate-400 px-3 py-2 text-left">Keterangan</th>
                            </tr>
                        </thead>
                        <tbody>
                            {extracurriculars.length === 0 ? (
                                <tr><td colSpan={4} className="border border-slate-400 px-3 py-2 text-center text-slate-500">Tidak ada data ekstrakurikuler.</td></tr>
                            ) : (
                                extracurriculars.map((ex, idx) => (
                                    <tr key={ex.id}>
                                        <td className="border border-slate-400 px-2 py-2 text-center">{idx + 1}</td>
                                        <td className="border border-slate-400 px-3 py-2">{ex.extracurricular?.name}</td>
                                        <td className="border border-slate-400 px-2 py-2 text-center font-semibold">{ex.grade}</td>
                                        <td className="border border-slate-400 px-3 py-2">{ex.description || '-'}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>

                    {/* C. Ketidakhadiran & Prestasi */}
                    <h3 className="mb-2 text-xs font-bold uppercase text-blue-900">C. Ketidakhadiran & Prestasi</h3>
                    <div className="mb-6 grid gap-4 md:grid-cols-2">
                        <table className="w-full border-collapse border border-slate-400 text-xs">
                            <tbody>
                                <tr><td className="border border-slate-400 px-3 py-1.5">Sakit</td><td className="border border-slate-400 px-3 py-1.5">{reportCard.sick_days} hari</td></tr>
                                <tr><td className="border border-slate-400 px-3 py-1.5">Izin</td><td className="border border-slate-400 px-3 py-1.5">{reportCard.permission_days} hari</td></tr>
                                <tr><td className="border border-slate-400 px-3 py-1.5">Tanpa Keterangan</td><td className="border border-slate-400 px-3 py-1.5">{reportCard.absent_days} hari</td></tr>
                            </tbody>
                        </table>
                        <div className="border border-slate-400 bg-slate-50 p-3 text-xs">
                            <p className="font-bold">Prestasi Siswa:</p>
                            <p className="mt-1">{reportCard.achievements || '-'}</p>
                        </div>
                    </div>

                    {/* D. Catatan Wali Kelas */}
                    <h3 className="mb-2 text-xs font-bold uppercase text-blue-900">D. Catatan Wali Kelas</h3>
                    <div className="mb-6 border border-slate-400 bg-slate-50 p-3 text-xs">
                        {waliNote || 'Pertahankan prestasi dan tingkatkan terus semangat belajar.'}
                    </div>

                    {/* Tanda Tangan & QR Code */}
                    <div className="mt-8 grid grid-cols-3 items-start gap-4 text-center text-xs">
                        <div>
                            <p>Mengetahui,</p>
                            <p>Orang Tua / Wali</p>
                            <div className="h-16" />
                            <p className="font-bold">( .............................. )</p>
                        </div>
                        <div className="flex flex-col items-center">
                            <img src={qrSvg} alt="QR Verifikasi Rapor" className="h-20 w-20" />
                            <p className="mt-1 text-[10px] text-slate-500">Kode: {reportCard.verification_code}</p>
                        </div>
                        <div>
                            <p>{reportCard.issued_place}, {reportCard.issued_date?.slice(0, 10)}</p>
                            <p>Wali Kelas</p>
                            <div className="h-16" />
                            <p className="font-bold underline">{reportCard.homeroom_teacher_name || '-'}</p>
                            <p>NIP. {reportCard.homeroom_teacher_nip || '-'}</p>
                        </div>
                    </div>

                    <div className="mt-6 text-center text-xs">
                        <p>Mengetahui, Kepala Sekolah</p>
                        <div className="h-16" />
                        <p className="font-bold underline">{reportCard.principal_name || school?.principal_name}</p>
                        <p>NIP. {reportCard.principal_nip || school?.principal_nip}</p>
                    </div>
                </div>

                {/* Editable Metadata Form for Wali Kelas when unlocked */}
                {isWaliOrAdmin && !reportCard.is_locked && (
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            detailForm.put(`/report-cards/${reportCard.id}`);
                        }}
                        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 print:hidden dark:border-slate-800 dark:bg-slate-900"
                    >
                        <h3 className="text-sm font-bold">Lengkapi Catatan, Prestasi & Kenaikan Kelas</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label>Status Kenaikan / Kelulusan</Label>
                                <select
                                    value={detailForm.data.promotion_status}
                                    onChange={(e) => detailForm.setData('promotion_status', e.target.value)}
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="belum_ditentukan">Belum Ditentukan (Semester Ganjil)</option>
                                    <option value="naik_kelas">Naik Kelas</option>
                                    <option value="tinggal_kelas">Tinggal Kelas</option>
                                    <option value="lulus">Lulus</option>
                                </select>
                            </div>
                            <div className="space-y-1.5">
                                <Label>Prestasi Siswa</Label>
                                <input
                                    type="text"
                                    value={detailForm.data.achievements}
                                    onChange={(e) => detailForm.setData('achievements', e.target.value)}
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                />
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <Label>Catatan Wali Kelas</Label>
                                <textarea
                                    rows={3}
                                    value={detailForm.data.wali_note}
                                    onChange={(e) => detailForm.setData('wali_note', e.target.value)}
                                    className="w-full rounded-md border border-input bg-background p-3 text-sm"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <Button type="submit" disabled={detailForm.processing} className="bg-blue-700 text-white">
                                Simpan Detail Rapor
                            </Button>
                        </div>
                    </form>
                )}
                </div>
            </div>

            <Dialog open={reopenModal} onOpenChange={setReopenModal}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Buka Revisi Resmi Rapor Terkunci</DialogTitle></DialogHeader>
                    <div className="space-y-4">
                        <p className="text-xs text-slate-500">
                            Rapor yang sudah disahkan hanya dapat direvisi melalui pencatatan resmi. Masukkan alasan revisi:
                        </p>
                        <textarea
                            rows={3}
                            required
                            value={revisionNotes}
                            onChange={(e) => setRevisionNotes(e.target.value)}
                            className="w-full rounded-md border border-input bg-background p-3 text-sm"
                            placeholder="Contoh: Perbaikan nilai remedial Matematika atas persetujuan wakasek kurikulum..."
                        />
                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setReopenModal(false)}>Batal</Button>
                            <Button variant="destructive" onClick={() => transition('reopen', revisionNotes)}>
                                Buka Kunci Rapor
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
