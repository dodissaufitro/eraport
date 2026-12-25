import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { MobileBottomNav } from '@/components/mobile-bottom-nav';
import { ToastBanner } from '@/components/toast-banner';
import { type BreadcrumbItem } from '@/types';

export default function AppSidebarLayout({ children, breadcrumbs = [] }: { children: React.ReactNode; breadcrumbs?: BreadcrumbItem[] }) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="overflow-x-hidden pb-24 md:pb-6">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <ToastBanner />
                <div className="flex-1 p-4 md:p-6">{children}</div>
            </AppContent>
            <MobileBottomNav />
        </AppShell>
    );
}
