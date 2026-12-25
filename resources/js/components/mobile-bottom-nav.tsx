import { SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    Award,
    Bell,
    BookOpen,
    CalendarCheck,
    ClipboardCheck,
    Database,
    FileSpreadsheet,
    FileText,
    Home,
    LayoutGrid,
    User,
    Users,
} from 'lucide-react';

interface MobileNavItem {
    label: string;
    href: string;
    icon: typeof Home;
    match: string[];
}

export function MobileBottomNav() {
    const { url, props } = usePage<SharedData>();
    const role = props.auth.user?.primary_role ?? 'siswa';

    let items: MobileNavItem[] = [];

    if (role === 'siswa') {
        items = [
            { label: 'Beranda', href: '/dashboard', icon: Home, match: ['/dashboard'] },
            { label: 'Nilai', href: '/grades', icon: Award, match: ['/grades'] },
            { label: 'Rapor', href: '/report-cards', icon: FileText, match: ['/report-cards'] },
            { label: 'Absensi', href: '/attendance', icon: CalendarCheck, match: ['/attendance'] },
            { label: 'Profil', href: '/settings/profile', icon: User, match: ['/settings'] },
        ];
    } else if (role === 'orang_tua') {
        items = [
            { label: 'Beranda', href: '/dashboard', icon: Home, match: ['/dashboard'] },
            { label: 'Anak Saya', href: '/report-cards', icon: Users, match: ['/report-cards', '/grades'] },
            { label: 'Absensi', href: '/attendance', icon: CalendarCheck, match: ['/attendance'] },
            { label: 'Notifikasi', href: '/notifications', icon: Bell, match: ['/notifications'] },
            { label: 'Profil', href: '/settings/profile', icon: User, match: ['/settings'] },
        ];
    } else if (role === 'guru_mapel' || role === 'wali_kelas') {
        items = [
            { label: 'Dashboard', href: '/dashboard', icon: LayoutGrid, match: ['/dashboard'] },
            {
                label: 'Kelas',
                href: role === 'wali_kelas' ? '/homeroom' : '/attendance',
                icon: Users,
                match: ['/homeroom', '/attendance'],
            },
            { label: 'Input Nilai', href: '/grades', icon: FileSpreadsheet, match: ['/grades'] },
            { label: 'Rapor', href: '/report-cards', icon: FileText, match: ['/report-cards'] },
            { label: 'Profil', href: '/settings/profile', icon: User, match: ['/settings'] },
        ];
    } else {
        items = [
            { label: 'Dashboard', href: '/dashboard', icon: LayoutGrid, match: ['/dashboard'] },
            {
                label: 'Data',
                href: role === 'kepala_sekolah' ? '/grades' : '/master/students',
                icon: Database,
                match: ['/master', '/grades'],
            },
            {
                label: 'Akademik',
                href: '/academic',
                icon: BookOpen,
                match: ['/academic', '/attendance', '/homeroom'],
            },
            { label: 'Laporan', href: '/report-cards', icon: ClipboardCheck, match: ['/report-cards'] },
            { label: 'Profil', href: '/settings/profile', icon: User, match: ['/settings'] },
        ];
    }

    return (
        <nav
            aria-label="Navigasi Mobile"
            className="fixed right-0 bottom-0 left-0 z-40 border-t border-slate-200 bg-white/95 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-950/95"
        >
            <div className="mx-auto grid max-w-lg grid-cols-5 px-1 py-1">
                {items.map((item) => {
                    const active = item.match.some((prefix) => url.startsWith(prefix));
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={`relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-medium transition-colors ${
                                active
                                    ? 'text-[#155EEF] dark:text-blue-400'
                                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                            }`}
                        >
                            {active && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#155EEF] dark:bg-blue-400" />}
                            <Icon className={`h-5 w-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.75]'}`} />
                            <span className="truncate">{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
