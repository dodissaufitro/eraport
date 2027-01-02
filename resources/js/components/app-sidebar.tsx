import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    Award,
    Bell,
    BookOpen,
    Building2,
    Calendar,
    CalendarCheck,
    ClipboardCheck,
    FileSpreadsheet,
    FileText,
    GraduationCap,
    History,
    Layers,
    LayoutGrid,
    MonitorPlay,
    ShieldCheck,
    Sparkles,
    UserCheck,
    Users,
} from 'lucide-react';

export function AppSidebar() {
    const { url, props } = usePage<SharedData>();
    const roles = props.auth.user?.roles ?? [];
    const hasRole = (allowed: string[]) => roles.includes('super_admin') || allowed.some((r) => roles.includes(r));

    const isAdmin = hasRole(['admin_sekolah']);
    const isKepsek = hasRole(['kepala_sekolah']);
    const isGuru = hasRole(['guru_mapel']);
    const isWali = hasRole(['wali_kelas']);
    const isStudentOrParent = !isAdmin && !isKepsek && !isGuru && !isWali;

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
                                    <GraduationCap className="size-5" />
                                </div>
                                <div className="grid flex-1 text-left text-sm leading-tight">
                                    <span className="truncate font-semibold">E-Rapor Digital</span>
                                    <span className="truncate text-xs opacity-75">{props.school?.name ?? 'Sekolah Indonesia'}</span>
                                </div>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Utama</SidebarGroupLabel>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={url.startsWith('/dashboard')} tooltip="Dashboard">
                                <Link href="/dashboard">
                                    <LayoutGrid />
                                    <span>Dashboard</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={url.startsWith('/notifications')} tooltip="Notifikasi & Info">
                                <Link href="/notifications">
                                    <Bell />
                                    <span>Notifikasi & Info</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>

                {isAdmin && (
                    <SidebarGroup>
                        <SidebarGroupLabel>Master Data</SidebarGroupLabel>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/master/schools')}>
                                    <Link href="/master/schools">
                                        <Building2 />
                                        <span>Profil Sekolah</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/master/school-years')}>
                                    <Link href="/master/school-years">
                                        <Calendar />
                                        <span>Tahun Ajaran & Semester</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/master/curriculums')}>
                                    <Link href="/master/curriculums">
                                        <Layers />
                                        <span>Kurikulum</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/master/teachers')}>
                                    <Link href="/master/teachers">
                                        <UserCheck />
                                        <span>Data Guru</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/master/students')}>
                                    <Link href="/master/students">
                                        <GraduationCap />
                                        <span>Data Siswa</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/master/parents')}>
                                    <Link href="/master/parents">
                                        <Users />
                                        <span>Data Orang Tua</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/master/classrooms')}>
                                    <Link href="/master/classrooms">
                                        <Building2 />
                                        <span>Kelas & Rombel</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/master/subjects')}>
                                    <Link href="/master/subjects">
                                        <BookOpen />
                                        <span>Mata Pelajaran</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/master/extracurriculars')}>
                                    <Link href="/master/extracurriculars">
                                        <Sparkles />
                                        <span>Ekstrakurikuler</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/master/users')}>
                                    <Link href="/master/users">
                                        <ShieldCheck />
                                        <span>Akun & Hak Akses</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                )}

                <SidebarGroup>
                    <SidebarGroupLabel>Akademik & Rapor</SidebarGroupLabel>
                    <SidebarMenu>
                        {(isAdmin || isKepsek || isGuru) && (
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/grades')}>
                                    <Link href="/grades">
                                        <FileSpreadsheet />
                                        <span>Input & Rekap Nilai</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )}
                        {isStudentOrParent && (
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/grades')}>
                                    <Link href="/grades">
                                        <Award />
                                        <span>Nilai Akademik</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )}
                        {(isAdmin || isKepsek || isWali || isStudentOrParent) && (
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/attendance')}>
                                    <Link href="/attendance">
                                        <CalendarCheck />
                                        <span>Absensi Siswa</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )}
                        {(isAdmin || isKepsek || isWali) && (
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/homeroom')}>
                                    <Link href="/homeroom">
                                        <ClipboardCheck />
                                        <span>Wali Kelas & Ekskul</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )}
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={url.startsWith('/cat')}>
                                <Link href="/cat">
                                    <MonitorPlay />
                                    <span>Ujian CAT</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={url.startsWith('/tahfidz')}>
                                <Link href="/tahfidz">
                                    <BookOpen />
                                    <span>Rapor Tahfidz</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={url.startsWith('/report-cards')}>
                                <Link href="/report-cards">
                                    <FileText />
                                    <span>E-Rapor Digital</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>

                {(isAdmin || isKepsek) && (
                    <SidebarGroup>
                        <SidebarGroupLabel>Sistem</SidebarGroupLabel>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={url.startsWith('/audit-logs')}>
                                    <Link href="/audit-logs">
                                        <History />
                                        <span>Audit Log</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                )}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
