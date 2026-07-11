import MainDashboard from '@/Layouts/MainDashboard';
import { useState } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import { Trash2, Edit, Plus, X, Check } from 'lucide-react';

const PERMISSION_OPTIONS = [
    { key: 'inventory', label: 'Barang' },
    { key: 'staff', label: 'Kelola Staff' },
    { key: 'stock-opname', label: 'Stock Opname' },
    { key: 'analytics', label: 'Analitik' },
];

export default function EmployeesPage({ users }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const { data, setData, post, put, delete: destroy, reset, errors, processing } = useForm({
        name: '',
        username: '',
        email: '',
        password: '',
        role: 'staff',
        permissions: [],
    });

    const openCreateModal = () => {
        setEditingUser(null);
        reset();
        setIsModalOpen(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setData({
            name: user.name,
            username: user.username,
            email: user.email,
            password: '',
            role: user.role,
            permissions: user.permissions || [],
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editingUser) {
            put(route('employees.update', editingUser.id), {
                onSuccess: () => closeModal(),
            });
        } else {
            post(route('employees.store'), {
                onSuccess: () => closeModal(),
            });
        }
    };

    const handleDelete = (user) => {
        if (confirm(`Apakah Anda yakin ingin menghapus user ${user.name}?`)) {
            destroy(route('employees.destroy', user.id));
        }
    };

    const togglePermission = (key) => {
        const perms = data.permissions || [];
        if (perms.includes(key)) {
            setData('permissions', perms.filter(p => p !== key));
        } else {
            setData('permissions', [...perms, key]);
        }
    };

    return (
        <MainDashboard title="Kelola User">
            <div className="p-6 sm:p-8">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-slate-800">Daftar Pengguna</h1>
                    <button
                        onClick={openCreateModal}
                        className="flex items-center gap-2 bg-[#FECE3C] hover:bg-[#e5b936] text-slate-900 px-4 py-2 rounded-xl font-semibold transition-colors shadow-sm"
                    >
                        <Plus className="w-5 h-5" />
                        Tambah User
                    </button>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="bg-slate-50 text-slate-700 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Nama & Email</th>
                                    <th className="px-6 py-4 font-semibold">Username</th>
                                    <th className="px-6 py-4 font-semibold">Role</th>
                                    <th className="px-6 py-4 font-semibold">Izin (Staff)</th>
                                    <th className="px-6 py-4 font-semibold text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {users.map(user => (
                                    <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900">
                                            {user.name}
                                            <div className="text-xs text-slate-500 font-normal mt-0.5">{user.email}</div>
                                        </td>
                                        <td className="px-6 py-4">{user.username}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${user.role === 'admin' ? 'bg-purple-100 text-purple-700 border border-purple-200' : 'bg-blue-100 text-blue-700 border border-blue-200'}`}>
                                                {user.role.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {user.role === 'admin' ? (
                                                <span className="text-slate-400 italic text-xs">Akses Penuh</span>
                                            ) : (
                                                <div className="flex flex-wrap gap-1.5">
                                                    <span className="px-2 py-0.5 rounded border bg-emerald-50 text-emerald-600 border-emerald-200 text-[10px] font-semibold">Payment</span>
                                                    {(user.permissions || []).map(p => {
                                                        const label = PERMISSION_OPTIONS.find(opt => opt.key === p)?.label || p;
                                                        return <span key={p} className="px-2 py-0.5 rounded border bg-white border-slate-300 text-slate-600 text-[10px] font-semibold">{label}</span>
                                                    })}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => openEditModal(user)} className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors rounded-lg hover:bg-blue-50" title="Edit Pengguna">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDelete(user)} className="p-1.5 text-slate-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50" title="Hapus Pengguna">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {users.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-slate-500">Belum ada data pengguna.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Tambah/Edit User */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="flex justify-between items-center p-5 border-b border-slate-100 shrink-0">
                            <h2 className="text-lg font-bold text-slate-800">
                                {editingUser ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
                            </h2>
                            <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 p-1.5 rounded-lg transition-colors">
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="p-5 overflow-y-auto">
                            <form id="userForm" onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nama Lengkap</label>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={e => setData('name', e.target.value)}
                                            className="w-full rounded-xl border-slate-200 focus:border-[#FECE3C] focus:ring-[#FECE3C] transition-colors text-sm"
                                            required
                                        />
                                        {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">Username</label>
                                        <input
                                            type="text"
                                            value={data.username}
                                            onChange={e => setData('username', e.target.value)}
                                            className="w-full rounded-xl border-slate-200 focus:border-[#FECE3C] focus:ring-[#FECE3C] transition-colors text-sm"
                                            required
                                        />
                                        {errors.username && <div className="text-red-500 text-xs mt-1">{errors.username}</div>}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={e => setData('email', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 focus:border-[#FECE3C] focus:ring-[#FECE3C] transition-colors text-sm"
                                        required
                                    />
                                    {errors.email && <div className="text-red-500 text-xs mt-1">{errors.email}</div>}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                                        Password {editingUser && <span className="text-slate-400 font-normal">(Kosongkan jika tidak diubah)</span>}
                                    </label>
                                    <input
                                        type="password"
                                        value={data.password}
                                        onChange={e => setData('password', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 focus:border-[#FECE3C] focus:ring-[#FECE3C] transition-colors text-sm"
                                        required={!editingUser}
                                    />
                                    {errors.password && <div className="text-red-500 text-xs mt-1">{errors.password}</div>}
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1.5">Role</label>
                                    <select
                                        value={data.role}
                                        onChange={e => setData('role', e.target.value)}
                                        className="w-full rounded-xl border-slate-200 focus:border-[#FECE3C] focus:ring-[#FECE3C] transition-colors text-sm"
                                    >
                                        <option value="staff">Staff</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                    {errors.role && <div className="text-red-500 text-xs mt-1">{errors.role}</div>}
                                </div>

                                {data.role === 'staff' && (
                                    <div className="pt-4 mt-2 border-t border-slate-100">
                                        <label className="block text-sm font-semibold text-slate-700 mb-3">Izin Halaman (Selain Payment)</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {PERMISSION_OPTIONS.map(opt => (
                                                <div 
                                                    key={opt.key}
                                                    onClick={() => togglePermission(opt.key)}
                                                    className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-colors ${data.permissions.includes(opt.key) ? 'bg-[#FECE3C]/10 border-[#FECE3C] text-slate-900' : 'bg-white border-slate-200 hover:border-slate-300'}`}
                                                >
                                                    <div className={`w-5 h-5 shrink-0 rounded flex items-center justify-center border transition-colors ${data.permissions.includes(opt.key) ? 'bg-[#FECE3C] border-[#FECE3C] text-slate-900' : 'bg-slate-50 border-slate-300'}`}>
                                                        {data.permissions.includes(opt.key) && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                                                    </div>
                                                    <span className="text-sm font-medium text-slate-700 select-none">{opt.label}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </form>
                        </div>

                        <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
                            <button
                                type="button"
                                onClick={closeModal}
                                className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-200 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                form="userForm"
                                disabled={processing}
                                className="px-5 py-2.5 rounded-xl text-sm font-medium bg-[#FECE3C] hover:bg-[#e5b936] text-slate-900 transition-colors shadow-sm disabled:opacity-50"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </MainDashboard>
    );
}
