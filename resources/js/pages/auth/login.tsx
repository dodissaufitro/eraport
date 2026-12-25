import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SharedData } from '@/types';
import { Head, useForm, usePage } from '@inertiajs/react';
import { BookOpenCheck, Eye, EyeOff, GraduationCap, LoaderCircle, Lock, Mail, ShieldCheck } from 'lucide-react';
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
    const [showPassword, setShowPassword] = useState(false);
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
        <div className="min-h-screen bg-gradient-to-b from-sky-100 via-blue-50 to-white lg:grid lg:grid-cols-2 lg:bg-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
            <Head title="Masuk E-Rapor" />

            {/* Desktop Left Hero Panel */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F294A] via-[#173B6C] to-[#1D4ED8] p-10 text-white lg:flex">
                <div className="relative z-10 flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
                        <GraduationCap className="h-6 w-6 text-sky-300" />
                    </div>
                    <div>
                        <p className="text-lg font-bold tracking-tight">E-Rapor Sekolah</p>
                        <p className="text-xs text-sky-200">{school?.name ?? "Ma'had Shahibul Qur'an wa Sunnah"}</p>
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

            {/* Mobile Android Hero + Right Desktop Form */}
            <div className="flex min-h-screen flex-col justify-between bg-white lg:justify-center lg:bg-slate-50 lg:p-10 dark:bg-slate-950">
                {/* Mobile Top Illustration Banner (Using Original Image Assets) */}
                <div className="relative flex flex-col items-center overflow-hidden bg-gradient-to-b from-[#93C5FD]/55 via-[#BAE6FD]/60 to-[#E0F2FE] pt-8 text-center lg:hidden dark:from-slate-900 dark:via-slate-900 dark:to-slate-950">
                    {/* Tut Wuri Handayani Emblem */}
                    <div className="relative z-10 mb-2 overflow-hidden rounded-full shadow-md">
                        <img src="/images/logo-tutwuri.jpg" alt="Logo Pendidikan" className="h-20 w-20 object-cover" />
                    </div>

                    <h1 className="relative z-10 text-3xl font-extrabold tracking-tight text-[#0F294A] dark:text-white">
                        E-Rapor
                    </h1>
                    <p className="relative z-10 mt-0.5 px-4 text-sm font-bold text-[#0F294A] dark:text-slate-200">
                        {school?.name ?? "Ma'had Shahibul Qur'an wa Sunnah"}
                    </p>

                    {/* Original School Building Photo with Curved Wave */}
                    <div className="relative mt-2 w-full">
                        <img
                            src="/images/school-building.jpg"
                            alt="Gedung Sekolah"
                            className="h-44 w-full object-cover object-bottom"
                        />
                    </div>
                </div>

                <div className="relative z-10 mx-auto -mt-5 w-full max-w-md flex-1 rounded-t-3xl bg-white px-6 pt-5 pb-6 lg:mt-0 lg:flex-none lg:rounded-2xl lg:border lg:border-slate-200 lg:p-6 lg:shadow-sm dark:bg-slate-900 dark:lg:border-slate-800">
                    <div className="mb-5 hidden lg:block">
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                            Masuk ke Akun Anda
                        </h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {school?.name ?? 'E-Rapor Digital Sekolah'} • Masukkan email dan kata sandi
                        </p>
                    </div>

                    {status && (
                        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                Email atau Username
                            </Label>
                            <div className="relative">
                                <Mail className="absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    autoFocus
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    placeholder="Username atau Email"
                                    className="h-11 rounded-xl pl-10"
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="password" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                Kata Sandi
                            </Label>
                            <div className="relative">
                                <Lock className="absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
                                <Input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    autoComplete="current-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    placeholder="Password"
                                    className="h-11 rounded-xl pr-10 pl-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute top-3 right-3 text-slate-400 hover:text-slate-600"
                                    aria-label="Lihat password"
                                >
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="remember"
                                    checked={data.remember}
                                    onCheckedChange={(checked) => setData('remember', Boolean(checked))}
                                />
                                <Label htmlFor="remember" className="text-xs font-normal text-slate-600 dark:text-slate-400">
                                    Ingat Saya
                                </Label>
                            </div>
                            {canResetPassword && (
                                <TextLink href={route('password.request')} className="text-xs font-medium text-[#155EEF]">
                                    Lupa Password?
                                </TextLink>
                            )}
                        </div>

                        <Button
                            type="submit"
                            className="h-11 w-full rounded-xl bg-[#155EEF] text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700"
                            disabled={processing}
                        >
                            {processing && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                            Masuk
                        </Button>
                    </form>

                    {/* Quick Demo Helper */}
                    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                        <button
                            type="button"
                            onClick={() => setShowDemo(!showDemo)}
                            className="flex w-full items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300"
                        >
                            <span>Akun Demo Multi-Role (Klik isi otomatis)</span>
                            <span className="text-[#155EEF]">{showDemo ? 'Tutup' : 'Lihat'}</span>
                        </button>
                        {showDemo && (
                            <div className="mt-2.5 grid grid-cols-2 gap-2">
                                {demoAccounts.map((acc) => (
                                    <button
                                        key={acc.email}
                                        type="button"
                                        onClick={() => fillDemo(acc.email)}
                                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left text-xs transition hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-900"
                                    >
                                        <div className="font-semibold text-slate-800 dark:text-slate-100">{acc.label}</div>
                                        <div className="truncate text-[10px] text-slate-500">{acc.email}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <p className="mt-5 text-center text-[11px] text-slate-400 lg:hidden">
                        © {new Date().getFullYear()} E-Rapor. Semua Hak Dilindungi.
                    </p>
                </div>
            </div>
        </div>
    );
}
