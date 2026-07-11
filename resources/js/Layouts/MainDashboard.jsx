import { Link, usePage, Head } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import {
    Menu,
    X,
    Users,
    UserCog,
    CreditCard,
    Package,
    ClipboardList,
    ChevronDown,
    LogOut,
    BarChart3,
} from 'lucide-react';

const BRAND = 'Wakyo';
const ACCENT = '#FECE3C';
const PLACEHOLDER_HREF = '/welcome';

const MENU_ITEMS = [
     {
        key: 'payment',
        title: 'Payment',
        subtitle: 'Bill, bayar, settlement',
        href: 'payment.index',
        icon: CreditCard,
        roles: ['admin', 'staff'],
    },
     {
        key: 'inventory',
        title: 'Barang',
        subtitle: 'Stok, harga, jumlah',
        href: 'products.index',
        icon: Package,
        roles: ['admin'],
    },
    {
        key: 'staff',
        title: 'Kelola Staff',
        subtitle: 'Role & akses',
        href: 'staff.index',
        icon: Users,
        roles: ['admin'],
    },
   
    {
        key: 'stock-opname',
        title: 'Stock Opname',
        subtitle: 'Cocokkan stok fisik',
        href: 'stock-opname.index',
        icon: ClipboardList,
        roles: ['admin'],
    },
    {
        key: 'analytics',
        title: 'Analitik',
        subtitle: 'Laporan & statistik',
        href: 'analytics.index',
        icon: BarChart3,
        roles: ['admin'],
    },
     {
        key: 'Akun',
        title: 'Kelola User',
        subtitle: 'Data & status',
        href: 'employees.index',
        icon: UserCog,
        roles: ['admin'],
    },
];

function BrandMark() {
    return (
        <div className="flex items-center gap-2">
            <span
                className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-extrabold text-slate-900"
                style={{ backgroundColor: ACCENT }}
            >
                W
            </span>
            <span className="text-base font-bold tracking-tight text-slate-900">
                {BRAND}
            </span>
        </div>
    );
}

function UserMenu({ user }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        function handleClickOutside(e) {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const initial = (user?.name ?? '?').charAt(0).toUpperCase();

    return (
        <div className="relative" ref={ref}>
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-slate-200 py-1.5 pl-1.5 pr-3 text-sm transition-colors hover:border-slate-300 focus:outline-none focus-visible:ring-2"
                style={{ '--tw-ring-color': ACCENT }}
                aria-expanded={open}
            >
                <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-slate-900"
                    style={{ backgroundColor: ACCENT }}
                >
                    {initial}
                </span>
                <span className="hidden max-w-[8rem] truncate font-medium text-slate-700 sm:inline">
                    {user?.name ?? 'Pengguna'}
                </span>
                <ChevronDown
                    className={`h-4 w-4 text-slate-400 transition-transform ${
                        open ? 'rotate-180' : ''
                    }`}
                    strokeWidth={2}
                />
            </button>

            {open && (
                <div className="absolute right-0 z-30 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                    <div className="border-b border-slate-100 px-4 py-3">
                        <p className="truncate text-sm font-semibold text-slate-800">
                            {user?.name ?? 'Pengguna'}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                            {user?.email ?? ''}
                        </p>
                    </div>
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900"
                    >
                        <LogOut className="h-4 w-4" strokeWidth={1.75} />
                        Keluar
                    </Link>
                </div>
            )}
        </div>
    );
}

function MenuDrawer({ open, onClose, items }) {
    useEffect(() => {
        function handleEscape(e) {
            if (e.key === 'Escape') onClose();
        }
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    const isActive = (item) => {
        try {
            if (route().current(item.href)) return true;
            const wildcard = item.href.endsWith('.index')
                ? item.href.replace('.index', '.*')
                : `${item.href}.*`;
            if (route().current(wildcard)) return true;
        } catch (e) {}

        if (item.href === 'payment.index') {
            try {
                if (route().current('dashboard')) return true;
            } catch (e) {}
        }
        return false;
    };

    const getRouteUrl = (routeName) => {
        try {
            if (route().has(routeName)) {
                return route(routeName);
            }
        } catch (e) {}
        if (routeName === 'payment.index') {
            try {
                return route('dashboard');
            } catch (e) {}
        }
        return '#';
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 z-30 bg-slate-900/30 transition-opacity ${
                    open
                        ? 'pointer-events-auto opacity-100'
                        : 'pointer-events-none opacity-0'
                }`}
                onClick={onClose}
                aria-hidden="true"
            />

            {/* Panel */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col border-r border-slate-100 bg-white shadow-xl transition-transform duration-200 ${
                    open ? 'translate-x-0' : '-translate-x-full'
                }`}
                role="dialog"
                aria-label="Menu navigasi"
            >
                <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4">
                    <BrandMark />
                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-700"
                        aria-label="Tutup menu"
                    >
                        <X className="h-5 w-5" strokeWidth={1.75} />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 py-4">
                    <ul className="flex flex-col gap-1">
                        {items.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item);
                            return (
                                <li key={item.key}>
                                    <Link
                                        href={getRouteUrl(item.href)}
                                        className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors ${
                                            active
                                                ? 'bg-[#FECE3C]/20 text-slate-900 font-semibold'
                                                : 'hover:bg-[#FECE3C]/15 text-slate-600'
                                        }`}
                                    >
                                        <span
                                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
                                                active
                                                    ? 'bg-[#FECE3C] text-slate-900 shadow-sm'
                                                    : 'bg-slate-50 text-slate-500 group-hover:bg-[#FECE3C]/30 group-hover:text-slate-900'
                                            }`}
                                        >
                                            <Icon
                                                className="h-5 w-5"
                                                strokeWidth={1.75}
                                            />
                                        </span>
                                        <span className="flex flex-col">
                                            <span className={`text-sm font-semibold ${active ? 'text-slate-900' : 'text-slate-700 group-hover:text-slate-900'}`}>
                                                {item.title}
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                {item.subtitle}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* Logout Button di paling bawah sidebar */}
                <div className="shrink-0 border-t border-slate-100 p-4">
                    <Link
                        href="/logout"
                        method="post"
                        as="button"
                        className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500 transition-colors group-hover:bg-red-100 group-hover:text-red-600">
                            <LogOut className="h-5 w-5" strokeWidth={1.75} />
                        </span>
                        Keluar
                    </Link>
                </div>
            </aside>
        </>
    );
}

// Konten default kalau MainDashboard dipakai tanpa children, misalnya
// saat halaman ini diakses langsung sebagai beranda.
function DefaultContent() {
    return (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 text-center sm:px-8">
            <span
                className="flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-extrabold text-slate-900"
                style={{ backgroundColor: ACCENT }}
            >
                W
            </span>
            <div>
                <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    Selamat datang di {BRAND}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Ketuk ikon menu di kiri atas untuk membuka daftar modul.
                </p>
            </div>
        </div>
    );
}

// MainDashboard sekarang jadi LAYOUT yang bisa dipakai ulang: header +
// sidebar (burger menu) tetap konsisten, sementara isi halamannya
// tinggal dioper lewat prop `children`.
//
// Cara pakai #1 — dibungkus manual di tiap halaman:
//
//   import MainDashboard from '@/Pages/MainDashboard';
//
//   export default function PaymentPage() {
//       return (
//           <MainDashboard>
//               <div className="p-6">{/* konten halaman payment */}</div>
//           </MainDashboard>
//       );
//   }
//
// Cara pakai #2 — sebagai persistent layout Inertia (state sidebar
// tidak reset saat pindah halaman):
//
//   PaymentPage.layout = (page) => <MainDashboard children={page} />;
//
// Kalau tidak diberi children sama sekali, halaman ini akan
// menampilkan konten default (layar sambutan "Wakyo").
export default function MainDashboard({ children, title }) {
    const user = usePage().props.auth.user;
    const role = user?.role ?? 'staff';
    const permissions = user?.permissions || [];
    const [menuOpen, setMenuOpen] = useState(false);

    const visibleItems = MENU_ITEMS.filter((item) => {
        if (role === 'admin') return true;
        if (item.key === 'payment') return true;
        if (item.key === 'Akun') return false;
        return permissions.includes(item.key);
    });

    const activeItem = visibleItems.find((item) => {
        try {
            if (route().current(item.href)) return true;
            const wildcard = item.href.endsWith('.index')
                ? item.href.replace('.index', '.*')
                : `${item.href}.*`;
            if (route().current(wildcard)) return true;
        } catch (e) {}
        if (item.href === 'payment.index') {
            try {
                if (route().current('dashboard')) return true;
            } catch (e) {}
        }
        return false;
    });

    const pageTitle = title || (activeItem ? activeItem.title : null);

    return (
        <div className="flex h-screen w-full flex-col overflow-hidden bg-white">
            {pageTitle && <Head title={pageTitle} />}

            {/* Header */}
            <header className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-8">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => setMenuOpen(true)}
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-[#FECE3C]/20 focus:outline-none focus-visible:ring-2"
                        style={{ '--tw-ring-color': ACCENT }}
                        aria-label="Buka menu"
                    >
                        <Menu className="h-5 w-5" strokeWidth={1.75} />
                    </button>

                    <BrandMark />

                    {pageTitle && (
                        <>
                            <span className="h-5 w-[1px] bg-slate-200" />
                            <span className="text-sm font-semibold text-slate-700">
                                {pageTitle}
                            </span>
                        </>
                    )}
                </div>

                <UserMenu user={user} />
            </header>

            {/* Drawer berisi menu (payment, barang, staff, stock opname, kelola user) */}
            <MenuDrawer
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                items={visibleItems}
            />

            {/* Konten: kalau ada children, tampilkan itu (halaman apa pun
                yang membungkus dirinya dengan MainDashboard). Kalau
                tidak ada, tampilkan konten default. */}
            {children ? (
                <main className="flex-1 overflow-y-auto">{children}</main>
            ) : (
                <DefaultContent />
            )}
        </div>
    );
}