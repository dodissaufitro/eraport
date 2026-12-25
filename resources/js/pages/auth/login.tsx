import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { BookOpenCheck, GraduationCap, LoaderCircle, ShieldCheck } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

const demoAccounts = [
    { label: 'Super Admin', email: 'superadmin@eraport.sch.id' },
    { label: 'Admin Sekolah', email: 'admin@sman1nusantara.sch.id' },
    { label: 'Kepala Sekolah', email: 'kepsek@sman1nusantara.sch.id' },
    { label: 'Guru & Wali Kelas', email: 'budi.guru@sman1nusantara.sch.id' },
    { label: 'Siswa', email: 'siswa@sman1nusantara.sch.id' },
    { label: 'Orang Tua', email: 'ortu@sman1nusantara.sch.id' },
];

export default function Login({ status, canResetPassword }: LoginProps) {
    const { school } = usePage<SharedData>().props;
    const [showDemo, setShowDemo] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    const fillDemo = (email: string) => {
        setData({ email, password: 'password', remember: true });
    };

    return (
        <div className="grid min-h-screen bg-slate-50 lg:grid-cols-2 dark:bg-slate-950">
            <Head title="Masuk E-Rapor" />

            {/* Left Hero Panel */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F294A] via-[#173B6C] to-[#1D4ED8] p-10 text-white lg:flex">
                <div className="relative z-10 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                        <GraduationCap className="h-6 w-6 text-sky-300" />
                    </div>
                    <div>
                        <p className="text-lg font-bold tracking-tight">E-Rapor Sekolah</p>
                        <p className="text-xs text-sky-200">{school?.name ?? 'Sistem Penilaian Akademik Digital'}</p>
                    </div>
                </div>

                <div className="relative z-10 my-auto max-w-lg space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-sky-200 backdrop-blur">
                        <ShieldCheck className="h-4 w-4 text-sky-300" />
                        <span>Terintegrasi Kurikulum Merdeka & Verifikasi QR</span>
                    </div>
                    <h1 className="text-4xl leading-tight font-bold tracking-tight">
                        Kelola Penilaian & Rapor Digital Sekolah Lebih Cepat dan Akurat.
                    </h1>
                    <p className="text-base text-blue-100/90">
                        Platform E-Rapor terpadu untuk Kepala Sekolah, Guru Mata Pelajaran, Wali Kelas, Siswa, dan Orang Tua dengan dukungan cetak PDF resmi & tampilan mobile Android.
                    </p>

                    {/* Education Illustration */}
                    <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                        <div className="grid grid-cols-3 gap-4 text-center">
                            <div className="rounded-xl bg-white/10 p-3">
                                <BookOpenCheck className="mx-auto mb-1.5 h-6 w-6 text-sky-300" />
                                <p className="text-xs font-semibold">Input Nilai Spreadsheet</p>
                            </div>
                            <div className="rounded-xl bg-white/10 p-3">
                                <ShieldCheck className="mx-auto mb-1.5 h-6 w-6 text-emerald-300" />
                                <p className="text-xs font-semibold">Pengesahan & QR Code</p>
                            </div>
                            <div className="rounded-xl bg-white/10 p-3">
                                <GraduationCap className="mx-auto mb-1.5 h-6 w-6 text-amber-300" />
                                <p className="text-xs font-semibold">Portal Siswa & Ortu</p>
                            </div>
                        </div>
                    </div>
                </div>

                <p className="relative z-10 text-xs text-blue-200/80">
                    © {new Date().getFullYear()} {school?.name ?? 'E-Rapor Sekolah Indonesia'}. Seluruh hak cipta dilindungi.
                </p>

                <div className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl" />
                <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
            </div>

            {/* Right Login Form */}
            <div className="flex flex-col items-center justify-center p-6 sm:p-10">
                <div className="w-full max-w-md space-y-6">
                    <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md lg:hidden">
                            <GraduationCap className="h-6 w-6" />
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                            Masuk ke Akun Anda
                        </h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {school?.name ?? 'E-Rapor Digital Sekolah'} • Masukkan email dan kata sandi
                        </p>
                    </div>

                    {status && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <div className="space-y-1.5">
                            <Label htmlFor="email">Alamat Email</Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                autoFocus
                                autoComplete="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@sekolah.sch.id"
                                className="h-11"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Kata Sandi</Label>
                                {canResetPassword && (
                                    <TextLink href={route('password.request')} className="text-xs">
                                        Lupa kata sandi?
                                    </TextLink>
                                )}
                            </div>
                            <Input
                                id="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="••••••••"
                                className="h-11"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="remember"
                                checked={data.remember}
                                onCheckedChange={(checked) => setData('remember', Boolean(checked))}
                            />
                            <Label htmlFor="remember" className="text-sm font-normal text-slate-600 dark:text-slate-400">
                                Ingat sesi saya
                            </Label>
                        </div>

                        <Button type="submit" className="h-11 w-full bg-blue-700 text-white hover:bg-blue-800" disabled={processing}>
                            {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                            Masuk ke Sistem
                        </Button>
                    </form>

                    {/* Quick Demo Helper */}
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                        <button
                            type="button"
                            onClick={() => setShowDemo(!showDemo)}
                            className="flex w-full items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300"
                        >
                            <span>Akun Demo Multi-Role (Klik untuk isi otomatis)</span>
                            <span className="text-blue-600">{showDemo ? 'Tutup' : 'Lihat'}</span>
                        </button>
                        {showDemo && (
                            <div className="mt-3 grid grid-cols-2 gap-2">
                                {demoAccounts.map((acc) => (
                                    <button
                                        key={acc.email}
                                        type="button"
                                        onClick={() => fillDemo(acc.email)}
                                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left text-xs transition hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                                    >
                                        <div className="font-semibold text-slate-800 dark:text-slate-100">{acc.label}</div>
                                        <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">{acc.email}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
