"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { IoClose } from "react-icons/io5";

interface LoginModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                // Store user info if needed
                if (data.role === 'student') localStorage.setItem('student_user', JSON.stringify(data.user));
                if (data.role === 'tutor') localStorage.setItem('tutor_user', JSON.stringify(data.user));

                // Redirect
                router.push(data.redirectUrl);
                onClose();
            } else {
                setError(data.message || 'เข้าสู่ระบบไม่สำเร็จ');
            }
        } catch (err) {
            setError('เกิดข้อผิดพลาดในการเชื่อมต่อ');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative transform transition-all scale-100">

                {/* Decorative Header Background */}
                <div className="h-32 bg-gradient-to-r from-blue-300 via-purple-300 to-pink-300 relative flex items-center justify-center">
                    <div className="absolute top-4 right-4">
                        <button onClick={onClose} className="bg-white/30 hover:bg-white/50 text-white rounded-full p-2 transition-colors">
                            <IoClose size={24} />
                        </button>
                    </div>
                    <h2 className="text-3xl font-extrabold text-white drop-shadow-md tracking-wide">เข้าสู่ระบบ</h2>
                </div>

                <div className="p-8 pt-10">
                    <form onSubmit={handleLogin} className="space-y-6">

                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded text-sm relative" role="alert">
                                <span className="block sm:inline">{error}</span>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-600 ml-1">รหัสผู้ใช้งาน / นักเรียน / ติวเตอร์</label>
                            <input
                                type="text"
                                placeholder="กรอกรหัสของคุณ"
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-400 focus:ring-4 focus:ring-pink-100 transition-all outline-none bg-gray-50 focus:bg-white"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-gray-600 ml-1">รหัสผ่าน</label>
                            <input
                                type="password"
                                placeholder="กรอกรหัสผ่าน"
                                required
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-4 focus:ring-blue-100 transition-all outline-none bg-gray-50 focus:bg-white"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 px-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed mt-4"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    กำลังตรวจสอบ...
                                </span>
                            ) : 'เข้าสู่ระบบ'}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-gray-400 text-xs">
                        BIG SIS Tutors © 2025
                    </p>
                </div>
            </div>
        </div>
    );
}
