"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function TutorLoginPage() {
    const router = useRouter();
    const [idtutor, setIdtutor] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            const res = await fetch('/api/tutor/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idtutor, password }),
            });

            const data = await res.json();

            if (res.ok) {
                if (data.tutor.status === 'pending') {
                    setError('บัญชีของคุณอยู่ระหว่างการตรวจสอบ');
                    return;
                }
                if (data.tutor.status === 'rejected') {
                    setError('บัญชีของคุณถูกปฏิเสธ กรุณาติดต่อแอดมิน');
                    return;
                }

                // Store user info in localStorage for this simple iteration
                localStorage.setItem('tutor_user', JSON.stringify(data.tutor));
                router.push('/tutor/dashboard');
            } else {
                setError(data.error || 'Login failed');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md">
                <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">เข้าสู่ระบบติวเตอร์</h2>
                {error && <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">{error}</div>}
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">รหัสติวเตอร์ (IDtutor)</label>
                        <input
                            type="text"
                            required
                            placeholder="เช่น T1001"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                            value={idtutor}
                            onChange={(e) => setIdtutor(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">รหัสผ่าน (Password)</label>
                        <input
                            type="password"
                            required
                            placeholder="รหัสผ่าน"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        เข้าสู่ระบบ
                    </button>
                </form>
                <div className="mt-4 text-center text-sm text-gray-600">
                    ติดต่อแอดมินเพื่อขอรับบัญชีผู้ใช้
                </div>
                <div className="mt-2 text-center text-sm">
                    <Link href="/" className="text-gray-500 hover:text-gray-700">กลับหน้าหลัก</Link>
                </div>
            </div>
        </div>
    );
}
