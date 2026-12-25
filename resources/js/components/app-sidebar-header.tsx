import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useAppearance } from '@/hooks/use-appearance';
import { SharedData, type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Bell, Calendar, Moon, Sun } from 'lucide-react';

export function AppSidebarHeader({ breadcrumbs = [] }: { breadcrumbs?: BreadcrumbItemType[] }) {
    const { props } = usePage<SharedData>();
    const { appearance, updateAppearance } = useAppearance();
    const { academicContext, unreadNotificationsCount, school } = props;

    const toggleTheme = () => {
        updateAppearance(appearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md transition-[width,height] ease-linear dark:border-slate-800 dark:bg-slate-950/90">
            <div className="flex items-center gap-2 overflow-hidden">
                <SidebarTrigger className="-ml-1" />
                <div className="hidden md:block">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
                <div className="flex flex-col md:hidden">
                    <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {school?.name ?? 'E-Rapor Sekolah'}
                    </span>
                    {academicContext?.semester && (
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            TA {academicContext.school_year?.name} • Smt {academicContext.semester.name}
                        </span>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-2">
                {academicContext?.semester && (
                    <div className="hidden items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-800 md:flex dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-200">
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
    );
}
