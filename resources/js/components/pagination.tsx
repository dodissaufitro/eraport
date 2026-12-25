import { Link } from '@inertiajs/react';

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export function Pagination({ links }: { links: PaginationLink[] }) {
    if (!links || links.length <= 3) return null;

    return (
        <div className="mt-4 flex flex-wrap items-center justify-end gap-1.5">
            {links.map((link, idx) => {
                const label = link.label
                    .replace('&laquo; Previous', '« Sebelumnya')
                    .replace('Next &raquo;', 'Berikutnya »');

                if (!link.url) {
                    return (
                        <span
                            key={idx}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-400 dark:border-slate-800 dark:text-slate-600"
                        >
                            {label}
                        </span>
                    );
                }

                return (
                    <Link
                        key={idx}
                        href={link.url}
                        preserveScroll
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                            link.active
                                ? 'border-blue-600 bg-blue-600 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                    >
                        {label}
                    </Link>
                );
            })}
        </div>
    );
}
