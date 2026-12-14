import React, { useState, useEffect } from 'react';
import MainDashboard from '@/Layouts/MainDashboard';
import { useForm, router, usePage } from '@inertiajs/react';
import { Search, ChevronLeft, ChevronRight, CheckCircle2, Clock, CalendarDays, X, Plus, Minus, Trash2, ShoppingBag, Edit, ArrowLeft, Unlock, Printer, Undo2 } from 'lucide-react';
import qz from 'qz-tray';
import toast from 'react-hot-toast';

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

function formatDate(dateString) {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }).format(d);
}

function formatTime(dateString) {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: true }).format(d);
}

function StatusBadge({ status }) {
    if (status === 'Completed') return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-100">
            <CheckCircle2 className="h-3.5 w-3.5" /> Lunas
        </span>
    );
    if (status === 'Ready') return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-100">
            <CheckCircle2 className="h-3.5 w-3.5" /> Siap
        </span>
    );
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-100">
            <Clock className="h-3.5 w-3.5" /> Dimasak
        </span>
    );
}

// ==========================================
// KASIR VIEW (Order Creation / Edit)
// ==========================================
function KasirView({ products, onClose, editingOrder = null }) {
    const [query, setQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('Semua');

    const { data, setData, post, put, processing } = useForm({
        order_number: editingOrder?.order_number || '',
        table_number: editingOrder?.table_number || '',
        order_type: editingOrder?.order_type || 'Dine In',
        items: editingOrder ? editingOrder.items.map(i => ({
            product_id: i.product_id,
            name: i.product?.name || 'Item',
            price: parseFloat(i.price),
            quantity: parseFloat(i.quantity),
            isGram: i.product?.calculation_method === 'Berdasarkan Berat (Gram)'
        })) : [],
    });

    const CATEGORY_LIST = ['Ayam', 'Ikan', 'Seafood', 'Sayur', 'Minuman', 'Lainnya'];
    const categories = ['Semua', ...CATEGORY_LIST];

    const filteredItems = products.filter((item) => {
        const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase());

        let itemCat = item.category;
        if (!CATEGORY_LIST.includes(itemCat)) {
            itemCat = 'Lainnya';
        }

        const matchesCategory = selectedCategory === 'Semua' || itemCat === selectedCategory;
        return matchesQuery && matchesCategory;
    });

    const addToCart = (product) => {
        const isGram = product.calculation_method === 'Berdasarkan Berat (Gram)';
        const existingItem = data.items.find(item => item.product_id === product.id);
        if (existingItem) {
            setData('items', data.items.map(item =>
                item.product_id === product.id ? { ...item, quantity: parseFloat(item.quantity) + 1 } : item
            ));
        } else {
            setData('items', [...data.items, {
                product_id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1,
                isGram: isGram
            }]);
        }
    };

    const updateQuantity = (productId, val, isAbsolute = false) => {
        setData('items', data.items.map(item => {
            if (item.product_id === productId) {
                let newQuantity;
                if (isAbsolute) {
                    newQuantity = val;
                } else {
                    const current = parseFloat(item.quantity) || 0;
                    const calculated = current + val;
                    newQuantity = item.isGram ? parseFloat(calculated.toFixed(2)) : calculated;
                    if (newQuantity < (item.isGram ? 0.1 : 0.5)) {
                        return item;
                    }
                }
                return { ...item, quantity: newQuantity };
            }
            return item;
        }));
    };

    const calculateItemTotal = (item) => {
        const qty = parseFloat(item.quantity) || 0;
        return item.price * qty;
    };

    const removeItem = (productId) => {
        setData('items', data.items.filter(item => item.product_id !== productId));
    };

    const rawTotalAmount = data.items.reduce((sum, item) => sum + calculateItemTotal(item), 0);
    const totalAmount = Math.round(rawTotalAmount / 1000) * 1000;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (data.items.length === 0) return toast.error("Pesanan kosong!");
        if (!data.order_number) return toast.error("Nomor Pesanan wajib diisi!");

        const handleFormError = (errors) => {
            if (errors.order_number) {
                toast.error(errors.order_number);
            } else {
                toast.error("Terjadi kesalahan. Silakan periksa form Anda.");
            }
        };

        if (editingOrder) {
            put(route('orders.update', editingOrder.id), {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => onClose(),
                onError: handleFormError
            });
        } else {
            post(route('orders.store'), {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => onClose(),
                onError: handleFormError
            });
        }
    };

    return (
        <div className="flex h-full flex-col lg:flex-row bg-[#F8F9FA] overflow-hidden">
            {/* Left: Product Menu */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Header */}
                <div className="bg-white px-6 md:pl-12 lg:pl-20 py-5 border-b border-slate-100 flex items-center justify-between shadow-sm z-10 shrink-0">
                    <div className="flex items-center gap-4">
                        <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors">
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">{editingOrder ? 'Edit Pesanan' : 'Buat Pesanan Baru'}</h1>
                            <p className="text-xs text-slate-500 font-medium">Pilih menu dari katalog</p>
                        </div>
                    </div>
                    <div className="relative w-64 hidden sm:block">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Cari menu..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-slate-300 focus:ring-0 bg-slate-50"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 md:pl-12 lg:pl-20 bg-[#F8F9FA]">
                    {/* Category Tabs (Fixed overlap bug) */}
                    <div className="mb-6">
                        <div className="flex overflow-x-auto pb-2 gap-2 hide-scrollbar">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-semibold transition-all ${selectedCategory === cat
                                        ? 'bg-[#18534F] text-white shadow-md'
                                        : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-10">
                        {filteredItems.map(product => {
                            const isGram = product.calculation_method === 'Berdasarkan Berat (Gram)';
                            return (
                                <div
                                    key={product.id}
                                    onClick={() => addToCart(product)}
                                    className="group cursor-pointer flex flex-col overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-lg transition-all hover:-translate-y-1"
                                >
                                    <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative">
                                        <img
                                            src={product.image ? `/storage/${product.image}` : '/storage/wakyo.jpg'}
                                            alt={product.name}
                                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            onError={(e) => { e.target.onerror = null; e.target.src = '/storage/wakyo.jpg'; }}
                                        />
                                        {isGram && (
                                            <div className="absolute top-2 left-2 bg-amber-400 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
                                                Timbang
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                                        <h3 className="font-bold text-slate-800 line-clamp-2 text-sm leading-tight mb-2">{product.name}</h3>
                                        <div className="mt-auto flex items-end justify-between">
                                            <div>
                                                <p className="font-extrabold text-[#E8612E] text-base leading-none">
                                                    {formatRupiah(product.price)}
                                                </p>
                                                {isGram && <span className="text-[10px] font-medium text-slate-500">/ Ons</span>}
                                            </div>
                                            <div className="h-7 w-7 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-[#FECE3C] group-hover:text-slate-900 transition-colors">
                                                <Plus className="h-4 w-4" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {filteredItems.length === 0 && (
                            <div className="col-span-full py-20 text-center text-slate-400">
                                Menu tidak ditemukan.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Right: Cart Details (Redesigned) */}
            <div className="w-full lg:w-[480px] bg-white flex flex-col shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.1)] z-20">
                <div className="p-6 md:pr-12 lg:pr-20 border-b border-slate-100 shrink-0 bg-slate-50/50">
                    <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-5">
                        <ShoppingBag className="h-5 w-5 text-[#E8612E]" /> Detail Pesanan
                    </h2>

                    <div className="flex flex-col gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">No. Pesanan / Meja</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={data.order_number}
                                    onChange={e => setData('order_number', e.target.value)}
                                    placeholder="No. Pesanan"
                                    required
                                    className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm font-semibold focus:border-slate-400 focus:ring-0"
                                />
                                <input
                                    type="text"
                                    value={data.table_number}
                                    onChange={e => setData('table_number', e.target.value)}
                                    placeholder="Meja"
                                    className="w-24 rounded-xl border border-slate-200 py-2.5 px-3 text-sm font-semibold text-center focus:border-slate-400 focus:ring-0"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                            {['Dine In', 'Takeaway'].map(type => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setData('order_type', type)}
                                    className={`py-2 text-sm font-bold rounded-lg transition-all ${data.order_type === type
                                        ? 'bg-white text-[#18534F] shadow-sm'
                                        : 'text-slate-500 hover:text-slate-700'
                                        }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 md:pr-12 lg:pr-20 bg-white">
                    {data.items.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-300">
                            <ShoppingBag className="h-16 w-16 mb-4 opacity-50" strokeWidth={1} />
                            <p className="font-medium text-sm">Belum ada menu dipilih</p>
                        </div>
                    ) : (
                        <ul className="flex flex-col gap-4">
                            {data.items.map((item) => (
                                <li key={item.product_id} className="flex flex-col gap-3 p-4 border border-slate-100 rounded-2xl bg-white shadow-sm hover:border-slate-200 transition-colors">
                                    <div className="flex justify-between items-start">
                                        <div className="pr-4">
                                            <span className="font-bold text-slate-800 text-sm leading-tight line-clamp-2">{item.name}</span>
                                            <span className="text-xs text-slate-500 font-medium block mt-0.5">
                                                {formatRupiah(item.price)} {item.isGram ? '/ Ons' : '/ Porsi'}
                                            </span>
                                        </div>
                                        <span className="font-extrabold text-[#E8612E] text-sm shrink-0">
                                            {formatRupiah(calculateItemTotal(item))}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                                        <div className="flex items-center gap-2 bg-slate-50 rounded-xl p-1 border border-slate-100">
                                            <button type="button" onClick={() => updateQuantity(item.product_id, item.isGram ? -0.1 : -0.5)} className="p-1.5 rounded-lg bg-white text-slate-600 hover:text-slate-900 shadow-sm"><Minus className="h-3.5 w-3.5" /></button>
                                            <div className="flex items-center justify-center bg-transparent w-16 text-center">
                                                <input
                                                    type="number"
                                                    step={item.isGram ? "0.01" : "0.5"}
                                                    min={item.isGram ? "0.1" : "0.5"}
                                                    value={Number(item.quantity)}
                                                    onChange={(e) => updateQuantity(item.product_id, e.target.value, true)}
                                                    onBlur={(e) => {
                                                        let val = parseFloat(e.target.value) || 0;
                                                        if (item.isGram) {
                                                            val = parseFloat(val.toFixed(2));
                                                            if (val < 0.1) val = 0.1;
                                                        } else {
                                                            val = Math.round(val * 2) / 2;
                                                            if (val < 0.5) val = 0.5;
                                                        }
                                                        updateQuantity(item.product_id, val, true);
                                                    }}
                                                    className="w-full text-center bg-transparent border-none focus:ring-0 p-0 text-sm font-bold text-slate-800"
                                                />
                                            </div>
                                            <button type="button" onClick={() => updateQuantity(item.product_id, item.isGram ? 0.1 : 0.5)} className="p-1.5 rounded-lg bg-white text-slate-600 hover:text-slate-900 shadow-sm"><Plus className="h-3.5 w-3.5" /></button>
                                        </div>
                                        <button type="button" onClick={() => removeItem(item.product_id)} className="text-red-400 hover:text-red-500 p-2 hover:bg-red-50 rounded-xl transition-colors">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="p-6 md:pr-12 lg:pr-20 bg-white border-t border-slate-100 shrink-0 shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.05)]">
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 mb-2 text-sm text-slate-600">
                        <span className="font-semibold">Total Item</span>
                        <span className="font-bold text-slate-800">{data.items.length}</span>
                    </div>
                    <div className="flex items-center justify-between mb-4 bg-slate-50 p-4 rounded-xl">
                        <span className="text-slate-600 font-bold text-sm uppercase tracking-wider">Total Pembayaran</span>
                        <span className="text-2xl font-black text-[#18534F]">{formatRupiah(totalAmount)}</span>
                    </div>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={processing || data.items.length === 0}
                        className="w-full flex items-center justify-center py-4 px-4 rounded-xl font-bold text-slate-900 transition-transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                        style={{ backgroundColor: ACCENT }}
                    >
                        {processing ? 'Memproses...' : (editingOrder ? 'Simpan Perubahan' : 'Proses Orderan')}
                    </button>
                </div>
            </div>
        </div>
    );
}


// ==========================================
// PAYMENT / BILLS VIEW
// ==========================================

function PaymentModal({ isOpen, onClose, order, onPaymentSuccess }) {
    const [shouldPrintReceipt, setShouldPrintReceipt] = useState(false);
    const { data, setData, post, processing, reset } = useForm({
        payment_type: 'Cash',
        amount_paid: order?.total_price || 0,
        discount_type: 'nominal',
        discount_value: '',
    });

    useEffect(() => {
        if (isOpen && order) {
            reset();
            setData('amount_paid', order.total_price);
            setShouldPrintReceipt(false);
        }
    }, [isOpen, order]);

    let discountAmount = 0;
    let finalPrice = 0;
    let change = 0;

    if (order) {
        const dv = parseFloat(data.discount_value) || 0;
        if (data.discount_type === 'percentage') {
            discountAmount = (order.total_price * dv) / 100;
        } else {
            discountAmount = dv;
        }
        finalPrice = Math.max(0, order.total_price - discountAmount);
        change = Math.max(0, data.amount_paid - finalPrice);
    }

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (isOpen && e.key === 'F8') {
                e.preventDefault();
                setData('amount_paid', finalPrice);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, finalPrice, setData]);

    if (!isOpen || !order) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('orders.pay', order.id), {
            onSuccess: () => {
                if (shouldPrintReceipt) {
                    onPaymentSuccess(order, data);
                }
                onClose();
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
            <div className="max-h-full w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden flex flex-col">
                <div className="flex shrink-0 items-center justify-between p-6 bg-slate-50 border-b border-slate-100">
                    <div>
                        <h2 className="text-xl font-extrabold text-slate-900">Pembayaran</h2>
                        <p className="text-sm font-medium text-slate-500 mt-1">{order.order_number}</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 bg-white rounded-xl shadow-sm hover:shadow">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="min-h-0 overflow-y-auto p-6">
                    <div className="bg-[#18534F] text-white rounded-2xl p-5 mb-6 shadow-lg relative overflow-hidden">
                        {discountAmount > 0 && (
                            <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                                Diskon {data.discount_type === 'percentage' ? `${data.discount_value}%` : formatRupiah(discountAmount)}
                            </div>
                        )}
                        <div className="flex justify-between items-center">
                            <div>
                                <span className="font-semibold text-emerald-100 uppercase text-xs tracking-wider">Total Tagihan</span>
                                {discountAmount > 0 && (
                                    <div className="text-sm line-through text-emerald-200 mt-1">{formatRupiah(order.total_price)}</div>
                                )}
                            </div>
                            <span className="text-3xl font-black">{formatRupiah(finalPrice)}</span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Diskon</label>
                                <div className="flex bg-slate-100 p-1 rounded-xl">
                                    <button
                                        type="button"
                                        onClick={() => setData('discount_type', 'nominal')}
                                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${data.discount_type === 'nominal' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        Nominal
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setData('discount_type', 'percentage')}
                                        className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${data.discount_type === 'percentage' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        Persen
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Nilai Diskon</label>
                                <input
                                    type="text"
                                    placeholder={data.discount_type === 'percentage' ? '0 - 100' : 'Rp 0'}
                                    value={
                                        data.discount_type === 'percentage'
                                            ? data.discount_value
                                            : (data.discount_value ? parseInt(data.discount_value).toLocaleString('id-ID') : '')
                                    }
                                    onChange={(e) => {
                                        if (data.discount_type === 'percentage') {
                                            setData('discount_value', e.target.value.replace(/[^0-9.]/g, ''));
                                        } else {
                                            const rawValue = e.target.value.replace(/[^0-9]/g, '');
                                            setData('discount_value', rawValue ? parseInt(rawValue, 10) : '');
                                        }
                                    }}
                                    className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm font-bold focus:border-slate-400 focus:ring-0"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Metode Pembayaran</label>
                            <div className="grid grid-cols-2 gap-3">
                                {['Cash', 'Non Cash'].map(type => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => setData('payment_type', type)}
                                        className={`py-3 px-4 rounded-xl text-sm font-bold transition-all border-2 ${data.payment_type === type
                                            ? 'border-slate-900 bg-slate-900 text-white shadow-md'
                                            : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'
                                            }`}
                                    >
                                        {type === 'Non Cash' ? 'Transfer' : type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {data.payment_type === 'Cash' && (
                            <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="flex items-center justify-between mb-2">
                                    <label className="block text-sm font-bold text-slate-700">Uang Diterima (Rp)</label>
                                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">Tekan F8 = Uang Pas</span>
                                </div>
                                <input
                                    type="text"
                                    value={data.amount_paid ? parseInt(data.amount_paid).toLocaleString('id-ID') : ''}
                                    onChange={(e) => {
                                        const rawValue = e.target.value.replace(/[^0-9]/g, '');
                                        setData('amount_paid', rawValue ? parseInt(rawValue, 10) : '');
                                    }}
                                    className="w-full rounded-xl border-2 border-slate-100 py-3.5 px-4 text-xl font-bold text-slate-900 focus:border-[#FECE3C] focus:ring-0 transition-colors"
                                />
                                {change > 0 && (
                                    <div className="mt-4 flex justify-between items-center p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl">
                                        <span className="font-bold text-sm uppercase tracking-wider text-emerald-600">Kembalian</span>
                                        <span className="text-xl font-black">{formatRupiah(change)}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        <fieldset>
                            <legend className="mb-2 text-sm font-bold text-slate-700">Struk Pembayaran</legend>
                            <div className="grid grid-cols-2 gap-3">
                                {[false, true].map((print) => (
                                    <button
                                        key={String(print)}
                                        type="button"
                                        aria-pressed={shouldPrintReceipt === print}
                                        disabled={processing}
                                        onClick={() => setShouldPrintReceipt(print)}
                                        className={`rounded-xl border-2 px-3 py-2 text-sm font-bold ${shouldPrintReceipt === print
                                            ? 'border-slate-900 bg-slate-900 text-white'
                                            : 'border-slate-100 bg-white text-slate-500 hover:border-slate-200'
                                            }`}
                                    >
                                        {print ? 'Cetak Struk' : 'Jangan Cetak'}
                                    </button>
                                ))}
                            </div>
                        </fieldset>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full py-4 rounded-xl font-black text-slate-900 mt-2 transition-transform active:scale-[0.98] disabled:opacity-50 shadow-md hover:shadow-lg"
                            style={{ backgroundColor: ACCENT }}
                        >
                            {processing ? 'Memproses...' : 'Selesaikan Pembayaran'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}

// Details Modal - Premium Redesign
function DetailsModal({ isOpen, onClose, order }) {
    if (!isOpen || !order) return null;

    const discountAmount = parseFloat(order.discount_amount) || 0;
    const finalPrice = Math.max(0, order.total_price - discountAmount);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md">
            <div className="w-full max-w-lg rounded-[2rem] bg-white shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                <div className="p-8 pb-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="px-3 py-1 bg-slate-200 text-slate-700 rounded-lg text-xs font-bold uppercase tracking-widest">{order.order_type}</span>
                            <StatusBadge status={order.status} />
                        </div>
                        <h2 className="text-3xl font-black text-slate-900 tracking-tight">{order.order_number}</h2>
                        <div className="flex items-center gap-4 mt-2 text-sm font-medium text-slate-500">
                            <span>{formatDate(order.status === 'Completed' ? order.updated_at : order.created_at)}</span>
                            <span className="w-1 h-1 rounded-full bg-slate-300" />
                            <span>{formatTime(order.status === 'Completed' ? order.updated_at : order.created_at)}</span>
                            {order.table_number && (
                                <>
                                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                                    <span className="text-slate-700 font-bold">Meja {order.table_number}</span>
                                </>
                            )}
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-8 overflow-y-auto flex-1">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Daftar Item</h3>
                    <ul className="flex flex-col gap-4">
                        {order.items.map((item, idx) => {
                            const isGram = item.product?.calculation_method === 'Berdasarkan Berat (Gram)';
                            return (
                                <li key={idx} className="flex justify-between items-center group">
                                    <div className="flex items-center gap-4">
                                        <div className="min-w-[3rem] px-2 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 font-bold text-sm shrink-0">
                                            {parseFloat(item.quantity).toLocaleString('id-ID', { maximumFractionDigits: 1 })}<span className="text-[10px] ml-1">{isGram ? 'ons' : 'porsi'}</span>
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800 text-base leading-tight group-hover:text-[#E8612E] transition-colors">{item.product?.name || 'Item'}</p>
                                            <p className="text-xs text-slate-400 font-medium mt-0.5">{formatRupiah(item.price)} / {isGram ? 'ons' : 'pcs'}</p>
                                        </div>
                                    </div>
                                    <div className="font-extrabold text-slate-900 text-base">
                                        {formatRupiah(item.price * item.quantity)}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <div className="p-8 pt-6 bg-slate-50 border-t border-slate-100 shrink-0">
                    {discountAmount > 0 && (
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-bold text-red-400 uppercase tracking-widest">Diskon</span>
                            <span className="text-lg font-bold text-red-500">- {formatRupiah(discountAmount)}</span>
                        </div>
                    )}
                    <div className="flex justify-between items-center mb-6">
                        <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Total Bayar</span>
                        <span className="text-3xl font-black text-[#18534F]">{formatRupiah(finalPrice)}</span>
                    </div>
                    {order.status === 'Completed' && (
                        <div className="mb-6 pt-4 border-t border-slate-200">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Detail Pembayaran</h4>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-slate-600">Metode Pembayaran</span>
                                <span className="text-sm font-bold text-slate-800">{order.payment_type === 'Non Cash' ? 'Transfer' : order.payment_type}</span>
                            </div>
                            {order.payment_type === 'Cash' && (
                                <>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm font-medium text-slate-600">Uang Diterima</span>
                                        <span className="text-sm font-bold text-slate-800">{formatRupiah(order.amount_paid)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium text-slate-600">Kembalian</span>
                                        <span className="text-sm font-bold text-slate-800">{formatRupiah(order.amount_paid - finalPrice)}</span>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                    <button onClick={onClose} className="w-full py-4 rounded-xl font-bold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-md">
                        Tutup Detail
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function PaymentPage({ orders, products, currentDate }) {
    const { auth } = usePage().props;
    const [viewMode, setViewMode] = useState('payment'); // 'payment' | 'kasir'
    const [editingOrder, setEditingOrder] = useState(null);

    const [tab, setTab] = useState('On Process');
    const [query, setQuery] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    const [showPrinterSettings, setShowPrinterSettings] = useState(false);
    const [availablePrinters, setAvailablePrinters] = useState([]);
    const [selectedPrinter, setSelectedPrinter] = useState('');

    const configureQZ = () => {
        qz.security.setSignatureAlgorithm("SHA512");
        qz.security.setCertificatePromise((resolve, reject) => {
            fetch('/qz/certificate', { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
                .then(response => {
                    if (!response.ok) throw new Error('Certificate endpoint returned ' + response.status);
                    return response.text();
                })
                .then(resolve)
                .catch(reject);
        });
        qz.security.setSignaturePromise((toSign) => {
            return (resolve, reject) => {
                fetch('/qz/sign?request=' + encodeURIComponent(toSign), { cache: 'no-store', headers: { 'Cache-Control': 'no-cache' } })
                    .then(response => {
                        if (!response.ok) throw new Error('Signature endpoint returned ' + response.status);
                        return response.text();
                    })
                    .then(resolve)
                    .catch(reject);
            };
        });
    };

    const printReceipt = async (orderData, paymentData) => {
        try {
            const savedPrinter = localStorage.getItem('pos_printer');
            if (!savedPrinter) return; // Silent if no printer configured

            configureQZ();
            if (!qz.websocket.isActive()) {
                await qz.websocket.connect();
            }

            const config = qz.configs.create(savedPrinter);

            // ESC/POS Commands
            const ESC = '\x1B';
            const GS = '\x1D';
            const INIT = ESC + '@';
            const ALIGN_CENTER = ESC + 'a' + '\x01';
            const ALIGN_LEFT = ESC + 'a' + '\x00';
            const BOLD_ON = ESC + 'E' + '\x01';
            const BOLD_OFF = ESC + 'E' + '\x00';
            const CUT = GS + 'V' + '\x41' + '\x00';
            const LF = '\x0A';
            const LINE = '-'.repeat(40) + LF;

            let receipt = INIT;
            receipt += ALIGN_CENTER + BOLD_ON + 'Wakyo MTQ' + BOLD_OFF + LF;
            receipt += 'Jl Jendral Sudirman No 8D' + LF;
            receipt += '0823-8515-7676' + LF;
            receipt += LINE;

            receipt += ALIGN_LEFT;
            const now = new Date();
            const d = now.getDate().toString().padStart(2, '0');
            const m = (now.getMonth() + 1).toString().padStart(2, '0');
            const y = now.getFullYear();
            const h = now.getHours().toString().padStart(2, '0');
            const min = now.getMinutes().toString().padStart(2, '0');
            const s = now.getSeconds().toString().padStart(2, '0');
            const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
            const dayName = days[now.getDay()];
            const dateStr = `${dayName}, ${d}/${m}/${y} ${h}:${min}:${s}`;
            const cashierName = auth?.user?.name || 'Kasir';
            receipt += `Tanggal : ${dateStr}${LF}`;
            receipt += `Kasir   : ${cashierName}${LF}`;
            receipt += `No.     : ${orderData.order_number}${LF}`;
            receipt += LINE;

            let total = 0;
            orderData.items.forEach(item => {
                let itemName = item.product?.name || 'Item';
                if (itemName.length > 40) itemName = itemName.substring(0, 40);
                receipt += `${itemName}${LF}`;

                const isGram = item.product?.calculation_method === 'Berdasarkan Berat (Gram)';
                const formattedQty = parseFloat(item.quantity).toLocaleString('id-ID', { maximumFractionDigits: 1 });
                const qtyStr = isGram ? `${formattedQty} ons` : `${formattedQty} porsi`;
                const price = parseFloat(item.price); // Pastikan dikonversi menjadi angka agar format Rupiah sukses
                const subtotal = price * item.quantity;
                total += subtotal;

                const line2 = `  ${qtyStr} x ${Math.round(price).toLocaleString('id-ID')} `;
                const subtotalStr = Math.round(subtotal).toLocaleString('id-ID');
                const spaces = 40 - line2.length - subtotalStr.length;
                receipt += line2 + ' '.repeat(Math.max(0, spaces)) + subtotalStr + LF;
            });

            receipt += LINE;

            let finalPrice = total;
            const dv = parseFloat(paymentData.discount_value) || 0;
            const discountAmount = paymentData.discount_type === 'percentage'
                ? (total * dv) / 100
                : dv;

            receipt += `Subtotal: `.padEnd(25) + Math.round(total).toLocaleString('id-ID').padStart(15) + LF;
            receipt += `Diskon  : `.padEnd(25) + Math.round(discountAmount).toLocaleString('id-ID').padStart(15) + LF;
            finalPrice = Math.max(0, total - discountAmount);

            receipt += BOLD_ON + `TOTAL   : `.padEnd(20) + Math.round(finalPrice).toLocaleString('id-ID').padStart(20) + BOLD_OFF + LF;

            if (paymentData.payment_type === 'Cash') {
                const amountPaid = parseFloat(paymentData.amount_paid) || 0;
                receipt += `Tunai   : `.padEnd(25) + Math.round(amountPaid).toLocaleString('id-ID').padStart(15) + LF;
                // Kembalian dihapus sesuai permintaan

            } else {
                receipt += `Pembayaran : ${paymentData.payment_type}${LF}`;
            }

            receipt += LINE;
            receipt += ALIGN_CENTER + 'Terima Kasih' + LF;
            receipt += 'Silakan Datang Kembali' + LF + LF + LF + LF + LF + LF;
            receipt += CUT;

            const printData = [
                { type: 'raw', format: 'plain', data: receipt }
            ];

            await qz.print(config, printData);
        } catch (err) {
            console.error('Failed to print receipt:', err);
        }
    };

    const printSettlement = () => {
        const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
        const todayName = days[new Date().getDay()];

        toast.custom((t) => (
            <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-lg w-full bg-white shadow-2xl rounded-2xl pointer-events-auto flex flex-col ring-1 ring-black/10 overflow-hidden`}>
                <div className="p-6 flex items-start gap-5">
                    <div className="flex-shrink-0">
                        <img
                            src="/storage/wakyo.jpg"
                            alt="Wakyo"
                            className="h-16 w-16 rounded-full object-cover shadow-sm border border-slate-200"
                            onError={(e) => { e.target.onerror = null; e.target.src = '/storage/wakyo.jpg'; }}
                        />
                    </div>
                    <div className="flex-1 pt-1">
                        <p className="text-xl font-extrabold text-slate-900">
                            Cetak Settlement
                        </p>
                        <p className="mt-2 text-base text-slate-600 font-medium leading-relaxed">
                            Apakah Anda yakin ingin mencetak laporan settlement hari ini ({todayName})?
                        </p>
                    </div>
                </div>
                <div className="flex border-t border-slate-100 bg-slate-50/80">
                    <button
                        onClick={() => toast.dismiss(t.id)}
                        className="w-1/2 p-5 flex items-center justify-center text-base font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                    >
                        Batal
                    </button>
                    <button
                        onClick={() => {
                            toast.dismiss(t.id);
                            executePrintSettlement();
                        }}
                        className="w-1/2 border-l border-slate-200 p-5 flex items-center justify-center text-base font-extrabold text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                    >
                        Ya, Cetak
                    </button>
                </div>
            </div>
        ), { duration: Infinity, position: 'top-center' });
    };

    const executePrintSettlement = async () => {
        try {
            configureQZ();

            if (!qz.websocket.isActive()) {
                await qz.websocket.connect();
            }

            const savedPrinter = localStorage.getItem('pos_printer');
            if (!savedPrinter) {
                toast.error("Pilih printer kasir terlebih dahulu di menu Setting Printer!");
                return;
            }

            const config = qz.configs.create(savedPrinter);

            const ESC = '\x1B';
            const GS = '\x1D';
            const INIT = ESC + '@';
            const ALIGN_CENTER = ESC + 'a' + '\x01';
            const ALIGN_LEFT = ESC + 'a' + '\x00';
            const BOLD_ON = ESC + 'E' + '\x01';
            const BOLD_OFF = ESC + 'E' + '\x00';
            const CUT = GS + 'V' + '\x41' + '\x00';
            const LF = '\x0A';
            const LINE = '-'.repeat(40) + LF;

            let totalCash = 0;
            let totalNonCash = 0;
            let totalDiscount = 0;

            orders.filter(o => o.status === 'Completed').forEach(o => {
                const discAmt = parseFloat(o.discount_amount) || 0;
                const finalPrice = Math.max(0, o.total_price - discAmt);
                totalDiscount += discAmt;
                if (o.payment_type === 'Cash') {
                    totalCash += finalPrice;
                } else if (o.payment_type === 'Non Cash') {
                    totalNonCash += finalPrice;
                }
            });
            const grandTotal = totalCash + totalNonCash;

            let receipt = INIT;
            receipt += ALIGN_CENTER + BOLD_ON + 'Wakyo MTQ' + BOLD_OFF + LF;
            receipt += BOLD_ON + 'Laporan Settlement' + BOLD_OFF + LF;
            receipt += LINE;

            receipt += ALIGN_LEFT;
            const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
            const selectedDate = new Date(currentDate);
            const d = selectedDate.getDate().toString().padStart(2, '0');
            const m = (selectedDate.getMonth() + 1).toString().padStart(2, '0');
            const y = selectedDate.getFullYear();
            const selDayName = days[selectedDate.getDay()];

            const now = new Date();
            const pd = now.getDate().toString().padStart(2, '0');
            const pm = (now.getMonth() + 1).toString().padStart(2, '0');
            const py = now.getFullYear();
            const ph = now.getHours().toString().padStart(2, '0');
            const pmin = now.getMinutes().toString().padStart(2, '0');
            const ps = now.getSeconds().toString().padStart(2, '0');
            const printDayName = days[now.getDay()];

            const cashierName = auth?.user?.name || 'Kasir';
            const completedOrdersCount = orders.filter(o => o.status === 'Completed').length;

            receipt += `Hari Pilihan: ${selDayName}, ${d}/${m}/${y}${LF}`;
            receipt += `Printed     : ${printDayName}, ${pd}/${pm}/${py} ${ph}:${pmin}:${ps}${LF}`;
            receipt += `Kasir       : ${cashierName}${LF}`;
            receipt += LINE;

            receipt += `Total Penjualan: `.padEnd(20) + completedOrdersCount.toString().padStart(20) + LF;
            receipt += `Total Cash     : `.padEnd(20) + Math.round(totalCash).toLocaleString('id-ID').padStart(20) + LF;
            receipt += `Total Transfer : `.padEnd(20) + Math.round(totalNonCash).toLocaleString('id-ID').padStart(20) + LF;
            receipt += `Total Diskon   : `.padEnd(20) + Math.round(totalDiscount).toLocaleString('id-ID').padStart(20) + LF;
            receipt += LINE;
            receipt += BOLD_ON + `Grand Total   : `.padEnd(20) + Math.round(grandTotal).toLocaleString('id-ID').padStart(20) + BOLD_OFF + LF;

            receipt += LINE;
            receipt += LF + LF + LF + LF + LF + LF;
            receipt += CUT;

            const printData = [{ type: 'raw', format: 'plain', data: receipt }];
            await qz.print(config, printData);
            toast.success("Settlement berhasil dicetak.");
        } catch (err) {
            console.error('Failed to print settlement:', err);
            toast.error("Gagal mencetak settlement: " + err.message);
        }
    };

    const openDrawer = async () => {
        try {
            configureQZ();

            if (!qz.websocket.isActive()) {
                await qz.websocket.connect();
            }

            // Cek apakah user sudah pernah memilih printer kasir
            const savedPrinter = localStorage.getItem('pos_printer');
            if (savedPrinter) {
                const config = qz.configs.create(savedPrinter);
                const data = [
                    { type: 'raw', format: 'hex', data: '1B700019FA' } // Hex dari python: \x1b\x70\x00\x19\xfa
                ];
                await qz.print(config, data);
            } else {
                // Jika belum, munculkan modal pengaturan
                const printers = await qz.printers.find();
                setAvailablePrinters(printers);
                const defaultPtr = await qz.printers.getDefault();
                setSelectedPrinter(defaultPtr);
                setShowPrinterSettings(true);
            }
        } catch (err) {
            console.error('QZ Tray error:', err);
            toast.error('Gagal membuka laci: ' + err.message + '\n\nPastikan aplikasi QZ Tray sudah berjalan.', { duration: 5000 });
        }
    };

    const testDrawer = async (pinCommand) => {
        try {
            const config = qz.configs.create(selectedPrinter);
            const data = [
                { type: 'raw', format: 'hex', data: pinCommand }
            ];
            await qz.print(config, data);
            // Simpan ke localstorage jika berhasil dites
            localStorage.setItem('pos_printer', selectedPrinter);
            toast.success('Berhasil! Printer "' + selectedPrinter + '" sekarang disimpan sebagai printer laci kasir.', { duration: 5000 });
        } catch (err) {
            toast.error('Gagal mengirim: ' + err.message);
        }
    };

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'F10') {
                e.preventDefault(); // Mencegah fungsi bawaan browser F10
                openDrawer();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps


    const handleDateChange = (e) => {
        router.get(route('dashboard'), { date: e.target.value }, { preserveState: true, replace: true });
    };
    const handleDateNav = (days) => {
        const d = new Date(currentDate);
        d.setDate(d.getDate() + days);
        router.get(route('dashboard'), { date: d.toISOString().split('T')[0] }, { preserveState: true, replace: true });
    };
    const updateStatus = (orderId, status) => {
        router.patch(route('orders.status.update', orderId), { status }, { preserveScroll: true });
    };

    const revertToOnProcess = (orderId) => {
        toast.custom((t) => (
            <div className={`${t.visible ? 'animate-in fade-in slide-in-from-top-4' : 'animate-out fade-out slide-out-to-top-4'} duration-300 max-w-sm w-full bg-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.15)] rounded-[1.5rem] pointer-events-auto flex flex-col p-6 ring-1 ring-slate-100 relative overflow-hidden`}>
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-amber-100 rounded-full blur-3xl opacity-50 pointer-events-none"></div>

                <div className="relative z-10 flex flex-col gap-5">
                    <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 flex items-center justify-center shadow-inner shrink-0">
                            <Undo2 className="h-6 w-6 text-amber-600" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-slate-900 tracking-tight leading-none mb-1.5">Batalkan Selesai?</h3>
                            <p className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Revert Status</p>
                        </div>
                    </div>

                    <p className="text-sm text-slate-600 font-medium leading-relaxed bg-slate-50/80 p-4 rounded-xl border border-slate-100/80">
                        Pesanan ini akan ditarik kembali ke tab <b className="text-slate-800">On Process</b>. Anda bisa mengedit item atau melakukan pembayaran ulang.
                    </p>

                    <div className="flex items-center gap-3 mt-1">
                        <button
                            onClick={() => toast.dismiss(t.id)}
                            className="flex-1 py-3 rounded-xl text-sm font-bold bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-all active:scale-95"
                        >
                            Batal
                        </button>
                        <button
                            onClick={() => {
                                toast.dismiss(t.id);
                                updateStatus(orderId, 'In Progress');
                            }}
                            className="flex-1 py-3 rounded-xl text-sm font-black bg-amber-500 text-white shadow-lg shadow-amber-500/30 hover:bg-amber-600 hover:shadow-xl hover:shadow-amber-500/40 transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            <Undo2 className="h-4 w-4" /> Ya, Tarik
                        </button>
                    </div>
                </div>
            </div>
        ), { duration: Infinity, position: 'top-center' });
    };

    const handleReprint = (order) => {
        const finalPrice = Math.max(0, order.total_price - (order.discount_amount || 0));
        const paymentData = {
            payment_type: order.payment_type,
            amount_paid: order.payment_type === 'Cash' ? finalPrice : order.amount_paid,
            discount_type: order.discount_type || 'nominal',
            discount_value: order.discount_amount || 0,
        };
        printReceipt(order, paymentData);
    };

    const deleteOrder = (orderId) => {
        if (confirm('Apakah Anda yakin ingin menghapus pesanan ini?')) {
            router.delete(route('orders.destroy', orderId), { preserveScroll: true });
        }
    };

    const filteredOrders = orders.filter(order => {
        if (tab === 'On Process' && order.status === 'Completed') return false;
        if (tab === 'Completed' && order.status !== 'Completed') return false;
        if (query) {
            const q = query.toLowerCase();
            return order.order_number.toLowerCase().includes(q) || (order.table_number && order.table_number.toLowerCase().includes(q));
        }
        return true;
    });

    const openKasir = (order = null) => {
        setEditingOrder(order);
        setViewMode('kasir');
    };

    const closeKasir = () => {
        setEditingOrder(null);
        setViewMode('payment');
    };

    if (viewMode === 'kasir') {
        return (
            <MainDashboard title={editingOrder ? "Edit Pesanan" : "Kasir"}>
                <KasirView products={products} onClose={closeKasir} editingOrder={editingOrder} />
            </MainDashboard>
        );
    }

    // Default Payment View
    return (
        <MainDashboard title="Daftar Tagihan">
            <div className="flex h-full w-full flex-col bg-[#F8F9FA]">

                {/* Header & Controls */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between px-6 md:px-12 lg:px-20 py-5 gap-4 sticky top-0 z-10 bg-[#F8F9FA]/90 backdrop-blur-xl border-b border-slate-100">
                    <div className="flex items-center gap-4">
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight hidden lg:block">Transaksi</h1>
                        {/* Tabs */}
                        <div className="flex bg-white rounded-xl p-1 shadow-sm border border-slate-200">
                            {['All', 'On Process', 'Completed'].map(t => (
                                <button
                                    key={t}
                                    onClick={() => setTab(t)}
                                    className={`px-5 py-2.5 text-sm font-bold rounded-lg transition-colors ${tab === t ? 'bg-[#18534F] text-white shadow' : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 overflow-x-auto pb-2 lg:pb-0 hide-scrollbar">
                        <div className="flex items-center bg-white rounded-xl shadow-sm border border-slate-200 p-1 shrink-0">
                            <button onClick={() => handleDateNav(-1)} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-lg"><ChevronLeft className="h-5 w-5" /></button>
                            <div className="relative">
                                <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                                <input
                                    type="date"
                                    value={currentDate}
                                    onChange={handleDateChange}
                                    className="pl-9 pr-3 py-2 text-sm font-bold text-slate-700 border-none bg-transparent focus:ring-0 cursor-pointer"
                                />
                            </div>
                            <button onClick={() => handleDateNav(1)} className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-50 rounded-lg"><ChevronRight className="h-5 w-5" /></button>
                        </div>
                        <button
                            onClick={printSettlement}
                            className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-xl shadow-sm hover:bg-slate-900 transition-colors shrink-0 text-sm font-bold"
                        >
                            <Printer className="h-4 w-4" />
                            Settlement
                        </button>
                        <div className="relative w-48 shrink-0">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Cari..."
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 shadow-sm py-2.5 pl-9 pr-3 text-sm font-medium text-slate-700 focus:border-slate-400 focus:ring-0 bg-white"
                            />
                        </div>
                        <button
                            onClick={() => openKasir()}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-slate-900 shadow-sm hover:shadow-md transition-all shrink-0 whitespace-nowrap"
                            style={{ backgroundColor: ACCENT }}
                        >
                            <Plus className="h-5 w-5" /> Buat Orderan Baru
                        </button>
                    </div>
                </div>

                {/* Orders Grid */}
                <div className="flex-1 overflow-y-auto p-6 md:px-12 lg:px-20">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredOrders.map(order => {
                            const discAmt = parseFloat(order.discount_amount) || 0;
                            const finalOrderPrice = Math.max(0, order.total_price - discAmt);
                            return (
                                <div key={order.id} className="bg-white rounded-[1.5rem] p-5 shadow-sm hover:shadow-md border border-slate-100 flex flex-col relative overflow-hidden transition-all group">
                                    {/* Edit & Delete Button Top Right */}
                                    <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all z-10">
                                        {(order.status !== 'Completed' || (auth?.user?.role && auth.user.role.toLowerCase() === 'admin')) && (
                                            <button
                                                onClick={() => deleteOrder(order.id)}
                                                className="h-8 w-8 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center hover:bg-red-100 hover:text-red-600 transition-colors"
                                                title="Hapus Pesanan"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                        {order.status !== 'Completed' && (
                                            <button
                                                onClick={() => openKasir(order)}
                                                className="h-8 w-8 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center hover:bg-slate-100 hover:text-[#18534F] transition-colors"
                                                title="Edit Pesanan"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>

                                    {/* Header */}
                                    <div className="flex items-start gap-4 mb-5 pr-8">
                                        <div className={`h-14 w-14 shrink-0 rounded-2xl flex items-center justify-center text-xl font-black text-white shadow-inner ${order.table_number === 'TA' || !order.table_number ? 'bg-amber-400' : 'bg-[#18534F]'
                                            }`}>
                                            {order.table_number || 'TA'}
                                        </div>
                                        <div>
                                            <h3 className="font-extrabold text-slate-900 text-lg leading-tight tracking-tight">{order.order_number}</h3>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">{order.order_type}</p>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center mb-5">
                                        <div className="flex items-center gap-2">
                                            <StatusBadge status={order.status} />
                                            {order.status === 'Completed' && order.payment_type && (
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest border ${order.payment_type === 'Cash' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                                                    {order.payment_type}
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase">{formatDate(order.status === 'Completed' ? order.updated_at : order.created_at)}</p>
                                            <p className="text-xs font-semibold text-slate-700">{formatTime(order.status === 'Completed' ? order.updated_at : order.created_at)}</p>
                                        </div>
                                    </div>

                                    {/* Items List Preview */}
                                    <div className="flex-1 mb-5">
                                        <div className="flex justify-between text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-3 border-b border-slate-100 pb-2">
                                            <span>Items</span>
                                            <div className="flex gap-4 w-20 justify-end">
                                                <span>Qty</span>
                                            </div>
                                        </div>
                                        <ul className="flex flex-col gap-2.5">
                                            {order.items.slice(0, 3).map((item, idx) => (
                                                <li key={idx} className="flex justify-between items-start text-sm">
                                                    <span className="font-semibold text-slate-700 flex-1 line-clamp-1 pr-2">{item.product?.name || 'Item'}</span>
                                                    <div className="flex gap-2 w-auto justify-end font-bold text-slate-900 whitespace-nowrap">
                                                        <span>{parseFloat(item.quantity).toLocaleString('id-ID', { maximumFractionDigits: 1 })} {item.product?.calculation_method === 'Berdasarkan Berat (Gram)' ? 'ons' : 'porsi'}</span>
                                                    </div>
                                                </li>
                                            ))}
                                            {order.items.length > 3 && (
                                                <li className="text-center text-xs font-bold text-slate-400 italic mt-2 bg-slate-50 py-1 rounded-lg">
                                                    +{order.items.length - 3} item lainnya
                                                </li>
                                            )}
                                        </ul>
                                    </div>

                                    {/* Total & Actions */}
                                    <div className="pt-5 border-t border-dashed border-slate-200 mt-auto">
                                        <div className="flex justify-between items-end mb-4">
                                            <span className="font-bold text-slate-400 text-xs uppercase tracking-widest">Total Bayar</span>
                                            <span className="text-2xl font-black text-[#18534F] tracking-tight">{formatRupiah(finalOrderPrice)}</span>
                                        </div>
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                onClick={() => { setSelectedOrder(order); setIsDetailsOpen(true); }}
                                                className="py-3 rounded-xl text-sm font-bold bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors border border-slate-100"
                                            >
                                                See Details
                                            </button>

                                            {order.status !== 'Completed' ? (
                                                <button
                                                    onClick={() => { setSelectedOrder(order); setIsPaymentOpen(true); }}
                                                    className="py-3 rounded-xl text-sm font-black text-slate-900 shadow-md hover:shadow-lg transition-all active:scale-95"
                                                    style={{ backgroundColor: ACCENT }}
                                                >
                                                    Pay Bills
                                                </button>
                                            ) : (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleReprint(order)}
                                                        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition-colors"
                                                    >
                                                        <Printer className="h-4 w-4" /> Cetak
                                                    </button>
                                                    <button
                                                        onClick={() => revertToOnProcess(order.id)}
                                                        className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-sm font-bold bg-amber-50 text-amber-600 border border-amber-200 hover:bg-amber-100 transition-colors"
                                                        title="Kembalikan ke On Process"
                                                    >
                                                        <Undo2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}

                        {filteredOrders.length === 0 && (
                            <div className="col-span-full py-24 flex flex-col items-center justify-center text-center">
                                <div className="h-24 w-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-slate-100">
                                    <CheckCircle2 className="h-12 w-12 text-slate-300" />
                                </div>
                                <h3 className="text-2xl font-black text-slate-800">Belum ada transaksi</h3>
                                <p className="text-slate-500 mt-2 font-medium">Buat orderan baru untuk memulai atau ubah filter pencarian.</p>
                                <button
                                    onClick={() => openKasir()}
                                    className="mt-6 flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-slate-900 shadow hover:shadow-md transition-all"
                                    style={{ backgroundColor: ACCENT }}
                                >
                                    <Plus className="h-5 w-5" /> Buat Pesanan Sekarang
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <PaymentModal isOpen={isPaymentOpen} onClose={() => setIsPaymentOpen(false)} order={selectedOrder} onPaymentSuccess={printReceipt} />
                <DetailsModal isOpen={isDetailsOpen} onClose={() => setIsDetailsOpen(false)} order={selectedOrder} />

                {/* Printer Settings Modal for Drawer Testing */}
                {showPrinterSettings && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-md">
                        <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl overflow-hidden flex flex-col">
                            <div className="flex items-center justify-between p-6 bg-slate-50 border-b border-slate-100">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">Pengaturan Laci Kasir</h2>
                                </div>
                                <button onClick={() => setShowPrinterSettings(false)} className="p-2 text-slate-400 hover:text-slate-600 bg-white rounded-xl shadow-sm hover:shadow">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <div className="p-6">
                                <label className="block text-sm font-bold text-slate-700 mb-2">Pilih Printer Kasir Anda</label>
                                <select
                                    value={selectedPrinter}
                                    onChange={(e) => setSelectedPrinter(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 py-3 px-4 text-sm font-semibold mb-6 focus:ring-0 focus:border-[#18534F]"
                                >
                                    {availablePrinters.map(p => (
                                        <option key={p} value={p}>{p}</option>
                                    ))}
                                </select>

                                <p className="text-xs text-slate-500 mb-3 font-semibold">Coba kirim sinyal buka laci (Tergantung merk printer):</p>
                                <div className="grid grid-cols-1 gap-3">
                                    <button
                                        onClick={() => testDrawer('1B700019FA')}
                                        className="py-3 px-4 rounded-xl font-bold text-white bg-[#18534F] hover:bg-[#123e3b] transition-colors"
                                    >
                                        Test Laci (Tipe Epson 1)
                                    </button>
                                    <button
                                        onClick={() => testDrawer('1B700119FA')}
                                        className="py-3 px-4 rounded-xl font-bold text-white bg-slate-800 hover:bg-slate-900 transition-colors"
                                    >
                                        Test Laci (Tipe Epson 2)
                                    </button>
                                    <button
                                        onClick={() => testDrawer('1B768C')}
                                        className="py-3 px-4 rounded-xl font-bold text-white bg-slate-800 hover:bg-slate-900 transition-colors"
                                    >
                                        Test Laci (Tipe Star)
                                    </button>
                                    <button
                                        onClick={() => testDrawer('07')}
                                        className="py-3 px-4 rounded-xl font-bold text-white bg-slate-800 hover:bg-slate-900 transition-colors"
                                    >
                                        Test Laci (Bel standard)
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </MainDashboard>
    );
}
