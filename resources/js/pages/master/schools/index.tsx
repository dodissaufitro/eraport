import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { Building2, Save } from 'lucide-react';
import { FormEventHandler } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Master Data', href: '#' },
    { title: 'Profil Sekolah', href: '/master/schools' },
];

interface School {
    id: number;
    name: string;
    npsn: string;
    nss?: string;
    education_level: string;
    accreditation?: string;
    address?: string;
    village?: string;
    district?: string;
    city?: string;
    province?: string;
    postal_code?: string;
    phone?: string;
    email?: string;
    website?: string;
    logo_path?: string;
    principal_name?: string;
    principal_nip?: string;
}

export default function SchoolsIndex({ school }: { school: School }) {
    const { data, setData, post, processing, errors } = useForm({
        name: school.name ?? '',
        npsn: school.npsn ?? '',
        nss: school.nss ?? '',
        education_level: school.education_level ?? 'SMA',
        accreditation: school.accreditation ?? '',
        address: school.address ?? '',
        village: school.village ?? '',
        district: school.district ?? '',
        city: school.city ?? '',
        province: school.province ?? '',
        postal_code: school.postal_code ?? '',
        phone: school.phone ?? '',
        email: school.email ?? '',
        website: school.website ?? '',
        principal_name: school.principal_name ?? '',
        principal_nip: school.principal_nip ?? '',
        logo: null as File | null,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(`/master/schools/${school.id}`, { forceFormData: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Profil Sekolah" />

            <div className="mx-auto max-w-4xl space-y-6">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                        <Building2 className="h-5 w-5" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Profil Sekolah</h1>
                        <p className="text-xs text-slate-500">Identitas resmi sekolah yang ditampilkan pada kop dan pengesahan E-Rapor</p>
                    </div>
                </div>

                <form onSubmit={submit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label>Nama Sekolah</Label>
                            <Input value={data.name} onChange={(e) => setData('name', e.target.value)} required />
                            {errors.name && <p className="text-xs text-rose-500">{errors.name}</p>}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label>NPSN</Label>
                                <Input value={data.npsn} onChange={(e) => setData('npsn', e.target.value)} required />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Jenjang</Label>
                                <select
                                    value={data.education_level}
                                    onChange={(e) => setData('education_level', e.target.value)}
                                    className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                                >
                                    <option value="SD">SD</option>
                                    <option value="SMP">SMP</option>
                                    <option value="SMA">SMA</option>
                                    <option value="SMK">SMK</option>
                                </select>
                            </div>
                        </div>
                        <div className="space-y-1.5">
                            <Label>Nama Kepala Sekolah</Label>
                            <Input value={data.principal_name} onChange={(e) => setData('principal_name', e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                            <Label>NIP Kepala Sekolah</Label>
                            <Input value={data.principal_nip} onChange={(e) => setData('principal_nip', e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Email Sekolah</Label>
                            <Input type="email" value={data.email} onChange={(e) => setData('email', e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Telepon</Label>
                            <Input value={data.phone} onChange={(e) => setData('phone', e.target.value)} />
                        </div>
                        <div className="space-y-1.5 md:col-span-2">
                            <Label>Alamat Lengkap</Label>
                            <Input value={data.address} onChange={(e) => setData('address', e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Kota / Kabupaten</Label>
                            <Input value={data.city} onChange={(e) => setData('city', e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                            <Label>Provinsi</Label>
                            <Input value={data.province} onChange={(e) => setData('province', e.target.value)} />
                        </div>
                        <div className="space-y-1.5 md:col-span-2">
                            <Label>Logo Sekolah (PNG/JPG max 2MB)</Label>
                            <Input type="file" accept="image/*" onChange={(e) => setData('logo', e.target.files?.[0] ?? null)} />
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <Button type="submit" disabled={processing} className="bg-blue-700 text-white hover:bg-blue-800">
                            <Save className="mr-2 h-4 w-4" />
                            {processing ? 'Menyimpan...' : 'Simpan Profil Sekolah'}
                        </Button>
                    </div>
                </form>
            </div>
        </AppLayout>
    );
}
