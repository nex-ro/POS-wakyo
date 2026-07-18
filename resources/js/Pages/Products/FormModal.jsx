import { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { X, Image as ImageIcon, Plus } from 'lucide-react';

const ACCENT = '#FECE3C';

const formatRupiahInput = (value) => {
    if (!value && value !== 0) return '';
    const numberStr = value.toString().replace(/[^0-9]/g, '');
    if (!numberStr) return '';
    return 'Rp ' + numberStr.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const parseNumber = (value) => {
    return value.toString().replace(/[^0-9]/g, '');
};

export default function FormModal({ isOpen, onClose, product = null }) {
    const isEdit = !!product;

    const [tagInput, setTagInput] = useState('');

    const { data, setData, post, processing, errors, reset, clearErrors, transform } = useForm({
        _method: 'post',
        name: '',
        price: '',
        cost_price: '',
        stock: '0',
        description: '',
        image: null,
        category: 'Ayam',
        cooking_method: [],
        is_active: true,
        calculation_method: 'Per Porsi',
    });

    // Transform data before sending it to the server
    transform((data) => ({
        ...data,
        cooking_method: data.cooking_method.join(', ') // Convert array to comma-separated string
    }));

    useEffect(() => {
        if (isOpen) {
            setTagInput('');
            if (isEdit && product) {
                setData({
                    _method: 'put',
                    name: product.name || '',
                    price: product.price ? Math.floor(product.price).toString() : '',
                    cost_price: product.cost_price ? Math.floor(product.cost_price).toString() : '',
                    stock: product.stock || '0',
                    description: product.description || '',
                    image: null,
                    category: product.category || 'Ayam',
                    cooking_method: product.cooking_method 
                        ? product.cooking_method.split(',').map(s => s.trim()).filter(Boolean) 
                        : [],
                    is_active: product.is_active ?? true,
                    calculation_method: product.calculation_method || 'Per Porsi',
                });
            } else {
                setData({
                    _method: 'post',
                    name: '',
                    price: '',
                    cost_price: '',
                    stock: '0',
                    description: '',
                    image: null,
                    category: 'Ayam',
                    cooking_method: [],
                    is_active: true,
                    calculation_method: 'Per Porsi',
                });
            }
            clearErrors();
        }
    }, [isOpen, product]);

    const handleAddTag = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addTag();
        }
    };

    const addTag = () => {
        const newTag = tagInput.trim();
        if (newTag && !data.cooking_method.includes(newTag)) {
            setData('cooking_method', [...data.cooking_method, newTag]);
        }
        setTagInput('');
    };

    const removeTag = (tagToRemove) => {
        setData('cooking_method', data.cooking_method.filter(tag => tag !== tagToRemove));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        
        if (isEdit) {
            post(route('products.update', product.id), {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        } else {
            post(route('products.store'), {
                preserveScroll: true,
                onSuccess: () => onClose(),
            });
        }
    };

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[90vh] relative"
                onClick={e => e.stopPropagation()}
            >
                {/* Loading Overlay */}
                {processing && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/70 backdrop-blur-[2px]">
                        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500" style={{ borderTopColor: ACCENT }}></div>
                        <p className="mt-4 font-semibold text-slate-700 shadow-white drop-shadow-md">Menyimpan data...</p>
                    </div>
                )}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-800">
                        {isEdit ? 'Edit Menu' : 'Tambah Menu'}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 transition-colors rounded-lg hover:bg-slate-50 p-1"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
                    {/* Image Upload */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Gambar Menu</label>
                        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-200 border-dashed rounded-xl hover:border-slate-300 transition-colors">
                            <div className="space-y-1 text-center">
                                {data.image ? (
                                    <div className="text-sm text-emerald-600 font-medium">Gambar dipilih: {data.image.name}</div>
                                ) : (
                                    <ImageIcon className="mx-auto h-12 w-12 text-slate-300" />
                                )}
                                <div className="flex text-sm text-slate-600 justify-center">
                                    <label
                                        htmlFor="image-upload"
                                        className="relative cursor-pointer rounded-md bg-white font-medium focus-within:outline-none hover:text-amber-500"
                                        style={{ color: ACCENT }}
                                    >
                                        <span>Upload file</span>
                                        <input
                                            id="image-upload"
                                            name="image"
                                            type="file"
                                            className="sr-only"
                                            accept="image/*"
                                            onChange={e => setData('image', e.target.files[0])}
                                        />
                                    </label>
                                </div>
                                <p className="text-xs text-slate-500">PNG, JPG up to 2MB</p>
                            </div>
                        </div>
                        {errors.image && <div className="mt-1 text-sm text-red-500">{errors.image}</div>}
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {/* Nama Barang */}
                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Nama Menu <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={e => setData('name', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-2"
                                style={{ '--tw-ring-color': ACCENT }}
                                placeholder="Cth: Ayam Bakar Taliwang"
                                required
                            />
                            {errors.name && <div className="mt-1 text-sm text-red-500">{errors.name}</div>}
                        </div>

                        {/* Harga Jual */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Harga Jual (Rp) <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={formatRupiahInput(data.price)}
                                onChange={e => setData('price', parseNumber(e.target.value))}
                                className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-2"
                                style={{ '--tw-ring-color': ACCENT }}
                                placeholder="Rp 20.000"
                                required
                            />
                            {errors.price && <div className="mt-1 text-sm text-red-500">{errors.price}</div>}
                        </div>

                        {/* Harga Modal */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Harga Modal (Rp)</label>
                            <input
                                type="text"
                                value={formatRupiahInput(data.cost_price)}
                                onChange={e => setData('cost_price', parseNumber(e.target.value))}
                                className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-2"
                                style={{ '--tw-ring-color': ACCENT }}
                                placeholder="Rp 15.000 (Opsional)"
                            />
                            {errors.cost_price && <div className="mt-1 text-sm text-red-500">{errors.cost_price}</div>}
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Jenis Makanan <span className="text-red-500">*</span></label>
                            <select
                                value={data.category}
                                onChange={e => setData('category', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm text-slate-700 focus:border-slate-300 focus:outline-none focus:ring-2"
                                style={{ '--tw-ring-color': ACCENT }}
                                required
                            >
                                <option value="Ayam">Ayam</option>
                                <option value="Ikan">Ikan</option>
                                <option value="Seafood">Seafood</option>
                                <option value="Sayur">Sayur</option>
                                <option value="Minuman">Minuman</option>
                                <option value="Lainnya">Lainnya</option>
                            </select>
                            {errors.category && <div className="mt-1 text-sm text-red-500">{errors.category}</div>}
                        </div>

                        {/* Calculation Method */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Metode Perhitungan <span className="text-red-500">*</span></label>
                            <select
                                value={data.calculation_method}
                                onChange={e => setData('calculation_method', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm text-slate-700 focus:border-slate-300 focus:outline-none focus:ring-2"
                                style={{ '--tw-ring-color': ACCENT }}
                                required
                            >
                                <option value="Per Porsi">Per Porsi</option>
                                <option value="Berdasarkan Berat (Gram)">Berdasarkan Berat (Gram)</option>
                                <option value="Per Biji/Potong">Per Biji/Potong</option>
                            </select>
                            {errors.calculation_method && <div className="mt-1 text-sm text-red-500">{errors.calculation_method}</div>}
                        </div>

                        {/* Cooking Method (Tags Input) */}
                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Jenis Masakan</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={tagInput}
                                    onChange={e => setTagInput(e.target.value)}
                                    onKeyDown={handleAddTag}
                                    className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-2"
                                    style={{ '--tw-ring-color': ACCENT }}
                                    placeholder="Cth: Bakar (Tekan Enter untuk menambah)"
                                />
                                <button
                                    type="button"
                                    onClick={addTag}
                                    className="flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-white transition-transform hover:-translate-y-0.5"
                                >
                                    <Plus className="h-5 w-5" />
                                </button>
                            </div>
                            
                            {/* Render Tags */}
                            {data.cooking_method.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    {data.cooking_method.map((tag, idx) => (
                                        <span 
                                            key={idx} 
                                            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 pl-3 pr-1.5 py-1.5 text-sm font-medium text-amber-800 border border-amber-200"
                                        >
                                            {tag}
                                            <button
                                                type="button"
                                                onClick={() => removeTag(tag)}
                                                className="text-amber-500 hover:text-amber-700 bg-amber-100 rounded p-0.5 transition-colors"
                                            >
                                                <X className="h-3.5 w-3.5" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                            {errors.cooking_method && <div className="mt-1 text-sm text-red-500">{errors.cooking_method}</div>}
                        </div>

                        {/* Description */}
                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi</label>
                            <textarea
                                value={data.description}
                                onChange={e => setData('description', e.target.value)}
                                rows={3}
                                className="w-full rounded-xl border border-slate-200 py-2.5 px-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-slate-300 focus:outline-none focus:ring-2 resize-none"
                                style={{ '--tw-ring-color': ACCENT }}
                                placeholder="Deskripsi menu..."
                            />
                            {errors.description && <div className="mt-1 text-sm text-red-500">{errors.description}</div>}
                        </div>
                        
                        {/* Stock (Read Only Here) */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Stok (Diubah melalui fitur opname)</label>
                            <input
                                type="number"
                                value={data.stock}
                                disabled
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-sm text-slate-500 cursor-not-allowed"
                            />
                        </div>

                        {/* Status (is_active) */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Status Menu</label>
                            <div className="flex items-center gap-3 mt-3">
                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={data.is_active}
                                    onClick={() => setData('is_active', !data.is_active)}
                                    className={`${
                                        data.is_active ? 'bg-emerald-500' : 'bg-slate-200'
                                    } relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2`}
                                >
                                    <span
                                        aria-hidden="true"
                                        className={`${
                                            data.is_active ? 'translate-x-5' : 'translate-x-0'
                                        } pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out`}
                                    />
                                </button>
                                <span className={`text-sm font-medium ${data.is_active ? 'text-emerald-700' : 'text-slate-500'}`}>
                                    {data.is_active ? 'Tersedia' : 'Tidak Tersedia'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-4 py-2 text-sm font-semibold text-slate-900 rounded-xl transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
                            style={{ backgroundColor: ACCENT }}
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Menu'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
