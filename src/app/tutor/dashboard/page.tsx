"use client"
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    LuUser,
    LuCalendar,
    LuBookOpen,
    LuLogOut,
    LuChevronLeft,
    LuChevronRight,
    LuUsers,
} from 'react-icons/lu';

// ---------------------------------------------------------------------------
// Main Tutor Dashboard Page
// ---------------------------------------------------------------------------
export default function TutorDashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<'profile' | 'schedule' | 'students'>('profile');
    const [loading, setLoading] = useState(true);
    const [reportModalOpen, setReportModalOpen] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('tutor_user');
        if (!storedUser) {
            router.push('/tutor/login');
        } else {
            setUser(JSON.parse(storedUser));
            setLoading(false);
        }
    }, [router]);

    if (loading) return <div className="p-8 text-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Navbar */}
            <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <LuBookOpen className="text-blue-600 text-xl" />
                    <span className="font-bold text-lg text-gray-800">Tutor Portal</span>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">สวัสดี, {user.full_name}</span>
                    <button
                        onClick={() => setReportModalOpen(true)}
                        className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
                    >
                        📝 Report
                    </button>
                    <button
                        onClick={() => {
                            localStorage.removeItem('tutor_user');
                            router.push('/tutor/login');
                        }}
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm flex items-center gap-2"
                    >
                        <LuLogOut /> ออกจากระบบ
                    </button>
                </div>
            </nav>

            <div className="flex-1 max-w-[99%] w-full mx-auto p-2 md:p-4 flex flex-col md:flex-row gap-4 lg:gap-6">
                {/* Sidebar - Icons only on Tablet/iPad (md/lg), Labels on Desktop (xl) */}
                <aside className="w-full md:w-14 xl:w-48 bg-white rounded-xl shadow-sm border border-gray-100 p-2 xl:p-4 h-fit transition-all duration-300">
                    <div className="space-y-2">
                        <button
                            onClick={() => setActiveTab('profile')}
                            title="ข้อมูลส่วนตัว"
                            className={`w-full flex items-center justify-center xl:justify-start gap-3 px-2 py-3 rounded-xl transition-all ${activeTab === 'profile'
                                ? 'bg-blue-600 text-white font-bold shadow-md scale-105'
                                : 'text-gray-500 hover:bg-gray-50'
                                }`}
                        >
                            <LuUser className="text-xl shrink-0" />
                            <span className="hidden xl:inline whitespace-nowrap">ข้อมูลส่วนตัว</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('schedule')}
                            title="ตารางสอน"
                            className={`w-full flex items-center justify-center xl:justify-start gap-3 px-2 py-3 rounded-xl transition-all ${activeTab === 'schedule'
                                ? 'bg-blue-600 text-white font-bold shadow-md scale-105'
                                : 'text-gray-500 hover:bg-gray-50'
                                }`}
                        >
                            <LuCalendar className="text-xl shrink-0" />
                            <span className="hidden xl:inline whitespace-nowrap">ตารางสอน</span>
                        </button>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 min-w-0">
                    {activeTab === 'profile' && <ProfileTab user={user} />}
                    {activeTab === 'schedule' && <ScheduleTab user={user} />}
                </main>
            </div>

            {/* Report Modal */}
            <ReportModal
                open={reportModalOpen}
                onClose={() => setReportModalOpen(false)}
                tutorName={user?.full_name || ''}
                tutorNickname={user?.nickname || ''}
                tutorId={user?.id || ''}
            />
        </div>
    );
}

// ---------------------------------------------------------------------------
// Profile Tab
// ---------------------------------------------------------------------------
function ProfileTab({ user }: { user: any }) {
    const [formData, setFormData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState('');

    useEffect(() => {
        fetchProfile();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await fetch(`/api/tutor/profile?id=${user.id}`);
            const data = await res.json();
            if (data.ok) setFormData(data.profile);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setMsg('');
        try {
            const res = await fetch('/api/tutor/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, id: user.id }),
            });
            if (res.ok) setMsg('บันทึกข้อมูลสำเร็จ');
            else setMsg('เกิดข้อผิดพลาด');
        } catch (error) {
            setMsg('เกิดข้อผิดพลาด');
        }
    };

    if (loading) return <div>Loading profile...</div>;
    if (!formData) return <div>Error loading profile</div>;

    return (
        <div className="bg-white p-6 rounded-lg shadow-sm space-y-6">
            <h2 className="text-xl font-bold mb-4">ข้อมูลส่วนตัว</h2>
            {msg && (
                <div
                    className={`p-2 rounded text-sm ${msg.includes('สำเร็จ') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                >
                    {msg}
                </div>
            )}

            <div className="flex flex-col md:flex-row gap-8">
                {/* Left Column: Inputs */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">รหัสติวเตอร์ (IDtutor)</label>
                        <input
                            className="border p-2 rounded w-full mt-1 bg-gray-100"
                            value={formData.idtutor || ''}
                            disabled
                            title="ไม่สามารถแก้ไขได้"
                        />
                        <p className="text-xs text-gray-500 mt-1">* ไม่สามารถแก้ไขได้</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">ชื่อ-นามสกุล</label>
                        <input
                            className="border p-2 rounded w-full mt-1"
                            value={formData.full_name}
                            onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">ชื่อเล่น</label>
                        <input
                            className="border p-2 rounded w-full mt-1"
                            value={formData.nickname || ''}
                            onChange={e => setFormData({ ...formData, nickname: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">อายุ</label>
                        <input
                            type="number"
                            className="border p-2 rounded w-full mt-1"
                            value={formData.age || ''}
                            onChange={e => setFormData({ ...formData, age: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">อีเมล</label>
                        <input
                            className="border p-2 rounded w-full mt-1"
                            value={formData.email || ''}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">เบอร์โทร</label>
                        <input
                            className="border p-2 rounded w-full mt-1"
                            value={formData.phone || ''}
                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        />
                    </div>

                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">วิชาที่สอน</label>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {formData.subjects_taught.map((sub: string, i: number) => (
                                <span key={i} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                                    {sub}
                                </span>
                            ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">* หากต้องการแก้ไขวิชาที่สอน โปรดติดต่อแอดมิน</p>
                    </div>
                </div>

                {/* Right Column: Profile Picture */}
                <div className="w-full md:w-64 flex flex-col items-center space-y-4">
                    <div className="w-48 h-48 border-4 border-blue-100 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center relative">
                        {formData.profile_picture ? (
                            <img
                                src={formData.profile_picture}
                                alt="Profile"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=No+Image';
                                }}
                            />
                        ) : (
                            <span className="text-gray-400 text-sm">ไม่มีรูปภาพ</span>
                        )}
                    </div>

                    <div className="w-full">
                        <label className="block text-sm font-medium text-gray-700 mb-2 text-center">อัปโหลดรูปโปรไฟล์</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                        setFormData({ ...formData, profile_picture: reader.result as string });
                                    };
                                    reader.readAsDataURL(file);
                                }
                            }}
                            className="block w-full text-sm text-gray-500
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-full file:border-0
                                file:text-sm file:font-semibold
                                file:bg-blue-50 file:text-blue-700
                                hover:file:bg-blue-100"
                        />
                    </div>
                </div>
            </div>

            <div className="pt-4 border-t">
                <button onClick={handleSave} className="w-full md:w-auto bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors shadow-sm font-medium">
                    บันทึกการเปลี่ยนแปลง
                </button>
            </div>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Helper: Time Selector Component
// ---------------------------------------------------------------------------
function TimeSelector({ value, onChange, compact = false }: { value: string, onChange: (val: string) => void, compact?: boolean }) {
    const [h, m] = (value || '09:00').split(':');
    const hours = Array.from({ length: 25 }, (_, i) => String(i).padStart(2, '0'));
    const minutes = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

    return (
        <div className={`flex items-center gap-1 ${compact ? 'scale-95 origin-left' : ''}`} onClick={(e) => e.stopPropagation()}>
            <select
                value={h}
                onChange={(e) => onChange(`${e.target.value}:${m || '00'}`)}
                className="bg-white border border-pink-400 rounded text-xs px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-pink-500 cursor-pointer font-medium"
            >
                {hours.map(hr => <option key={hr} value={hr}>{hr}</option>)}
            </select>
            <span className="text-pink-600 font-extrabold">:</span>
            <select
                value={m || '00'}
                onChange={(e) => onChange(`${h}:${e.target.value}`)}
                className="bg-white border border-pink-400 rounded text-xs px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-pink-500 cursor-pointer font-medium"
            >
                {minutes.map(min => <option key={min} value={min}>{min}</option>)}
            </select>
        </div>
    );
}

// ---------------------------------------------------------------------------
// Schedule Tab
// ---------------------------------------------------------------------------
function ScheduleTab({ user }: { user: any }) {
    const [mode, setMode] = useState<'calendar' | 'availability'>('calendar');
    const [paidStudents, setPaidStudents] = useState<any[]>([]);

    // Calendar state
    const [viewMode, setViewMode] = useState<'week' | 'month'>('week');
    const [currentDate, setCurrentDate] = useState<Date | null>(null);
    const [classEvents, setClassEvents] = useState<any[]>([]);
    const [loadingClasses, setLoadingClasses] = useState(false);

    // Availability state
    const [availability, setAvailability] = useState<any[]>([]);
    const [dateAvailability, setDateAvailability] = useState<{ [date: string]: any[] }>({});
    const [availViewMode, setAvailViewMode] = useState<'week' | 'month'>('week');
    const [availCurrentDate, setAvailCurrentDate] = useState<Date | null>(null);
    const [loadingAvail, setLoadingAvail] = useState(false);
    const [msg, setMsg] = useState('');
    const daysOfWeek = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'];

    // Modal state
    const [isAvailModalOpen, setIsAvailModalOpen] = useState(false);
    const [selectedAvailDate, setSelectedAvailDate] = useState<Date | null>(null);

    // Initialize currentDate on client-side only
    useEffect(() => {
        setCurrentDate(new Date());
        setAvailCurrentDate(new Date());
    }, []);

    useEffect(() => {
        if (mode === 'calendar') fetchClasses();
        else fetchAvailability();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode]);

    const fetchClasses = async () => {
        setLoadingClasses(true);
        try {
            const res = await fetch(`/api/tutor/students?tutor_name=${user.full_name}`);
            const data = await res.json();
            if (data.ok && data.students) {
                const events = generateAllClassEvents(data.students);
                setClassEvents(events);
                setPaidStudents(data.students);
            }
        } catch (error) {
            console.error('Failed to fetch classes', error);
        } finally {
            setLoadingClasses(false);
        }
    };

    const fetchAvailability = async () => {
        setLoadingAvail(true);
        try {
            const res = await fetch(`/api/tutor/profile?id=${user.id}`);
            const data = await res.json();
            if (data.ok) {
                setAvailability(data.availability || []);
                // Load date-specific availability if exists
                if (data.date_availability) {
                    setDateAvailability(data.date_availability);
                }
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoadingAvail(false);
        }
    };

    const changeAvailDate = (amount: number) => {
        if (!availCurrentDate) return;
        const newDate = new Date(availCurrentDate);
        if (availViewMode === 'week') newDate.setDate(newDate.getDate() + amount * 7);
        else newDate.setMonth(newDate.getMonth() + amount);
        setAvailCurrentDate(newDate);
    };

    const changeDate = (amount: number) => {
        if (!currentDate) return;
        const newDate = new Date(currentDate);
        if (viewMode === 'week') newDate.setDate(newDate.getDate() + amount * 7);
        else newDate.setMonth(newDate.getMonth() + amount);
        setCurrentDate(newDate);
    };

    const renderWeekView = () => {
        if (!currentDate) return <div className="text-center p-4">กำลังโหลด...</div>;
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay()); // Sunday as start
        const days = [];
        for (let i = 0; i < 7; i++) {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            days.push(day);
        }
        return (
            <div className="overflow-x-auto pb-2">
                <div className="grid grid-cols-7 gap-2 min-w-[800px]">
                    {days.map((day, idx) => {
                        const dayEvents = classEvents.filter(e => isSameDay(e.date, day));
                        const isToday = isSameDay(day, new Date());
                        return (
                            <div
                                key={idx}
                                className={`border rounded-lg p-2 min-h-[150px] ${isToday ? 'bg-pink-50 border-pink-300' : 'bg-white'}`}
                            >
                                <div className={`text-center font-bold mb-2 ${isToday ? 'text-pink-600' : 'text-gray-700'}`}>
                                    {day.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric' })}
                                </div>
                                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                                    {dayEvents.map((ev: any, evIdx: number) => (
                                        <div
                                            key={evIdx}
                                            className={`border border-l-4 rounded p-1 text-xs shadow-sm ${ev.color.replace('blue', 'pink')} border-l-pink-500`}
                                        >
                                            <div className="font-bold truncate">{ev.subject_name}</div>
                                            <div className="truncate text-gray-600">{ev.student_name}</div>
                                            <div className="text-gray-500">{ev.time}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    };

    const renderMonthView = () => {
        if (!currentDate) return <div className="text-center p-4">กำลังโหลด...</div>;
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDay = firstDay.getDay(); // 0 (Sun) - 6 (Sat)
        const totalDays = lastDay.getDate();
        const days: React.ReactNode[] = [];
        // Padding for previous month
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`pad-${i}`} className="bg-gray-50 border min-h-[100px]"></div>);
        }
        // Days of month
        for (let i = 1; i <= totalDays; i++) {
            const day = new Date(year, month, i);
            const dayEvents = classEvents.filter(e => isSameDay(e.date, day));
            const isToday = isSameDay(day, new Date());
            days.push(
                <div
                    key={i}
                    className={`border p-2 min-h-[100px] relative ${isToday ? 'bg-pink-50 border-pink-300' : 'bg-white'}`}
                >
                    <div className={`font-bold text-sm mb-1 ${isToday ? 'text-pink-600' : 'text-gray-700'}`}>{i}</div>
                    <div className="space-y-1 max-h-[80px] overflow-y-auto">
                        {dayEvents.map((ev: any, evIdx: number) => (
                            <div
                                key={evIdx}
                                className={`border border-l-4 rounded p-1 text-xs shadow-sm ${ev.color.replace('blue', 'pink')} border-l-pink-500 mb-1`}
                            >
                                <div className="font-bold truncate">{ev.subject_name}</div>
                                <div className="truncate text-gray-600">{ev.student_name}</div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        return (
            <div className="overflow-x-auto pb-2">
                <div className="grid grid-cols-7 gap-0 border rounded-lg overflow-hidden min-w-[800px]">
                    {['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'].map(d => (
                        <div key={d} className="bg-gray-100 text-center py-2 font-bold text-gray-600 border-b">
                            {d}
                        </div>
                    ))}
                    {days}
                </div>
            </div>
        );
    };

    // Availability helpers - now work with specific dates
    const formatDateKey = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getSlotsForDate = (date: Date) => {
        const dateKey = formatDateKey(date);
        return (dateAvailability[dateKey] || []).map((slot, idx) => ({ ...slot, originalIndex: `${dateKey}-${idx}` }));
    };

    const addSlotForDate = (date: Date) => {
        const dateKey = formatDateKey(date);
        const newSlot = { start_time: '09:00', end_time: '12:00', note: '' };
        setDateAvailability(prev => ({
            ...prev,
            [dateKey]: [...(prev[dateKey] || []), newSlot]
        }));
    };

    const removeSlotForDate = (slotId: string) => {
        const parts = slotId.split('-');
        const index = parseInt(parts[parts.length - 1]);
        const dateKey = parts.slice(0, -1).join('-');

        setDateAvailability(prev => {
            const newAvailability = { ...prev };
            const currentSlots = newAvailability[dateKey] || [];
            const updatedSlots = currentSlots.filter((_, i) => i !== index);
            if (updatedSlots.length === 0) {
                delete newAvailability[dateKey];
            } else {
                newAvailability[dateKey] = updatedSlots;
            }
            return newAvailability;
        });
    };

    const updateSlotForDate = (slotId: string, field: string, value: string) => {
        const parts = slotId.split('-');
        // Handle date format YYYY-MM-DD-index
        const index = parseInt(parts[parts.length - 1]);
        const dateKey = parts.slice(0, -1).join('-');

        setDateAvailability(prev => ({
            ...prev,
            [dateKey]: (prev[dateKey] || []).map((slot, i) =>
                i === index ? { ...slot, [field]: value } : slot
            )
        }));
    };

    const handleSaveAvailability = async () => {
        setMsg('');
        try {
            const profileRes = await fetch(`/api/tutor/profile?id=${user.id}`);
            const profileData = await profileRes.json();
            if (!profileData.ok) throw new Error('Failed to fetch profile');
            const res = await fetch('/api/tutor/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...profileData.profile,
                    id: user.id,
                    availability,
                    date_availability: dateAvailability
                }),
            });
            if (res.ok) setMsg('บันทึกตารางสอนสำเร็จ');
            else setMsg('เกิดข้อผิดพลาด');
        } catch (error) {
            setMsg('เกิดข้อผิดพลาด');
        }
    };

    // Helper to get slots for a specific day
    const getSlotsForDay = (day: string) => {
        return availability.map((slot, idx) => ({ ...slot, originalIndex: idx })).filter((slot: any) => slot.day_of_week === day);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center border-b pb-4">
                <h2 className="text-xl font-bold text-gray-800">
                    {mode === 'calendar' ? '📅 ตารางสอนของฉัน' : '🕒 จัดการเวลาที่สะดวก'}
                </h2>
                <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button
                        onClick={() => setMode('availability')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${mode === 'availability' ? 'bg-white shadow text-pink-600' : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        เวลาที่สะดวกสอน
                    </button>
                    <button
                        onClick={() => setMode('calendar')}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition ${mode === 'calendar' ? 'bg-white shadow text-pink-600' : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        ตารางสอน
                    </button>

                </div>
            </div>

            {mode === 'calendar' && (
                <div className="space-y-4">
                    {/* Calendar Controls */}
                    <div className="flex justify-between items-center bg-white p-3 rounded-lg border shadow-sm">
                        <div className="flex items-center gap-4">
                            <h3 className="text-lg font-bold text-gray-800">
                                <span className="mr-2">🗓️ ตารางเรียน</span>
                                <span className="text-gray-500 text-base font-normal">
                                    ({currentDate?.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' }) || 'กำลังโหลด...'})
                                </span>
                            </h3>
                            <div className="flex gap-1">
                                <button onClick={() => changeDate(-1)} className="p-2 hover:bg-gray-100 rounded-full">
                                    <LuChevronLeft />
                                </button>
                                <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1 text-sm hover:bg-gray-100 rounded border">
                                    วันนี้
                                </button>
                                <button onClick={() => changeDate(1)} className="p-2 hover:bg-gray-100 rounded-full">
                                    <LuChevronRight />
                                </button>
                            </div>
                        </div>
                        <div className="flex bg-gray-100 rounded-lg p-1">
                            <button
                                onClick={() => setViewMode('week')}
                                className={`px-3 py-1 rounded-md text-sm transition ${viewMode === 'week' ? 'bg-white shadow text-pink-600 font-bold' : 'text-gray-600'
                                    }`}
                            >
                                <LuCalendar className="inline mr-1" /> รายสัปดาห์
                            </button>
                            <button
                                onClick={() => setViewMode('month')}
                                className={`px-3 py-1 rounded-md text-sm transition ${viewMode === 'month' ? 'bg-white shadow text-pink-600 font-bold' : 'text-gray-600'
                                    }`}
                            >
                                <LuCalendar className="inline mr-1" /> รายเดือน
                            </button>
                        </div>
                    </div>

                    {/* Calendar View */}
                    {loadingClasses ? (
                        <div className="text-center py-10 text-gray-500">กำลังโหลดตารางเรียน...</div>
                    ) : (
                        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                            {viewMode === 'week' ? renderWeekView() : renderMonthView()}
                        </div>
                    )}
                </div>
            )}

            {mode === 'availability' && (
                <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
                    {msg && (
                        <div className={`p-2 mb-4 rounded text-sm text-center ${msg.includes('สำเร็จ') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {msg}
                        </div>
                    )}

                    {/* Calendar Schedule Grid */}
                    <div className="border-2 border-gray-200 rounded-lg p-4">
                        {/* Calendar Controls */}
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-4">
                                <h3 className="font-bold text-gray-700">
                                    ตารางเรียน <span className="text-gray-500 font-normal text-sm">
                                        ({availCurrentDate?.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' }) || 'กำลังโหลด...'})
                                    </span>
                                </h3>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    className="px-3 py-1 border rounded hover:bg-gray-50"
                                    onClick={() => changeAvailDate(-1)}
                                >
                                    &lt;
                                </button>
                                <button
                                    type="button"
                                    className="px-4 py-1 bg-white border rounded text-sm font-medium hover:bg-gray-50"
                                    onClick={() => setAvailCurrentDate(new Date())}
                                >
                                    วันนี้
                                </button>
                                <button
                                    type="button"
                                    className="px-3 py-1 border rounded hover:bg-gray-50"
                                    onClick={() => changeAvailDate(1)}
                                >
                                    &gt;
                                </button>
                                <button
                                    type="button"
                                    className={`ml-4 px-4 py-1 rounded text-sm font-medium ${availViewMode === 'week' ? 'bg-pink-500 text-white hover:bg-pink-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                    onClick={() => setAvailViewMode('week')}
                                >
                                    รายสัปดาห์
                                </button>
                                <button
                                    type="button"
                                    className={`px-4 py-1 rounded text-sm font-medium ${availViewMode === 'month' ? 'bg-pink-500 text-white hover:bg-pink-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                    onClick={() => setAvailViewMode('month')}
                                >
                                    รายเดือน
                                </button>
                                <button
                                    onClick={handleSaveAvailability}
                                    className="ml-4 bg-blue-600 text-white px-4 py-1 rounded text-sm hover:bg-blue-700 shadow-md transition"
                                >
                                    บันทึก
                                </button>
                            </div>
                        </div>

                        {/* Calendar Grid */}
                        {availViewMode === 'week' && availCurrentDate && (() => {
                            const startOfWeek = new Date(availCurrentDate);
                            startOfWeek.setDate(availCurrentDate.getDate() - availCurrentDate.getDay()); // Sunday as start
                            const weekDays = [];
                            for (let i = 0; i < 7; i++) {
                                const day = new Date(startOfWeek.getFullYear(), startOfWeek.getMonth(), startOfWeek.getDate() + i);
                                weekDays.push(day);
                            }
                            const dayNames = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

                            return (
                                <div className="overflow-x-auto pb-2">
                                    <div className="grid grid-cols-7 gap-0 border rounded-lg overflow-hidden min-w-[700px] bg-white">
                                        {/* Header with dates */}
                                        {weekDays.map((day, idx) => (
                                            <div key={idx} className="bg-gray-50 text-center py-3 font-medium text-gray-700 border-b border-r last:border-r-0 text-sm">
                                                {dayNames[day.getDay()]} {day.getDate()}
                                            </div>
                                        ))}

                                        {/* Calendar Days */}
                                        {weekDays.map((day, idx) => {
                                            const daySlots = getSlotsForDate(day);
                                            const isToday = isSameDay(day, new Date());

                                            return (
                                                <div
                                                    key={idx}
                                                    className={`min-h-[200px] p-2 border-r border-b last:border-r-0 ${isToday ? 'bg-pink-50' : 'bg-white'} hover:bg-blue-50 cursor-pointer transition relative group`}
                                                    onClick={() => {
                                                        setSelectedAvailDate(day);
                                                        setIsAvailModalOpen(true);
                                                    }}
                                                >
                                                    <div className="absolute inset-0 bg-pink-500/0 group-hover:bg-pink-500/5 flex items-center justify-center transition-all">
                                                        <span className="opacity-0 group-hover:opacity-100 bg-white text-pink-600 px-3 py-1 rounded-full text-[10px] font-bold shadow-sm transform translate-y-2 group-hover:translate-y-0 transition-all">
                                                            คลิกเพื่อจัดการ
                                                        </span>
                                                    </div>
                                                    <div className="space-y-2 max-h-[350px] overflow-y-auto relative z-10 pointer-events-none">
                                                        {daySlots.map((slot: any) => (
                                                            <div
                                                                key={slot.originalIndex}
                                                                className="bg-white border-l-4 border-pink-500 rounded p-3 text-xs shadow-sm"
                                                            >
                                                                <div className="text-pink-900 font-extrabold text-sm text-center mb-1 flex flex-col items-center">
                                                                    <span>{slot.start_time.replace(':', '.')}</span>
                                                                    <span className="text-xs leading-none text-pink-500 font-normal">-</span>
                                                                    <span>{slot.end_time.replace(':', '.')}</span>
                                                                </div>
                                                                {slot.note && (
                                                                    <div className="text-[10px] text-pink-600 bg-pink-50 rounded p-1.5 mt-2 line-clamp-3 italic">
                                                                        {slot.note}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Month View */}
                        {availViewMode === 'month' && availCurrentDate && (() => {
                            const year = availCurrentDate.getFullYear();
                            const month = availCurrentDate.getMonth();
                            const firstDay = new Date(year, month, 1);
                            const lastDay = new Date(year, month + 1, 0);
                            const startDay = firstDay.getDay(); // 0 (Sun) - 6 (Sat)
                            const totalDays = lastDay.getDate();
                            const days: React.ReactNode[] = [];
                            const dayNames = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

                            // Padding for previous month
                            for (let i = 0; i < startDay; i++) {
                                days.push(<div key={`pad-${i}`} className="bg-gray-50 border min-h-[120px]"></div>);
                            }

                            // Days of month
                            for (let i = 1; i <= totalDays; i++) {
                                const day = new Date(year, month, i);
                                const daySlots = getSlotsForDate(day);
                                const isToday = isSameDay(day, new Date());

                                days.push(
                                    <div
                                        key={i}
                                        className={`border p-2 min-h-[120px] relative ${isToday ? 'bg-pink-50 border-pink-300' : 'bg-white'} hover:bg-blue-50 cursor-pointer transition group`}
                                        onClick={() => {
                                            setSelectedAvailDate(day);
                                            setIsAvailModalOpen(true);
                                        }}
                                    >
                                        <div className="absolute inset-x-0 bottom-0 top-6 bg-pink-500/0 group-hover:bg-pink-500/5 flex items-center justify-center transition-all z-10">
                                            <span className="opacity-0 group-hover:opacity-100 bg-white text-pink-600 px-2 py-0.5 rounded-full text-[8px] font-bold shadow-sm transform translate-y-1 group-hover:translate-y-0 transition-all">
                                                แก้ไข
                                            </span>
                                        </div>
                                        <div className={`font-bold text-sm mb-1 ${isToday ? 'text-pink-600' : 'text-gray-700'}`}>{i}</div>
                                        <div className="space-y-1 max-h-[100px] overflow-y-auto pointer-events-none">
                                            {daySlots.map((slot: any) => (
                                                <div
                                                    key={slot.originalIndex}
                                                    className="bg-white border-l-2 border-pink-500 rounded px-1 py-0.5 text-[10px] shadow-sm mb-1"
                                                >
                                                    <div className="text-pink-900 font-bold text-[10px] flex flex-col items-center leading-tight">
                                                        <span>{slot.start_time.replace(':', '.')}</span>
                                                        <span className="text-[8px] text-pink-400 font-normal">-</span>
                                                        <span>{slot.end_time.replace(':', '.')}</span>
                                                    </div>
                                                    {slot.note && <div className="text-[8px] text-pink-600 truncate italic mt-1">{slot.note}</div>}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            }

                            return (
                                <div className="overflow-x-auto pb-2">
                                    <div className="grid grid-cols-7 gap-0 border rounded-lg overflow-hidden min-w-[700px] bg-white">
                                        {dayNames.map(d => (
                                            <div key={d} className="bg-gray-100 text-center py-2 font-bold text-gray-600 border-b">
                                                {d}
                                            </div>
                                        ))}
                                        {days}
                                    </div>
                                </div>
                            );
                        })()}

                    </div>
                </div>
            )}

            <AvailabilityModal
                isOpen={isAvailModalOpen}
                onClose={() => setIsAvailModalOpen(false)}
                date={selectedAvailDate}
                slots={selectedAvailDate ? getSlotsForDate(selectedAvailDate) : []}
                onUpdateSlot={updateSlotForDate}
                onAddSlot={() => selectedAvailDate && addSlotForDate(selectedAvailDate)}
                onRemoveSlot={removeSlotForDate}
                onSave={handleSaveAvailability}
            />
        </div>
    );
}

// ---------------------------------------------------------------------------
// Students Tab
// ---------------------------------------------------------------------------
function StudentsTab({ user }: { user: any }) {
    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStudents();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await fetch(`/api/tutor/students?tutor_name=${user.full_name}`);
            const data = await res.json();
            if (data.ok) setStudents(data.students || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading students...</div>;

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold">รายชื่อนนักเรียนในวิชาของคุณ</h2>
            {students.length === 0 ? (
                <p className="text-gray-500">ไม่พบข้อมูลนักเรียน</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left border-collapse border">
                        <thead className="bg-gray-100 text-gray-700 uppercase">
                            <tr>
                                <th className="px-4 py-3 border">ชื่อนักเรียน</th>
                                <th className="px-4 py-3 border">วิชา</th>
                                <th className="px-4 py-3 border">วันเรียน</th>
                                <th className="px-4 py-3 border">เวลา</th>
                                <th className="px-4 py-3 border">เบอร์โทร</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((s, i) => (
                                <tr key={i} className="border-b hover:bg-gray-50">
                                    <td className="px-4 py-3 font-medium text-gray-900 border">
                                        {s.fullname} <span className="text-gray-500 text-xs">({s.nickname})</span>
                                    </td>
                                    <td className="px-4 py-3 border">{s.subject_name}</td>
                                    <td className="px-4 py-3 border">{s.schedule}</td>
                                    <td className="px-4 py-3 border">{s.time}</td>
                                    <td className="px-4 py-3 border">{s.phone}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Helper Functions for Calendar
// ---------------------------------------------------------------------------
function generateAllClassEvents(students: any[]) {
    const allEvents: any[] = [];
    students.forEach(s => {
        if (!s.schedule) return;
        // Default total hours and duration
        let totalHours = 24;
        let duration = 2;
        if (s.time) {
            const parts = s.time.split('-');
            if (parts.length === 2) {
                const start = parseInt(parts[0].split(':')[0]);
                const end = parseInt(parts[1].split(':')[0]);
                duration = end - start;
            }
        }
        const dayMap: { [key: string]: number } = {
            อาทิตย์: 0,
            จันทร์: 1,
            อังคาร: 2,
            พุธ: 3,
            พฤหัสบดี: 4,
            ศุกร์: 5,
            เสาร์: 6,
        };
        const days = typeof s.schedule === 'string' ? s.schedule.split(',').map((d: string) => d.trim()) : [];
        const targetDays = days.map(d => dayMap[d]);
        // Use current date if start_date is missing
        let current = s.start_date ? new Date(s.start_date) : new Date();
        let hoursRemaining = totalHours;
        let iterations = 0;
        while (hoursRemaining > 0 && iterations < 50) {
            if (targetDays.includes(current.getDay())) {
                allEvents.push({
                    date: new Date(current),
                    subject_name: s.subject_name,
                    student_name: `${s.fullname} (${s.nickname})`,
                    time: s.time,
                    phone: s.phone,
                    color: 'bg-pink-100 text-pink-800 border-pink-200',
                });
                hoursRemaining -= duration;
            }
            current.setDate(current.getDate() + 1);
            iterations++;
        }
    });
    return allEvents;
}

function isSameDay(d1: Date, d2: Date) {
    return (
        d1.getDate() === d2.getDate() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getFullYear() === d2.getFullYear()
    );
}

// ---------------------------------------------------------------------------
// Report Modal Component
// ---------------------------------------------------------------------------
const ReportModal = ({ open, onClose, tutorName, tutorId, tutorNickname: propNickname }: { open: boolean; onClose: () => void; tutorName: string, tutorId: string, tutorNickname?: string }) => {
    const [tutorSubjects, setTutorSubjects] = useState<string[]>([]);
    const [tutorNickname, setTutorNickname] = useState('');
    const [students, setStudents] = useState<any[]>([]);
    const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
    const [useCustomName, setUseCustomName] = useState(false);
    const [customStudentName, setCustomStudentName] = useState('');
    const [formData, setFormData] = useState({
        level: '',
        subject: '',
        teachingDate: new Date().toISOString().split('T')[0], // Default to today
        startTime: '',
        endTime: '',
        duration: '',
        teachingFee: '',
        timeliness: '',
        objectives: '',
        feedback: '',
        documentNeeded: '',
        makeupClass: '',
        additionalInfo: ''
    });

    useEffect(() => {
        if (open) {
            // Always set tutorNickname from tutorName prop first
            console.log('Modal opened - tutorName from props:', tutorName);
            console.log('Modal opened - tutorId from props:', tutorId);

            if (propNickname) {
                setTutorNickname(propNickname);
            } else if (tutorName) {
                console.log('Setting tutorNickname from tutorName prop:', tutorName);
                setTutorNickname(tutorName);
            }

            if (tutorId) {
                fetchTutorProfile();
                fetchStudents();
            }
        }
    }, [open]);

    const fetchTutorProfile = async () => {
        try {
            console.log('Fetching tutor profile for ID:', tutorId);
            const res = await fetch(`/api/tutor/profile?id=${tutorId}`);
            const data = await res.json();
            console.log('Tutor profile response:', data);

            if (data.ok && data.profile) {
                const nickname = data.profile.nickname || '';
                if (nickname) {
                    console.log('Setting tutorNickname to:', nickname);
                    setTutorNickname(nickname);
                }
                setFormData(prev => ({
                    ...prev,
                    teachingDate: new Date().toISOString().split('T')[0]
                }));
                // Parse subjects if string
                if (typeof data.profile.subjects === 'string') {
                    setTutorSubjects(data.profile.subjects.split(',').map((s: string) => s.trim()));
                } else if (Array.isArray(data.profile.subjects)) {
                    setTutorSubjects(data.profile.subjects);
                }
            } else {
                console.error('Failed to fetch tutor profile:', data);
            }
        } catch (error) {
            console.error('Error fetching tutor profile:', error);
        }
    };

    const fetchStudents = async () => {
        try {
            const res = await fetch(`/api/tutor/students?tutor_name=${tutorName}`);
            const data = await res.json();
            if (data.ok && data.students) {
                setStudents(data.students);
            }
        } catch (error) {
            console.error("Failed to fetch students", error);
        }
    };

    const toggleStudent = (studentKey: string) => {
        const newSelected = new Set(selectedStudents);
        if (newSelected.has(studentKey)) {
            newSelected.delete(studentKey);
        } else {
            newSelected.add(studentKey);
        }
        setSelectedStudents(newSelected);

        // Auto-fill subject when students are selected
        if (newSelected.size > 0) {
            const firstKey = Array.from(newSelected)[0];
            const firstStudent = students.find(s => `${s.keystudentID}-${s.subject_name}` === firstKey);
            if (firstStudent) {
                setFormData(prev => ({
                    ...prev,
                    subject: firstStudent.subject_name
                }));
            }
        } else {
            // Clear subject if no students selected
            setFormData(prev => ({
                ...prev,
                subject: ''
            }));
        }
    };


    // Auto-calculate duration when start or end time changes
    const calculateDuration = (start: string, end: string) => {
        if (!start || !end) return '';

        const [startHour, startMin] = start.split(':').map(Number);
        const [endHour, endMin] = end.split(':').map(Number);

        const startMinutes = startHour * 60 + startMin;
        const endMinutes = endHour * 60 + endMin;

        let diffMinutes = endMinutes - startMinutes;
        if (diffMinutes < 0) diffMinutes += 24 * 60; // Handle overnight

        const hours = Math.floor(diffMinutes / 60);
        const minutes = diffMinutes % 60;

        if (hours === 0) return `${minutes} นาที`;
        if (minutes === 0) return `${hours} ชั่วโมง`;
        return `${hours} ชั่วโมง ${minutes} นาที`;
    };

    const handleSubmit = async () => {
        try {
            // Validate required fields
            const hasStudents = useCustomName ? customStudentName.trim() !== '' : selectedStudents.size > 0;

            console.log('Validation check:', {
                tutorNickname: tutorNickname,
                tutorNicknameValid: !!tutorNickname,
                hasStudents: hasStudents,
                useCustomName: useCustomName,
                customStudentName: customStudentName,
                selectedStudentsSize: selectedStudents.size,
                subject: formData.subject,
                subjectValid: !!formData.subject,
                teachingDate: formData.teachingDate,
                dateValid: !!formData.teachingDate
            });

            if ((!tutorNickname && !tutorName) || !hasStudents || !formData.subject || !formData.teachingDate) {
                let missingFields = [];
                if (!tutorNickname && !tutorName) missingFields.push('ชื่อติวเตอร์');
                if (!hasStudents) missingFields.push('ชื่อนักเรียน');
                if (!formData.subject) missingFields.push('วิชา');
                if (!formData.teachingDate) missingFields.push('วันที่สอน');

                alert('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วน: ' + missingFields.join(', '));
                console.log('Validation failed - Missing fields:', missingFields);
                return;
            }

            // Get student info based on selection mode
            let studentIds = '';
            let studentNicknames = '';
            let levels = '';

            if (useCustomName) {
                studentIds = '-';
                studentNicknames = customStudentName;
                levels = formData.level || '-';
            } else {
                const selectedStudentsInfo = Array.from(selectedStudents).map(key => {
                    const student = students.find(s => `${s.keystudentID}-${s.subject_name}` === key);
                    return student;
                }).filter(Boolean);

                studentIds = selectedStudentsInfo.map(s => s.keystudentID).join(', ');
                studentNicknames = selectedStudentsInfo.map(s => s.nickname).join(', ');
                levels = [...new Set(selectedStudentsInfo.map(s => s.classroom))].join(', ');
            }

            console.log('Submitting report with data:', {
                tutorNickname,
                studentIds,
                studentNicknames,
                levels,
                subject: formData.subject,
                teachingDate: formData.teachingDate
            });

            const response = await fetch('/api/tutor/report', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    tutorId: tutorId,
                    tutorName: tutorName,
                    tutorNickname: tutorNickname,
                    studentId: studentIds,
                    studentNickname: studentNicknames,
                    level: levels,
                    subject: formData.subject,
                    teachingDate: formData.teachingDate,
                    startTime: formData.startTime,
                    endTime: formData.endTime,
                    duration: formData.duration,
                    teachingFee: formData.teachingFee,
                    timeliness: formData.timeliness,
                    objectives: formData.objectives,
                    feedback: formData.feedback,
                    documentNeeded: formData.documentNeeded,
                    makeupClass: formData.makeupClass,
                    additionalInfo: formData.additionalInfo
                }),
            });

            const data = await response.json();

            if (data.ok) {
                alert('✅ บันทึกรายงานสำเร็จ');
                // Reset form
                setSelectedStudents(new Set());
                setUseCustomName(false);
                setCustomStudentName('');
                setFormData({
                    level: '',
                    subject: '',
                    teachingDate: new Date().toISOString().split('T')[0],
                    startTime: '',
                    endTime: '',
                    duration: '',
                    teachingFee: '',
                    timeliness: '',
                    objectives: '',
                    feedback: '',
                    documentNeeded: '',
                    makeupClass: '',
                    additionalInfo: ''
                });
                onClose();
            } else {
                alert('❌ เกิดข้อผิดพลาดในการบันทึกรายงาน: ' + (data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error submitting report:', error);
            alert('❌ เกิดข้อผิดพลาดในการบันทึกรายงาน');
        }
    };

    if (!open) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
                    <h2 className="text-xl font-bold text-gray-800">ระบบบันทึกข้อมูลการสอน</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">×</button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Row 1: Tutor Name (Read-only) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            ชื่อติวเตอร์
                        </label>
                        <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-gray-700">
                            {tutorNickname || tutorName || 'กำลังโหลด...'}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            ข้อมูลดึงมาจากผู้ใช้ที่ล็อกอิน
                        </p>
                    </div>

                    {/* Row 2: Student Selection Mode Toggle */}
                    <div>
                        <div className="flex items-center gap-4 mb-2">
                            <label className="block text-sm font-medium text-gray-700">
                                ชื่อนักเรียน <span className="text-red-500">*</span>
                            </label>
                            <button
                                type="button"
                                onClick={() => {
                                    setUseCustomName(!useCustomName);
                                    setSelectedStudents(new Set());
                                    setCustomStudentName('');
                                }}
                                className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 px-3 py-1 rounded-full transition"
                            >
                                {useCustomName ? '🔄 เปลี่ยนเป็นเลือกจากรายชื่อ' : '✏️ เปลี่ยนเป็นพิมพ์เอง'}
                            </button>
                        </div>

                        {useCustomName ? (
                            /* Manual Input Mode */
                            <div>
                                <input
                                    type="text"
                                    placeholder="พิมพ์ชื่อนักเรียน เช่น น้องอิ๊งค์, น้องปอนด์"
                                    value={customStudentName}
                                    onChange={(e) => setCustomStudentName(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    💡 สามารถพิมพ์ชื่อนักเรียนหลายคนได้ คั่นด้วยเครื่องหมายจุลภาค (,)
                                </p>
                            </div>
                        ) : (
                            /* Dropdown Selection Mode */
                            <div>
                                <div className="border border-gray-300 rounded-lg p-3 max-h-48 overflow-y-auto bg-gray-50">
                                    {students.length === 0 ? (
                                        <p className="text-sm text-gray-500 text-center py-4">ไม่พบนักเรียนที่ลงทะเบียน</p>
                                    ) : (
                                        <div className="space-y-2">
                                            {students.map((student) => {
                                                const studentKey = `${student.keystudentID}-${student.subject_name}`;
                                                const isSelected = selectedStudents.has(studentKey);

                                                // Get education level from classroom
                                                const getEducationLevel = (classroom: string) => {
                                                    if (!classroom) return 'unknown';
                                                    const lower = classroom.toLowerCase();
                                                    if (lower.includes('อนุบาล')) return 'kindergarten';
                                                    if (lower.includes('ป.') || lower.includes('ประถม')) return 'primary';
                                                    if (lower.includes('ม.') || lower.includes('มัธยม')) return 'secondary';
                                                    if (lower.includes('มหา') || lower.includes('ปวช') || lower.includes('ปวส')) return 'higher';
                                                    return 'other';
                                                };

                                                const studentLevel = getEducationLevel(student.classroom);

                                                // Check if this student can be selected based on current selection
                                                let canSelect = true;
                                                let disabledReason = '';

                                                if (selectedStudents.size > 0 && !isSelected) {
                                                    // Get level of first selected student
                                                    const firstSelectedKey = Array.from(selectedStudents)[0];
                                                    const firstStudent = students.find(s => `${s.keystudentID}-${s.subject_name}` === firstSelectedKey);
                                                    if (firstStudent) {
                                                        const firstLevel = getEducationLevel(firstStudent.classroom);
                                                        if (firstLevel !== studentLevel) {
                                                            canSelect = false;
                                                            disabledReason = 'ต้องเลือกนักเรียนในช่วงชั้นเดียวกัน';
                                                        }
                                                    }
                                                }

                                                return (
                                                    <div
                                                        key={studentKey}
                                                        className={`flex items-center p-2 rounded border ${isSelected ? 'bg-blue-50 border-blue-300' :
                                                            !canSelect ? 'bg-gray-100 border-gray-200 opacity-50' :
                                                                'bg-white border-gray-200'
                                                            } ${canSelect ? 'hover:bg-blue-50 cursor-pointer' : 'cursor-not-allowed'} transition`}
                                                        onClick={() => canSelect && toggleStudent(studentKey)}
                                                        title={!canSelect ? disabledReason : ''}
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={() => canSelect && toggleStudent(studentKey)}
                                                            disabled={!canSelect}
                                                            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 mr-3 disabled:opacity-50"
                                                            onClick={(e) => e.stopPropagation()}
                                                        />
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <span className="font-semibold text-gray-800">{student.keystudentID}</span>
                                                                <span className="text-sm text-gray-600">({student.nickname})</span>
                                                                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">
                                                                    {student.classroom}
                                                                </span>
                                                            </div>
                                                            <div className="text-xs text-gray-500 mt-0.5">
                                                                วิชา: {student.subject_name}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                    เลือกแล้ว: {selectedStudents.size} คน {selectedStudents.size > 0 && '(ต้องอยู่ในช่วงชั้นเดียวกัน)'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Student Info Display (Auto-filled from selection) */}
                    {(selectedStudents.size > 0 || useCustomName) && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    รหัสนักเรียน
                                </label>
                                <div className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 text-gray-700">
                                    {useCustomName ? '-' :
                                        Array.from(selectedStudents).map(key => {
                                            const student = students.find(s => `${s.keystudentID}-${s.subject_name}` === key);
                                            return student?.keystudentID;
                                        }).filter(Boolean).join(', ') || '-'
                                    }
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    ชื่อนักเรียน
                                </label>
                                <div className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 text-gray-700">
                                    {useCustomName ? customStudentName :
                                        Array.from(selectedStudents).map(key => {
                                            const student = students.find(s => `${s.keystudentID}-${s.subject_name}` === key);
                                            return student?.nickname;
                                        }).filter(Boolean).join(', ') || '-'
                                    }
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    ระดับชั้น
                                </label>
                                <div className="w-full border border-gray-200 bg-white rounded-lg px-3 py-2 text-gray-700">
                                    {useCustomName ? (formData.level || '-') :
                                        [...new Set(Array.from(selectedStudents).map(key => {
                                            const student = students.find(s => `${s.keystudentID}-${s.subject_name}` === key);
                                            return student?.classroom;
                                        }).filter(Boolean))].join(', ') || '-'
                                    }
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Row 3: Subject (Auto-filled) & Teaching Date */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                วิชาที่สอน <span className="text-red-500">*</span>
                            </label>
                            <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-gray-700">
                                {formData.subject || 'เลือกนักเรียนเพื่อดึงวิชาอัตโนมัติ'}
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                ดึงมาจากนักเรียนที่เลือก
                            </p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                วันที่สอน <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                value={formData.teachingDate}
                                onChange={(e) => setFormData({ ...formData, teachingDate: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Row 4: Start Time, End Time & Duration (Auto-calculated) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                เวลาเริ่มคลาส
                            </label>
                            <input
                                type="time"
                                value={formData.startTime}
                                onChange={(e) => {
                                    const newStartTime = e.target.value;
                                    const newDuration = calculateDuration(newStartTime, formData.endTime);
                                    setFormData({
                                        ...formData,
                                        startTime: newStartTime,
                                        duration: newDuration
                                    });
                                }}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                เวลาจบคลาส
                            </label>
                            <input
                                type="time"
                                value={formData.endTime}
                                onChange={(e) => {
                                    const newEndTime = e.target.value;
                                    const newDuration = calculateDuration(formData.startTime, newEndTime);
                                    setFormData({
                                        ...formData,
                                        endTime: newEndTime,
                                        duration: newDuration
                                    });
                                }}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                ระยะเวลา
                            </label>
                            <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-gray-700">
                                {formData.duration || 'คำนวณอัตโนมัติ'}
                            </div>
                        </div>
                    </div>

                    {/* Row 5: Fee */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                แจ้งยอดค่าสอน (บาท) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                placeholder="กรุณากรอกเฉพาะตัวเลข"
                                value={formData.teachingFee}
                                onChange={(e) => setFormData({ ...formData, teachingFee: e.target.value })}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    {/* Row 6: Timeliness */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            เข้าเรียนตรงเวลาหรือไม่ <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={formData.timeliness}
                            onChange={(e) => setFormData({ ...formData, timeliness: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">-- เลือกสถานะ --</option>
                            <option value="ตรงเวลา">ตรงเวลา</option>
                            <option value="สาย">สาย</option>
                            <option value="ขาดเรียน">ขาดเรียน</option>
                            <option value="ลากิจ/ลาป่วย">ลากิจ/ลาป่วย</option>
                        </select>
                    </div>

                    {/* Row 7: Objectives */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            สอนอะไรไปบ้าง <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            placeholder="ระบุเนื้อหาที่สอน"
                            value={formData.objectives}
                            onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                            rows={3}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                    </div>

                    {/* Row 8: Feedback */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            ให้ feedback กับน้อง ว่าอะไร <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            placeholder="ระบุ feedback ให้กับนักเรียน"
                            value={formData.feedback}
                            onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
                            rows={3}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                    </div>

                    {/* Row 9: Document Needed */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            ครั้งถัดไปต้องการเอกสารหรือไม่
                        </label>
                        <textarea
                            placeholder="ระบุรายละเอียดเอกสาร (ถ้าไม่มีให้เว้นว่างไว้)"
                            value={formData.documentNeeded}
                            onChange={(e) => setFormData({ ...formData, documentNeeded: e.target.value })}
                            rows={2}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                    </div>

                    {/* Row 10: Makeup Class */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            มีนัดชดเชยหรือไม่
                        </label>
                        <textarea
                            placeholder="ระบุรายละเอียดนัดชดเชย (ถ้าไม่มีให้เว้นว่างไว้)"
                            value={formData.makeupClass}
                            onChange={(e) => setFormData({ ...formData, makeupClass: e.target.value })}
                            rows={2}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                    </div>

                    {/* Row 11: Additional Info */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            แจ้งเพิ่มเติม
                        </label>
                        <textarea
                            placeholder="ระบุข้อมูลเพิ่มเติม (ถ้าไม่มีให้เว้นว่างไว้)"
                            value={formData.additionalInfo}
                            onChange={(e) => setFormData({ ...formData, additionalInfo: e.target.value })}
                            rows={2}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-center pt-4">
                        <button
                            onClick={handleSubmit}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-3 rounded-full font-bold transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
                        >
                            บันทึกข้อมูล
                        </button>
                    </div>
                </div>
            </div>
        </div >
    );
}

// ---------------------------------------------------------------------------
// Availability Modal
// ---------------------------------------------------------------------------
function AvailabilityModal({
    isOpen,
    onClose,
    date,
    slots,
    onUpdateSlot,
    onAddSlot,
    onRemoveSlot,
    onSave
}: {
    isOpen: boolean,
    onClose: () => void,
    date: Date | null,
    slots: any[],
    onUpdateSlot: (slotId: string, field: string, value: string) => void,
    onAddSlot: () => void,
    onRemoveSlot: (slotId: string) => void,
    onSave: () => void
}) {
    if (!isOpen || !date) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-opacity">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all scale-100">
                {/* Header */}
                <div className="bg-pink-600 px-6 py-4 flex justify-between items-center">
                    <div className="text-white">
                        <h3 className="text-xl font-bold">จัดการเวลาที่สะดวก</h3>
                        <p className="text-pink-100 text-sm">
                            {date.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white/80 hover:text-white transition-colors text-3xl font-light"
                    >
                        ×
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 max-h-[70vh] overflow-y-auto">
                    {slots.length === 0 ? (
                        <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                            <LuCalendar className="text-4xl text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500">ยังไม่มีการเพิ่มเวลาสำหรับวันนี้</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {slots.map((slot, idx) => (
                                <div key={slot.originalIndex} className="bg-pink-50/50 border border-pink-100 rounded-2xl p-4 relative">
                                    <button
                                        onClick={() => onRemoveSlot(slot.originalIndex)}
                                        className="absolute -top-2 -right-2 w-8 h-8 flex items-center justify-center bg-white border border-pink-200 rounded-full text-red-500 hover:bg-red-500 hover:text-white transition-all shadow-sm z-10"
                                    >
                                        ×
                                    </button>

                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <label className="block text-[10px] font-bold text-pink-600 uppercase mb-1">เวลาเริ่ม</label>
                                            <TimeSelector
                                                value={slot.start_time}
                                                onChange={(val) => onUpdateSlot(slot.originalIndex, 'start_time', val)}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-pink-600 uppercase mb-1">เวลาสิ้นสุด</label>
                                            <TimeSelector
                                                value={slot.end_time}
                                                onChange={(val) => onUpdateSlot(slot.originalIndex, 'end_time', val)}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold text-pink-600 uppercase mb-1">โน้ตเพิ่มเติม</label>
                                        <textarea
                                            value={slot.note || ''}
                                            onChange={(e) => onUpdateSlot(slot.originalIndex, 'note', e.target.value)}
                                            placeholder="เช่น สอนวิชาอะไร, สอนที่ไหน..."
                                            className="w-full bg-white border border-pink-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 min-h-[80px] transition-all resize-none"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <button
                        onClick={onAddSlot}
                        className="w-full mt-4 py-3 border-2 border-dashed border-pink-300 rounded-2xl text-pink-600 font-bold hover:bg-pink-50 transition-all flex items-center justify-center gap-2"
                    >
                        + เพิ่มเวลาเรียน
                    </button>
                </div>

                {/* Footer */}
                <div className="p-6 bg-gray-50 flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 py-3 border border-gray-300 rounded-xl font-bold text-gray-600 hover:bg-white transition-all"
                    >
                        ยกเลิก
                    </button>
                    <button
                        onClick={() => {
                            onSave();
                            onClose();
                        }}
                        className="flex-1 py-3 bg-pink-600 text-white rounded-xl font-bold hover:bg-pink-700 shadow-lg shadow-pink-200 transition-all active:scale-95"
                    >
                        บันทึกข้อมูล
                    </button>
                </div>
            </div>
        </div>
    );
}
