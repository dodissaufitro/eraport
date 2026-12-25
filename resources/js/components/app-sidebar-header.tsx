import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import { SharedData, type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Bell, Calendar, GraduationCap, Moon, Sun } from 'lucide-react';

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const { url, props } = usePage<SharedData>();
    const { appearance, updateAppearance } = useAppearance();
    const { academicContext, unreadNotificationsCount, auth } = props;
    const isDashboard = url === '/dashboard' || url.startsWith('/dashboard?');
    const pageTitle = breadcrumbs[breadcrumbs.length - 1]?.title ?? 'E-Rapor';

    const toggleTheme = () => {
        updateAppearance(appearance === 'dark' ? 'light' : 'dark');
    };

    const initials = (auth.user?.name ?? 'U')
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase();

    return (
        <>
            {/* Android Native Top App Bar (Mobile Only) */}
            <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between bg-[#0B57D0] px-4 text-white shadow-none md:hidden">
                <div className="flex items-center gap-3 overflow-hidden">
                    {isDashboard ? (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15">
                            <GraduationCap className="h-5 w-5 text-white" />
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => window.history.back()}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-white/15"
                            aria-label="Kembali"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                    )}
                    <span className="truncate text-base font-bold tracking-tight">
                        {isDashboard ? 'E-Rapor' : pageTitle}
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15"
                        aria-label="Tema"
                    >
                        {appearance === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
                    </button>

                    <Link
                        href="/notifications"
                        className="relative flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/15"
                        aria-label="Notifikasi"
                    >
                        <Bell className="h-4 w-4" />
                        {unreadNotificationsCount > 0 && (
                            <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                                {unreadNotificationsCount}
                            </span>
                        )}
                    </Link>

                    <Link
                        href="/settings/profile"
                        className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border-2 border-white/70 bg-gradient-to-br from-sky-400 to-blue-700 text-xs font-bold text-white"
                    >
                        {auth.user?.avatar_path ? (
                            <img src={`/storage/${auth.user.avatar_path}`} alt={initials} className="h-full w-full object-cover" />
                        ) : (
                            <span>{initials}</span>
                        )}
                    </Link>
                </div>
            </header>

            {/* Desktop SaaS Header */}
            <header className="sticky top-0 z-30 hidden h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md md:flex dark:border-slate-800 dark:bg-slate-950/90">
                <div className="flex items-center gap-2 overflow-hidden">
                    <SidebarTrigger className="-ml-1" />
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>

                <div className="flex items-center gap-2">
                    {academicContext?.semester && (
                        <div className="flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-800 dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-200">
                            <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                            <span>
                                TA {academicContext.school_year?.name} • {academicContext.semester.name}
                            </span>
                        </div>
                    )}

                    <Link
                        href="/notifications"
                        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                        title="Notifikasi"
                    >
                        <Bell className="h-4 w-4" />
                        {unreadNotificationsCount > 0 && (
                            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                                {unreadNotificationsCount}
                            </span>
                        )}
                    </Link>

                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
                        title="Ubah Tema Gelap/Terang"
                    >
                        {appearance === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
                    </button>
                </div>
            </header>
        </>
    );
}
