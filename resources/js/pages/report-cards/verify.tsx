import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, GraduationCap, XCircle } from 'lucide-react';

export default function VerifyReportCard({
    valid,
    code,
    reportCard,
}: {
    valid: boolean;
    code: string;
    reportCard: any;
}) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
            <Head title="Verifikasi Keaslian Rapor" />

            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    <GraduationCap className="h-7 w-7" />
                </div>

                {valid && reportCard ? (
                    <>
                        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                            <CheckCircle2 className="h-4 w-4" /> DOKUMEN SAH & TERVERIFIKASI
                        </div>
                        <h1 className="text-lg font-bold text-slate-900 dark:text-white">{reportCard.student?.name}</h1>
                        <p className="text-xs text-slate-500">NIS: {reportCard.student?.nis} • Kelas {reportCard.classroom?.name}</p>

                        <div className="mt-5 space-y-2 rounded-xl bg-slate-50 p-4 text-left text-xs dark:bg-slate-800/60">
                            <p><span className="text-slate-500">Sekolah:</span> <strong>{reportCard.classroom?.school?.name}</strong></p>
                            <p><span className="text-slate-500">Semester:</span> {reportCard.semester?.name} ({reportCard.semester?.school_year?.name})</p>
                            <p><span className="text-slate-500">Kepala Sekolah:</span> {reportCard.principal_name}</p>
                            <p><span className="text-slate-500">Kode Verifikasi:</span> <code className="font-mono font-bold">{code}</code></p>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800">
                            <XCircle className="h-4 w-4" /> KODE TIDAK VALID / BELUM DISAHKAN
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            Kode verifikasi <code className="font-mono font-bold">{code}</code> tidak ditemukan atau rapor belum disahkan secara resmi.
                        </p>
                    </>
                )}

                <div className="mt-6">
                    <Link href="/login" className="text-xs font-semibold text-blue-600 hover:underline">
                        Kembali ke Portal E-Rapor
                    </Link>
                </div>
            </div>
        </div>
    );
}
