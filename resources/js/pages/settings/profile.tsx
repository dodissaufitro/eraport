import { type BreadcrumbItem, type SharedData } from '@/types';
import { Transition } from '@headlessui/react';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ChevronRight, Edit3, GraduationCap, Info, Lock, LogOut, Moon, Settings } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import DeleteUser from '@/components/delete-user';
import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAppearance } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Profil',
        href: '/settings/profile',
    },
];

export default function Profile({ mustVerifyEmail, status }: { mustVerifyEmail: boolean; status?: string }) {
    const { auth, school } = usePage<SharedData>().props;
    const { appearance, updateAppearance } = useAppearance();
    const [showEditForm, setShowEditForm] = useState(false);

    const { data, setData, patch, errors, processing, recentlySuccessful } = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        patch(route('profile.update'));
    };

    const initials = (auth.user.name ?? 'U')
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase();

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profil" />

            {/* ================= ANDROID MOBILE VIEW ================= */}
            <div className="-mx-4 -mt-4 space-y-5 pb-4 md:hidden">
                <div className="rounded-b-3xl bg-gradient-to-br from-[#DBEAFE] via-[#EFF6FF] to-white px-5 pt-5 pb-6 shadow-xs dark:from-slate-900 dark:to-slate-950">
                    <div className="flex items-center gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-white bg-gradient-to-br from-[#155EEF] to-[#0F294A] text-xl font-extrabold text-white shadow-sm">
                            {auth.user.avatar_path ? (
                                <img src={`/storage/${auth.user.avatar_path}`} alt={initials} className="h-full w-full object-cover" />
                            ) : (
                                <span>{initials}</span>
                            )}
                        </div>
                        <div className="min-w-0">
                            <h1 className="truncate text-lg font-bold text-slate-900 dark:text-white">{auth.user.name}</h1>
                            <p className="truncate text-xs text-slate-500">{auth.user.email}</p>
                            <span className="mt-1 inline-block rounded-full bg-[#155EEF]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#155EEF]">
                                {auth.user.role_labels?.[0] ?? 'Pengguna'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="space-y-4 px-4">
                    <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-white shadow-xs dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                        <button
                            type="button"
                            onClick={() => setShowEditForm(!showEditForm)}
                            className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                        >
                            <div className="flex items-center gap-3">
                                <Edit3 className="h-4 w-4 text-slate-500" />
                                <span className="text-sm font-medium">Ubah Profil</span>
                            </div>
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                        </button>

                        <Link href="/settings/password" className="flex items-center justify-between px-4 py-3.5">
                            <div className="flex items-center gap-3">
                                <Lock className="h-4 w-4 text-slate-500" />
                                <span className="text-sm font-medium">Ubah Password</span>
                            </div>
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                        </Link>

                        <button
                            type="button"
                            onClick={() => updateAppearance(appearance === 'dark' ? 'light' : 'dark')}
                            className="flex w-full items-center justify-between px-4 py-3.5 text-left"
                        >
                            <div className="flex items-center gap-3">
                                <Settings className="h-4 w-4 text-slate-500" />
                                <span className="text-sm font-medium">Mode Gelap / Terang</span>
                            </div>
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#155EEF]">
                                <Moon className="h-4 w-4" /> {appearance === 'dark' ? 'Gelap' : 'Terang'}
                            </span>
                        </button>

                        <Link href="/notifications" className="flex items-center justify-between px-4 py-3.5">
                            <div className="flex items-center gap-3">
                                <Info className="h-4 w-4 text-slate-500" />
                                <span className="text-sm font-medium">Notifikasi & Pengumuman</span>
                            </div>
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                        </Link>

                        <button
                            type="button"
                            onClick={() => router.post('/logout')}
                            className="flex w-full items-center justify-between px-4 py-3.5 text-left text-rose-600"
                        >
                            <div className="flex items-center gap-3">
                                <LogOut className="h-4 w-4" />
                                <span className="text-sm font-semibold">Keluar</span>
                            </div>
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>

                    {showEditForm && (
                        <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                            <div className="space-y-1">
                                <Label className="text-xs">Nama Lengkap</Label>
                                <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                                <InputError message={errors.name} />
                            </div>
                            <div className="space-y-1">
                                <Label className="text-xs">Email</Label>
                                <Input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} required />
                                <InputError message={errors.email} />
                            </div>
                            <Button type="submit" disabled={processing} className="w-full bg-[#155EEF] text-white">
                                Simpan Perubahan
                            </Button>
                        </form>
                    )}

                    <div className="rounded-2xl bg-blue-50/70 p-4 text-center dark:bg-slate-900">
                        <div className="mx-auto mb-1.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#155EEF] text-white">
                            <GraduationCap className="h-5 w-5" />
                        </div>
                        <p className="text-xs font-bold text-slate-800 dark:text-white">E-Rapor v1.0.0</p>
                        <p className="text-[11px] text-slate-500">{school?.name ?? "Ma'had Shahibul Qur'an wa Sunnah"}</p>
                    </div>
                </div>
            </div>

            {/* ================= DESKTOP VIEW ================= */}
            <div className="hidden md:block">
                <SettingsLayout>
                    <div className="space-y-6">
                        <HeadingSmall title="Profile information" description="Update your name and email address" />

                        <form onSubmit={submit} className="space-y-6">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>

                                <Input
                                    id="name"
                                    className="mt-1 block w-full"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                    autoComplete="name"
                                    placeholder="Full name"
                                />

                                <InputError className="mt-2" message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>

                                <Input
                                    id="email"
                                    type="email"
                                    className="mt-1 block w-full"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    required
                                    autoComplete="username"
                                    placeholder="Email address"
                                />

                                <InputError className="mt-2" message={errors.email} />
                            </div>

                            {mustVerifyEmail && auth.user.email_verified_at === null && (
                                <div>
                                    <p className="mt-2 text-sm text-neutral-800">
                                        Your email address is unverified.
                                        <Link
                                            href={route('verification.send')}
                                            method="post"
                                            as="button"
                                            className="rounded-md text-sm text-neutral-600 underline hover:text-neutral-900 focus:ring-2 focus:ring-offset-2 focus:outline-hidden"
                                        >
                                            Click here to re-send the verification email.
                                        </Link>
                                    </p>

                                    {status === 'verification-link-sent' && (
                                        <div className="mt-2 text-sm font-medium text-green-600">
                                            A new verification link has been sent to your email address.
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="flex items-center gap-4">
                                <Button disabled={processing}>Save</Button>

                                <Transition
                                    show={recentlySuccessful}
                                    enter="transition ease-in-out"
                                    enterFrom="opacity-0"
                                    leave="transition ease-in-out"
                                    leaveTo="opacity-0"
                                >
                                    <p className="text-sm text-neutral-600">Saved</p>
                                </Transition>
                            </div>
                        </form>
                    </div>

                    <DeleteUser />
                </SettingsLayout>
            </div>
        </AppLayout>
    );
}
