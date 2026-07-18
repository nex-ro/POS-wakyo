import MainDashboard from '@/Layouts/MainDashboard';
import { useState } from 'react';
import { Plus, Search, Pencil, Trash2, Filter } from 'lucide-react';
import { useForm } from '@inertiajs/react';
import FormModal from './FormModal';

const ACCENT = '#FECE3C';

function formatRupiah(value) {
    if (!value && value !== 0) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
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
                Sisa {stock}
            </span>
        );
    }
    return (
        <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-600">
            Stok {stock}
        </span>
    );
}

function ProductsPageContent({ products }) {
    const [query, setQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Semua');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const { delete: destroy } = useForm();

    const categories = ['Semua', 'Ayam', 'Ikan', 'Seafood', 'Sayur', 'Minuman', 'Lainnya'];

    const filteredItems = products.filter((item) => {
        const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase());
        const matchesCategory = selectedCategory === 'Semua' || item.category === selectedCategory;
        return matchesQuery && matchesCategory;
    });

    const openAddModal = () => {
        setSelectedProduct(null);
        setIsModalOpen(true);
    };

    const openEditModal = (product) => {
        setSelectedProduct(product);
        setIsModalOpen(true);
    };

    const handleDelete = (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus barang ini?')) {
            destroy(route('products.destroy', id));
        }
    };

    return (
        <div className="flex h-full w-full flex-col bg-[#F8F9FA]">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between px-6 md:px-12 lg:px-20 py-5 gap-4 sticky top-0 z-10 bg-[#F8F9FA]/90 backdrop-blur-xl border-b border-slate-100">
                <div className="flex items-center gap-4">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight hidden lg:block">
                        Menu Produk
                    </h1>
                </div>

                {/* Filter & Search Bar */}
                <div className="flex items-center gap-3 overflow-x-auto pb-2 lg:pb-0 hide-scrollbar">
                    {/* Categories Tab */}
                    <div className="flex bg-white rounded-xl p-1 shadow-sm border border-slate-200">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 py-2.5 text-sm font-bold rounded-lg transition-colors whitespace-nowrap ${
                                    selectedCategory === cat 
                                    ? 'bg-[#18534F] text-white shadow' 
                                    : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Search Box */}
                    <div className="relative w-48 shrink-0">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Cari menu..."
                            className="w-full rounded-xl border border-slate-200 shadow-sm py-2.5 pl-9 pr-3 text-sm font-medium text-slate-700 focus:border-slate-400 focus:ring-0 bg-white"
                        />
                    </div>
                    
                    <button
                        type="button"
                        onClick={openAddModal}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-slate-900 shadow-sm hover:shadow-md transition-all shrink-0 whitespace-nowrap"
                        style={{ backgroundColor: ACCENT }}
                    >
                        <Plus className="h-5 w-5" strokeWidth={2} />
                        Tambah Menu
                    </button>
                </div>
            </div>

            {/* E-commerce Grid Layout */}
            <div className="flex-1 overflow-y-auto p-6 md:px-12 lg:px-20">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 pb-20">
                {filteredItems.map((item) => (
                    <div
                        key={item.id}
                        className={`group flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm transition-all duration-300 ${
                            item.is_active !== false 
                                ? 'hover:shadow-md hover:-translate-y-1' 
                                : 'opacity-60 grayscale-[30%]'
                        }`}
                    >
                        {/* Image Container */}
                        <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
                            <img 
                                src={item.image ? `/storage/${item.image}` : '/storage/wakyo.jpg'} 
                                alt={item.name} 
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = '/storage/wakyo.jpg';
                                }}
                            />
                            
                            {/* Overlay Actions on Hover */}
                            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 backdrop-blur-[2px]">
                                <button
                                    type="button"
                                    onClick={() => openEditModal(item)}
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-slate-700 hover:text-slate-900 hover:scale-110 transition-transform shadow-lg"
                                    title="Edit"
                                >
                                    <Pencil className="h-5 w-5" strokeWidth={1.75} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(item.id)}
                                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-red-500 hover:text-red-600 hover:scale-110 transition-transform shadow-lg"
                                    title="Hapus"
                                >
                                    <Trash2 className="h-5 w-5" strokeWidth={1.75} />
                                </button>
                            </div>

                            {/* Removed Tags Overlay */}
                        </div>

                        {/* Content */}
                        <div className="flex flex-1 flex-col justify-between p-4 relative">
                            {/* Disabled Overlay blocking clicks inside the content partially but leaving edit button functional */}
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="font-semibold text-slate-800 line-clamp-1 leading-tight">
                                        {item.name}
                                    </h3>
                                    {item.is_active === false && (
                                        <span className="shrink-0 rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700 uppercase tracking-wider">
                                            Non-Aktif
                                        </span>
                                    )}
                                </div>
                                
                                {/* Moved Tags */}
                                <div className="mt-1.5 flex flex-wrap gap-1">
                                    {item.category && (
                                        <span className="inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                                            {item.category}
                                        </span>
                                    )}
                                    {item.cooking_method && item.cooking_method.split(',').map((method, idx) => method.trim() ? (
                                        <span key={idx} className="inline-flex items-center rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 border border-amber-100">
                                            {method.trim()}
                                        </span>
                                    ) : null)}
                                </div>

                                <p className="text-xs text-slate-500 mt-2 line-clamp-2 min-h-[2.5rem]">
                                    {item.description || "Tidak ada deskripsi"}
                                </p>
                                <div className="mt-2 text-lg font-bold flex items-baseline gap-1" style={{ color: '#E8612E' }}>
                                    {formatRupiah(item.price)}
                                    <span className="text-[10px] font-medium text-slate-500">
                                        / {item.calculation_method === 'Berdasarkan Berat (Gram)' ? '100g' : item.calculation_method === 'Per Biji/Potong' ? 'Pcs' : 'Porsi'}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="mt-3 flex items-center justify-between border-t border-slate-50 pt-3">
                                <StockBadge stock={item.stock} />
                                
                                {/* Mobile Actions (visible only on small screens since hover doesn't work well) */}
                                <div className="flex sm:hidden gap-2">
                                    <button onClick={() => openEditModal(item)} className="p-1.5 text-slate-400 hover:text-slate-700">
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {filteredItems.length === 0 && (
                    <div className="col-span-full py-16 text-center">
                        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 mb-4">
                            <Search className="h-8 w-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900">Menu tidak ditemukan</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Coba ubah filter kategori atau kata kunci pencarian.
                        </p>
                    </div>
                )}
                </div>
            </div>

            <FormModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                product={selectedProduct} 
            />
        </div>
    );
}

export default function ProductsPage({ products }) {
    return (
        <MainDashboard>
            <ProductsPageContent products={products} />
        </MainDashboard>
    );
}
