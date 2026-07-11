import MainDashboard from '@/Layouts/MainDashboard';
import { useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';

const ACCENT = '#FECE3C';

// Data contoh — nanti ganti dengan props dari controller Laravel,
// misalnya: export default function ItemPage({ items }) { ... }
const DUMMY_ITEMS = [
    { id: 1, name: 'Kopi Susu Gula Aren', sku: 'BRG-001', stock: 42, price: 18000 },
    { id: 2, name: 'Americano', sku: 'BRG-002', stock: 30, price: 15000 },
    { id: 3, name: 'Roti Bakar Coklat', sku: 'BRG-003', stock: 8, price: 20000 },
    { id: 4, name: 'Es Teh Manis', sku: 'BRG-004', stock: 0, price: 8000 },
    { id: 5, name: 'Croissant', sku: 'BRG-005', stock: 15, price: 22000 },
];

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(value);
}

function StockBadge({ stock }) {
    if (stock === 0) {
        return (
            <span className="inline-flex items-center rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600">
                Habis
            </span>
        );
    }
    if (stock <= 10) {
        return (
            <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-600">
                {stock} — Menipis
            </span>
        );
    }
    return (
        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-600">
            {stock}
        </span>
    );
}

function ItemPageContent() {
    const [query, setQuery] = useState('');

    const filteredItems = DUMMY_ITEMS.filter((item) =>
        item.name.toLowerCase().includes(query.toLowerCase()),
    );

    return (
        <div className="mx-auto flex h-full max-w-5xl flex-col gap-5 p-5 sm:p-8">
            {/* Judul halaman + tombol tambah */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        Barang
                    </h1>
                    <p className="text-sm text-slate-500">
                        Kelola stok, harga, dan jumlah barang.
                    </p>
                </div>

                <button
                    type="button"
                    className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-900 transition-transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                    style={{ backgroundColor: ACCENT }}
                >
                    <Plus className="h-4 w-4" strokeWidth={2} />
                    Tambah Barang
                </button>
            </div>

            {/* Search */}
            <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari barang..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-2"
                    style={{ '--tw-ring-color': ACCENT }}
                />
            </div>

            {/* Tabel barang — desktop */}
            <div className="hidden overflow-hidden rounded-2xl border border-slate-200 sm:block">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                            <th className="px-4 py-3 font-medium">Nama Barang</th>
                            <th className="px-4 py-3 font-medium">SKU</th>
                            <th className="px-4 py-3 font-medium">Stok</th>
                            <th className="px-4 py-3 font-medium">Harga</th>
                            <th className="px-4 py-3 font-medium text-right">
                                Aksi
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredItems.map((item) => (
                            <tr
                                key={item.id}
                                className="transition-colors hover:bg-slate-50/60"
                            >
                                <td className="px-4 py-3 font-medium text-slate-800">
                                    {item.name}
                                </td>
                                <td className="px-4 py-3 text-slate-500">
                                    {item.sku}
                                </td>
                                <td className="px-4 py-3">
                                    <StockBadge stock={item.stock} />
                                </td>
                                <td className="px-4 py-3 text-slate-700">
                                    {formatRupiah(item.price)}
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex justify-end gap-1">
                                        <button
                                            type="button"
                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                                            aria-label={`Edit ${item.name}`}
                                        >
                                            <Pencil
                                                className="h-4 w-4"
                                                strokeWidth={1.75}
                                            />
                                        </button>
                                        <button
                                            type="button"
                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                                            aria-label={`Hapus ${item.name}`}
                                        >
                                            <Trash2
                                                className="h-4 w-4"
                                                strokeWidth={1.75}
                                            />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}

                        {filteredItems.length === 0 && (
                            <tr>
                                <td
                                    colSpan={5}
                                    className="px-4 py-8 text-center text-sm text-slate-400"
                                >
                                    Barang tidak ditemukan.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Daftar barang — mobile (kartu, bukan tabel) */}
            <div className="flex flex-col gap-3 sm:hidden">
                {filteredItems.map((item) => (
                    <div
                        key={item.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-4"
                    >
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                                {item.name}
                            </p>
                            <p className="text-xs text-slate-500">
                                {item.sku} · {formatRupiah(item.price)}
                            </p>
                            <div className="mt-1.5">
                                <StockBadge stock={item.stock} />
                            </div>
                        </div>
                        <div className="flex shrink-0 gap-1">
                            <button
                                type="button"
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                                aria-label={`Edit ${item.name}`}
                            >
                                <Pencil className="h-4 w-4" strokeWidth={1.75} />
                            </button>
                            <button
                                type="button"
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600"
                                aria-label={`Hapus ${item.name}`}
                            >
                                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                            </button>
                        </div>
                    </div>
                ))}

                {filteredItems.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-400">
                        Barang tidak ditemukan.
                    </p>
                )}
            </div>
        </div>
    );
}

// Halaman ini dibungkus dengan MainDashboard supaya header + sidebar
// (burger menu) tetap sama seperti halaman lain.
export default function ItemPage() {
    return (
        <MainDashboard>
            <ItemPageContent />
        </MainDashboard>
    );
}