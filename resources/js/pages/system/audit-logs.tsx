import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { PaginatedData, type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Audit Log Sistem', href: '/audit-logs' }];

export default function AuditLogsIndex({
    logs,
    filters,
}: {
    logs: PaginatedData<any>;
    filters: { search: string };
}) {
    const [search, setSearch] = useState(filters.search ?? '');

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Audit Log" />
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-xl font-bold">Audit Log Aktivitas</h1>
                        <p className="text-xs text-slate-500">Rekam jejak keamanan dan perubahan data penting</p>
                    </div>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            router.get('/audit-logs', { search }, { preserveState: true });
                        }}
                    >
                        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter aksi..." className="w-60" />
                    </form>
                </div>

                <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-slate-900">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 uppercase text-slate-500 dark:bg-slate-800/60">
                            <tr>
                                <th className="px-4 py-3">Waktu</th>
                                <th className="px-4 py-3">Pengguna</th>
                                <th className="px-4 py-3">Aksi</th>
                                <th className="px-4 py-3">IP Address</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {logs.data.map((log) => (
                                <tr key={log.id}>
                                    <td className="px-4 py-3 text-slate-500">{log.created_at}</td>
                                    <td className="px-4 py-3 font-medium">{log.user?.name ?? 'Sistem'}</td>
                                    <td className="px-4 py-3"><Badge variant="outline">{log.action}</Badge></td>
                                    <td className="px-4 py-3 font-mono text-slate-500">{log.ip_address}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination links={logs.links} />

                {/* Android Mobile Card List */}
                <div className="space-y-2.5 md:hidden">
                    {logs.data.map((log) => (
                        <div key={log.id} className="rounded-2xl border border-slate-100 bg-white p-3.5 text-xs shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <div className="flex items-center justify-between">
                                <span className="font-bold text-slate-900 dark:text-white">{log.user?.name ?? 'Sistem'}</span>
                                <Badge variant="outline">{log.action}</Badge>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-500">{log.created_at} • IP: {log.ip_address}</p>
                        </div>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
