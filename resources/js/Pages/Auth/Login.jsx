import InputError from '@/Components/InputError';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const BRAND = 'Wakyo';
const ACCENT = '#FECE3C';

export default function Login({ status }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        username: '',
        password: '',
        remember: true,
    });
    
    const [showPassword, setShowPassword] = useState(false);

    const submit = (e) => {
        e.preventDefault();

        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Login" />

            <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
                <div className="p-8 sm:p-10">
                    <div className="flex flex-col items-center justify-center gap-4 mb-8">
                        <span
                            className="flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-extrabold text-slate-900 shadow-sm"
                            style={{ backgroundColor: ACCENT }}
                        >
                            W
                        </span>
                        <div className="text-center">
                            <h1 className="text-2xl font-bold text-slate-900">
                                Masuk ke {BRAND}
                            </h1>
                            <p className="text-sm text-slate-500 mt-1">
                                Masukkan kredensial Anda untuk melanjutkan.
                            </p>
                        </div>
                    </div>

                    {status && (
                        <div className="mb-6 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-600 border border-green-200 text-center">
                            {status}
                        </div>
                    )}

                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="username">
                                Username
                            </label>
                            <input
                                id="username"
                                type="text"
                                name="username"
                                value={data.username}
                                className={`w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 text-sm transition-colors focus:border-[#FECE3C] focus:bg-white focus:ring-2 focus:ring-[#FECE3C]/20 ${errors.username ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                                autoComplete="username"
                                placeholder="Masukkan username Anda"
                                onChange={(e) => setData('username', e.target.value)}
                            />
                            <InputError message={errors.username} className="mt-2" />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5" htmlFor="password">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={data.password}
                                    className={`w-full rounded-xl border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm transition-colors focus:border-[#FECE3C] focus:bg-white focus:ring-2 focus:ring-[#FECE3C]/20 ${errors.password ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' : ''}`}
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    onChange={(e) => setData('password', e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-slate-600 transition-colors focus:outline-none"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" strokeWidth={1.75} />
                                    ) : (
                                        <Eye className="h-5 w-5" strokeWidth={1.75} />
                                    )}
                                </button>
                            </div>
                            <InputError message={errors.password} className="mt-2" />
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full flex justify-center items-center rounded-xl bg-[#FECE3C] hover:bg-[#e5b936] px-4 py-3.5 text-sm font-bold text-slate-900 transition-all focus:outline-none focus:ring-2 focus:ring-[#FECE3C]/50 disabled:opacity-70 disabled:cursor-not-allowed shadow-sm"
                            >
                                {processing ? 'Memproses...' : 'Masuk Sekarang'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </GuestLayout>
    );
}