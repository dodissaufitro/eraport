import { Pagination } from '@/components/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { PaginatedData, SharedData, type BreadcrumbItem } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Bell, CheckCheck, CheckCircle2, Info, Megaphone } from 'lucide-react';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Notifikasi', href: '/notifications' }];

export default function NotificationsIndex({
    notifications,
    announcements,
}: {
    notifications: PaginatedData<any>;
    announcements: any[];
}) {
    const { auth } = usePage<SharedData>().props;
    const roles = auth.user?.roles ?? [];
    const canAnnounce = roles.includes('super_admin') || roles.includes('admin_sekolah') || roles.includes('kepala_sekolah');
    const [tab, setTab] = useState<'all' | 'important' | 'info'>('all');

    const { data, setData, post, processing, reset } = useForm({ title: '', content: '' });

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Notifikasi & Pengumuman" />

            {/* ================= ANDROID MOBILE VIEW ================= */}
            <div className="space-y-4 md:hidden">
                <div className="grid grid-cols-3 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                    <button
                        type="button"
                        onClick={() => setTab('all')}
                        className={`border-b-2 py-2.5 text-xs font-bold ${tab === 'all' ? 'border-[#155EEF] text-[#155EEF]' : 'border-transparent text-slate-500'}`}
                    >
                        Semua
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('important')}
                        className={`border-b-2 py-2.5 text-xs font-bold ${tab === 'important' ? 'border-[#155EEF] text-[#155EEF]' : 'border-transparent text-slate-500'}`}
                    >
                        Penting
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab('info')}
                        className={`border-b-2 py-2.5 text-xs font-bold ${tab === 'info' ? 'border-[#155EEF] text-[#155EEF]' : 'border-transparent text-slate-500'}`}
                    >
                        Informasi
                    </button>
                </div>

                <div className="space-y-2.5">
                    {tab !== 'info' &&
                        notifications.data.map((n) => (
                            <div key={`n-${n.id}`} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${n.type === 'success' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-[#155EEF]'}`}>
                                    {n.type === 'success' ? <CheckCircle2 className="h-4 w-4" /> : <Info className="h-4 w-4" />}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{n.title}</p>
                                    <p className="mt-0.5 text-xs text-slate-500">{n.message}</p>
                                </div>
                            </div>
                        ))}

                    {tab !== 'important' &&
                        announcements.map((a) => (
                            <div key={`a-${a.id}`} className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                                    <Megaphone className="h-4 w-4" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{a.title}</p>
                                    <p className="mt-0.5 text-xs text-slate-500">{a.content}</p>
                                </div>
                            </div>
                        ))}
                </div>
            </div>

            {/* ================= DESKTOP VIEW ================= */}
            <div className="hidden gap-6 md:grid lg:grid-cols-2">
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h1 className="flex items-center gap-2 text-lg font-bold">
                            <Bell className="h-5 w-5 text-blue-600" /> Notifikasi Anda
                        </h1>
                        <Button size="sm" variant="outline" onClick={() => router.post('/notifications/read-all')}>
                            <CheckCheck className="mr-1.5 h-4 w-4" /> Tandai Semua Dibaca
                        </Button>
                    </div>

                    <div className="space-y-2.5">
                        {notifications.data.length === 0 ? (
                            <div className="rounded-2xl border bg-white p-6 text-center text-sm text-slate-500 dark:bg-slate-900">
                                Tidak ada notifikasi.
                            </div>
                        ) : (
                            notifications.data.map((n) => (
                                <div
                                    key={n.id}
                                    className={`rounded-2xl border p-4 ${
                                        n.read_at
                                            ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                                            : 'border-blue-200 bg-blue-50/70 dark:border-blue-900 dark:bg-blue-950/40'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-semibold">{n.title}</p>
                                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{n.message}</p>
                                        </div>
                                        {!n.read_at && <Badge className="bg-blue-600 text-white">Baru</Badge>}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <Pagination links={notifications.links} />
                </div>

                <div className="space-y-4">
                    <h2 className="flex items-center gap-2 text-lg font-bold">
                        <Megaphone className="h-5 w-5 text-blue-600" /> Pengumuman Sekolah
                    </h2>

                    {canAnnounce && (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                post('/announcements', { onSuccess: () => reset() });
                            }}
                            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div className="space-y-1">
                                <Label className="text-xs">Judul Pengumuman</Label>
                                <Input value={data.title} onChange={(e) => setData('title', e.target.value)} required />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Isi Pengumuman</Label>
                                <textarea
                                    rows={3}
                                    required
                                    value={data.content}
                                    onChange={(e) => setData('content', e.target.value)}
                                    className="w-full rounded-md border border-input bg-background p-2.5 text-sm"
                                />
                            </div>
                            <Button type="submit" size="sm" disabled={processing} className="bg-blue-700 text-white">
                                Publikasikan
                            </Button>
                        </form>
                    )}

                    <div className="space-y-3">
                        {announcements.map((a) => (
                            <div key={a.id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                                <p className="font-semibold">{a.title}</p>
                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{a.content}</p>
                                <p className="mt-2 text-[11px] text-slate-400">Oleh: {a.author?.name ?? 'Admin'}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
