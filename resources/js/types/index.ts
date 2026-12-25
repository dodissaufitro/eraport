import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SchoolInfo {
    id: number;
    name: string;
    npsn: string;
    education_level: string;
    logo_path?: string | null;
    city?: string | null;
}

export interface AcademicContext {
    school_year: { id: number; name: string } | null;
    semester: {
        id: number;
        name: string;
        semester_number: number;
        grade_deadline?: string | null;
    } | null;
}

export interface SharedData {
    name: string;
    quote?: { message: string; author: string };
    auth: Auth;
    school: SchoolInfo | null;
    academicContext: AcademicContext;
    unreadNotificationsCount: number;
    flash: {
        success?: string | null;
        error?: string | null;
    };
    [key: string]: unknown;
}

export interface User {
    id: number;
    school_id?: number | null;
    name: string;
    email: string;
    avatar?: string;
    phone?: string | null;
    avatar_path?: string | null;
    is_active: boolean;
    email_verified_at?: string | null;
    roles: string[];
    role_labels: string[];
    primary_role: string | null;
    permissions: string[];
    teacher_id?: number | null;
    student_id?: number | null;
    parent_id?: number | null;
    [key: string]: unknown;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}
