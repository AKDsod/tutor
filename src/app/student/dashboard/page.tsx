"use client";
import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { LuUser, LuCalendar, LuBookOpen, LuLogOut, LuSearch, LuChevronLeft, LuChevronRight, LuList, LuPenTool } from 'react-icons/lu';

// ----------------------------------------------------------------
// Utility Functions & Components
// ----------------------------------------------------------------

const fetchPriceFromAPI = async (classroom: string, group: string, continuity: string, purpose: string) => {
    try {
        const res = await fetch("/api/server3", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ classroom, groupType: group, continuity, purpose }),
        });
        if (!res.ok) return 0;
        const data = await res.json();
        return data.price || 0;
    } catch (e) {
        return 0;
    }
};

const addHoursToTime = (timeStr: string, hours: number) => {
    if (!timeStr || timeStr === '??:??') return '??:??';
    // Handle both : and . as separators (e.g., "18:00" or "18.00")
    const cleanTime = timeStr.replace('.', ':');
    const [h, m] = cleanTime.split(':').map(Number);
    if (isNaN(h) || isNaN(m)) return timeStr;
    const totalMinutes = h * 60 + m + (hours * 60);
    const newH = Math.floor(totalMinutes / 60) % 24;
    const newM = Math.floor(totalMinutes % 60);
    return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
};

const calculateProjectedSchedule = (startDate: string, selectedDays: string[], dayTimes: Record<string, string>, dayDurations: Record<string, string>, totalHours: number) => {
    if (!startDate || selectedDays.length === 0 || totalHours <= 0) return [];

    let schedule: string[] = [];
    let current = new Date(startDate);
    let hoursRemaining = totalHours;

    const dayMap: { [key: string]: number } = { 'อาทิตย์': 0, 'จันทร์': 1, 'อังคาร': 2, 'พุธ': 3, 'พฤหัสบดี': 4, 'ศุกร์': 5, 'เสาร์': 6 };

    let iterations = 0;
    while (hoursRemaining > 0 && iterations < 100) {
        const dayName = Object.keys(dayMap).find(key => dayMap[key] === current.getDay());
        if (dayName && selectedDays.includes(dayName)) {
            const time = dayTimes[dayName] || '??:??';
            const durationStr = dayDurations[dayName] || '1 ชม.';
            const durationMatch = durationStr.match(/([\d\.]+)/);
            const duration = durationMatch ? parseFloat(durationMatch[1]) : 1;

            const endTime = addHoursToTime(time, duration);
            schedule.push(`${current.toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} (${time}-${endTime}, ${duration} ชม.)`);
            hoursRemaining -= duration;
        }
        current.setDate(current.getDate() + 1);
        iterations++;
    }
    return schedule;
};

const calculateAgeDetail = (birthdayStr: string) => {
    if (!birthdayStr) return { years: 0, months: 0, days: 0 };
    const birth = new Date(birthdayStr);
    const today = new Date();
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();
    if (days < 0) {
        const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        days += prevMonth.getDate();
        months -= 1;
    }
    if (months < 0) {
        months += 12;
        years -= 1;
    }
    if (years < 0) return { years: 0, months: 0, days: 0 };
    return { years, months, days };
};

const generateAllClassEvents = (subjects: any[]) => {
    console.log('🔍 generateAllClassEvents called with subjects:', subjects);
    let allEvents: any[] = [];
    subjects.forEach((subj, idx) => {
        console.log(`📚 Processing subject ${idx + 1}:`, {
            name: subj.subject_name,
            start_date: subj.start_date,
            schedule: subj.schedule,
            continuity: subj.continuity,
            totalHours: subj.totalHours,
            time: subj.time
        });

        if (!subj.start_date || !subj.schedule) {
            console.log(`⚠️ Skipping subject ${idx + 1}: missing start_date or schedule`);
            return;
        }

        // Determine total hours
        let totalHours = 0;
        if (subj.continuity === 'ครึ่งเทอม') totalHours = 12;
        else if (subj.continuity === 'เต็มเทอม') totalHours = 24;
        else totalHours = parseFloat(subj.totalHours) || 0;

        console.log(`⏱️ Calculated totalHours for ${subj.subject_name}:`, totalHours);

        if (totalHours <= 0) {
            console.log(`⚠️ Skipping subject ${idx + 1}: totalHours is 0 or negative`);
            return;
        }

        // Parse time and duration (handle serialized map)
        let timeMap: Record<string, string> = {};
        let durationMap: Record<string, number> = {};

        const isSerialized = subj.time && (subj.time.includes(';') || ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'].some((d: string) => subj.time.startsWith(d)));

        if (isSerialized) {
            console.log(`📝 Parsing serialized time for ${subj.subject_name}:`, subj.time);
            // Serialized format: "จันทร์:16:00|2;พุธ:14:00|1.5"
            subj.time.split(';').forEach((part: string) => {
                const firstColon = part.indexOf(':');
                if (firstColon > -1) {
                    const day = part.substring(0, firstColon);
                    const rest = part.substring(firstColon + 1);
                    const [time, dur] = rest.split('|');
                    timeMap[day] = time;
                    if (dur) durationMap[day] = parseFloat(dur);
                }
            });
            console.log('  timeMap:', timeMap);
            console.log('  durationMap:', durationMap);
        }

        // Default duration if not in map
        const defaultDurationMatch = subj.duration ? subj.duration.match(/([\d\.]+)/) : null;
        const defaultDuration = defaultDurationMatch ? parseFloat(defaultDurationMatch[1]) : 1;

        // Generate dates
        let current = new Date(subj.start_date);
        let hoursRemaining = totalHours;
        let iterations = 0;

        const dayMap: { [key: string]: number } = {
            'อาทิตย์': 0, 'จันทร์': 1, 'อังคาร': 2, 'พุธ': 3, 'พฤหัสบดี': 4, 'ศุกร์': 5, 'เสาร์': 6,
            'Sunday': 0, 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5, 'Saturday': 6
        };
        const days = typeof subj.schedule === 'string' ? subj.schedule.split(',').map((d: string) => d.trim()) : [];
        const targetDays = days.map((d: string) => dayMap[d]).filter((d: number) => d !== undefined);

        console.log(`📅 Schedule parsing for ${subj.subject_name}:`, {
            rawSchedule: subj.schedule,
            parsedDays: days,
            targetDays: targetDays
        });

        let eventsGenerated = 0;
        while (hoursRemaining > 0 && iterations < 100) {
            const currentDayIdx = current.getDay();
            if (targetDays.includes(currentDayIdx)) {
                const dayName = Object.keys(dayMap).find(key => dayMap[key] === currentDayIdx);
                let eventTime = subj.time;
                let eventDuration = defaultDuration;

                // If we have a time map, use it
                if (dayName) {
                    if (timeMap[dayName]) eventTime = timeMap[dayName];
                    if (durationMap[dayName]) eventDuration = durationMap[dayName];
                }

                allEvents.push({
                    date: new Date(current),
                    subject_name: subj.subject_name,
                    tutor_name: subj.tutor_name,
                    time: eventTime,
                    duration: eventDuration,
                    zoom_link: subj.zoom_link,
                    payment_status: subj.payment_status,
                    start_date: subj.start_date,
                    continuity: subj.continuity,
                    group_type: subj.group_type,
                    course_type: subj.course_type,
                    schedule: subj.schedule
                });
                eventsGenerated++;
                hoursRemaining -= eventDuration;
            }
            current.setDate(current.getDate() + 1);
            iterations++;
        }
        console.log(`✅ Generated ${eventsGenerated} events for ${subj.subject_name}`);
    });
    console.log(`🎯 Total events generated: ${allEvents.length}`);
    return allEvents.sort((a, b) => a.date.getTime() - b.date.getTime());
};

function Input({ label, name, value, onChange, type = "text", required = false, placeholder = "", disabled = false }: any) {
    return (
        <div>
            <label className="block text-gray-700 font-medium mb-1">{label} {required && <span className="text-red-500">*</span>}</label>
            <input name={name} type={type} value={value || ""} onChange={onChange} placeholder={placeholder} required={required} disabled={disabled} className={`w-full border rounded-lg px-3 py-2 ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`} />
        </div>
    );
}

function Select({ label, name, value, onChange, options = [] }: any) {
    return (
        <div>
            <label className="block text-gray-700 font-medium mb-1">{label}</label>
            <select name={name} value={value || ""} onChange={onChange} className="w-full border rounded-lg px-3 py-2">
                <option value="">เลือก{label}</option>
                {options.map((opt: string, i: number) => <option key={i} value={opt}>{opt}</option>)}
            </select>
        </div>
    );
}

// ----------------------------------------------------------------
// Main Page Component
// ----------------------------------------------------------------

export default function StudentDashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [activeTab, setActiveTab] = useState('schedule');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('student_user');
        if (!storedUser) {
            router.push('/student/login');
        } else {
            setUser(JSON.parse(storedUser));
            setLoading(false);
        }
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('student_user');
        router.push('/student/login');
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Navbar */}
            <nav className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <LuBookOpen className="text-pink-600 text-xl" />
                    <span className="font-bold text-lg text-gray-800">Student Portal</span>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600 hidden sm:inline">สวัสดี, {user.fullname}</span>
                    <button onClick={handleLogout} className="text-red-500 hover:text-red-700 flex items-center gap-1 text-sm">
                        <LuLogOut /> <span className="hidden sm:inline">ออกจากระบบ</span>
                    </button>
                </div>
            </nav>

            <div className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 flex flex-col md:flex-row gap-6">
                {/* Sidebar */}
                <aside className="w-full md:w-64 bg-white rounded-lg shadow-sm p-4 h-fit">
                    <div className="space-y-1">
                        {/* <button onClick={() => setActiveTab('profile')} className={`w-full text-left px-4 py-2 rounded-md flex items-center gap-2 ${activeTab === 'profile' ? 'bg-pink-50 text-pink-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                            <LuUser /> ข้อมูลส่วนตัว
                        </button>
                        <button onClick={() => setActiveTab('booking')} className={`w-full text-left px-4 py-2 rounded-md flex items-center gap-2 ${activeTab === 'booking' ? 'bg-pink-50 text-pink-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                            <LuSearch /> จองเวลาเรียน
                        </button> */}
                        <button onClick={() => router.push('/student/apply')} className="w-full text-left px-4 py-2 rounded-md flex items-center gap-2  'text-gray-600 hover:bg-gray-50' ">
                            <LuUser /> ข้อมูลส่วนตัว & จองเวลาเรียน
                        </button>

                        <button onClick={() => setActiveTab('schedule')} className={`w-full text-left px-4 py-2 rounded-md flex items-center gap-2 ${activeTab === 'schedule' ? 'bg-pink-50 text-pink-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                            <LuCalendar /> ตารางเรียนของฉัน
                        </button>

                        {/* <div className="pt-2 mt-2 border-t border-gray-100">
                            <button onClick={() => router.push('/student/apply')} className="w-full text-left px-4 py-2 rounded-md flex items-center gap-2 text-pink-600 hover:bg-pink-50 hover:text-pink-700 font-medium transition-colors">
                                <LuPenTool /> สมัครเรียนเพิ่ม
                            </button>
                        </div> */}
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 bg-white rounded-lg shadow-sm p-6">
                    {activeTab === 'schedule' && <MyScheduleTab user={user} />}
                    {activeTab === 'booking' && <BookingTab user={user} setActiveTab={setActiveTab} />}
                    {activeTab === 'profile' && <ProfileTab user={user} setUser={setUser} />}
                </main>
            </div>
        </div>
    );
}

// ----------------------------------------------------------------
// Tabs
// ----------------------------------------------------------------

function MyScheduleTab({ user }: { user: any }) {
    const [schedule, setSchedule] = useState<any[]>([]);
    const [events, setEvents] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'list' | 'week' | 'month'>('week');
    const [currentDate, setCurrentDate] = useState<Date | null>(null);

    // Initialize currentDate on client-side only
    useEffect(() => {
        setCurrentDate(new Date());
    }, []);

    useEffect(() => {
        const fetchSchedule = async () => {
            try {
                const res = await fetch(`/api/student/schedule?id=${user.keystudentID}`);
                const data = await res.json();
                if (data.ok) {
                    // Show all subjects, let UI handle paid/unpaid status
                    const allSchedule = data.schedule || [];
                    setSchedule(allSchedule);
                    setEvents(generateAllClassEvents(allSchedule));
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        fetchSchedule();
    }, [user.keystudentID]);

    const changeDate = (amount: number) => {
        const newDate = new Date(currentDate);
        if (viewMode === 'week') {
            newDate.setDate(newDate.getDate() + (amount * 7));
        } else if (viewMode === 'month') {
            newDate.setMonth(newDate.getMonth() + amount);
        }
        setCurrentDate(newDate);
    };

    const isSameDay = (d1: Date, d2: Date) => {
        return d1.getDate() === d2.getDate() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getFullYear() === d2.getFullYear();
    };

    const renderWeekView = () => {
        const startOfWeek = new Date(currentDate);
        if (!currentDate) return <div className="text-center p-4">กำลังโหลด...</div>;
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay()); // Start on Sunday

        const days = [];
        for (let i = 0; i < 7; i++) {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            days.push(day);
        }

        return (
            <div className="grid grid-cols-7 gap-2 min-w-[800px]">
                {days.map((day, idx) => {
                    // Filter to show only paid events
                    const dayEvents = events.filter(e => isSameDay(e.date, day) && e.payment_status === 'paid');
                    const isToday = isSameDay(day, new Date());
                    return (
                        <div key={idx} className={`border rounded-lg p-2 min-h-[150px] ${isToday ? 'bg-pink-50 border-pink-300' : 'bg-white'}`}>
                            <div className={`text-center font-bold mb-2 ${isToday ? 'text-pink-600' : 'text-gray-700'}`}>
                                {day.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric' })}
                            </div>
                            <div className="space-y-2">
                                {dayEvents.map((ev, evIdx) => (
                                    <div key={evIdx} className="bg-green-50 border border-l-4 border-l-green-500 rounded p-1 text-xs shadow-sm">
                                        <div className="font-bold truncate text-green-800">{ev.subject_name}</div>
                                        <div className="text-gray-500">{ev.time}-{addHoursToTime(ev.time, ev.duration)} ({ev.duration} ชม.)</div>
                                        {ev.zoom_link && <a href={ev.zoom_link} target="_blank" className="text-blue-500 hover:underline">Zoom</a>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderMonthView = () => {
        if (!currentDate) return <div className="text-center p-4">กำลังโหลด...</div>;
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);

        const startDay = firstDay.getDay(); // 0-6
        const totalDays = lastDay.getDate();

        // Filter events to show only paid subjects
        const paidEvents = events.filter(e => e.payment_status === 'paid');

        const days = [];
        // Padding for previous month
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`pad-${i}`} className="bg-gray-50 border min-h-[100px]"></div>);
        }

        // Days of month
        for (let i = 1; i <= totalDays; i++) {
            const day = new Date(year, month, i);
            // Filter to show only paid events for this day
            const dayEvents = paidEvents.filter(e => isSameDay(e.date, day));
            const isToday = isSameDay(day, new Date());

            days.push(
                <div key={i} className={`border p-2 min-h-[100px] relative ${isToday ? 'bg-green-50 border-green-300' : 'bg-white'}`}>
                    <div className={`font-bold text-sm mb-1 ${isToday ? 'text-green-600' : 'text-gray-700'}`}>{i}</div>
                    <div className="space-y-1">
                        {dayEvents.map((ev: any, evIdx: number) => (
                            // <div key={evIdx} className="bg-green-100 text-green-800 rounded px-1 py-0.5 text-[10px] truncate" title={`${ev.subject_name} (${ev.time}-${addHoursToTime(ev.time, ev.duration)})`}>
                            //     {ev.time}-{addHoursToTime(ev.time, ev.duration)} {ev.subject_name}
                            // </div>
                            <div key={evIdx} className="bg-green-50 border border-l-4 border-l-green-500 rounded p-1 text-xs shadow-sm">
                                <div className="font-bold truncate text-green-800">{ev.subject_name}</div>
                                <div className="text-gray-500">{ev.time}-{addHoursToTime(ev.time, ev.duration)} </div>
                                <div className="text-gray-500">({ev.duration} ชม.)</div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        return (
            <div className="grid grid-cols-7 gap-0 border rounded-lg overflow-hidden">
                {['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'].map(d => (
                    <div key={d} className="bg-gray-100 text-center py-2 font-bold text-gray-600 border-b">{d}</div>
                ))}
                {days}
            </div>
        );
    };

    if (loading) return <div>Loading schedule...</div>;

    return (
        <div className="space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-lg shadow-sm border">
                <h2 className="text-xl font-bold flex items-center gap-2">
                    📅 ตารางเรียน
                    <span className="text-sm font-normal text-gray-500">
                        ({currentDate?.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' }) || 'กำลังโหลด...'})
                    </span>
                </h2>

                <div className="flex items-center gap-2">
                    <div className="flex bg-gray-100 rounded-lg p-1">
                        <button onClick={() => setViewMode('list')} className={`px-3 py-1 rounded-md text-sm transition ${viewMode === 'list' ? 'bg-white shadow text-pink-600 font-bold' : 'text-gray-600'}`}><LuList className="inline mr-1" /> รายการ</button>
                        <button onClick={() => setViewMode('week')} className={`px-3 py-1 rounded-md text-sm transition ${viewMode === 'week' ? 'bg-white shadow text-pink-600 font-bold' : 'text-gray-600'}`}><LuCalendar className="inline mr-1" /> รายสัปดาห์</button>
                        <button onClick={() => setViewMode('month')} className={`px-3 py-1 rounded-md text-sm transition ${viewMode === 'month' ? 'bg-white shadow text-pink-600 font-bold' : 'text-gray-600'}`}><LuCalendar className="inline mr-1" /> รายเดือน</button>
                    </div>

                    {viewMode !== 'list' && (
                        <div className="flex gap-1">
                            <button onClick={() => changeDate(-1)} className="p-2 hover:bg-gray-100 rounded-full"><LuChevronLeft /></button>
                            <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1 text-sm hover:bg-gray-100 rounded border">วันนี้</button>
                            <button onClick={() => changeDate(1)} className="p-2 hover:bg-gray-100 rounded-full"><LuChevronRight /></button>
                        </div>
                    )}
                </div>
            </div>

            {viewMode === 'list' && (
                <div className="space-y-4">
                    {schedule.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">ยังไม่มีตารางเรียน</p>
                    ) : (
                        <div className="grid gap-4">
                            {schedule.map((item, idx) => {
                                const isPaid = item.payment_status === 'paid';
                                return (
                                    <div key={idx} className={`border p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${isPaid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                                        <div>
                                            <h3 className={`font-bold text-lg ${isPaid ? 'text-green-800' : 'text-red-800'}`}>{item.subject_name} ({item.tutor_name})</h3>
                                            <p className="text-sm text-gray-500">ชั่วโมงเรียน: {item.totalHours}</p>
                                            <p className="text-sm text-gray-600">วันที่เลือกเรียน: {item.schedule}</p>
                                            <p className="text-sm text-gray-500">รูปแบบ: {item.group_type} | {item.course_type}</p>
                                            <p className="text-sm text-gray-500">คอร์ส: {item.continuity || '-'}</p>
                                            <p className="text-sm text-gray-500">วันเริ่มเรียน: {item.start_date ? new Date(item.start_date).toLocaleDateString('th-TH') : '-'}</p>
                                        </div>
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            <span className={`px-2 py-1 rounded text-xs ${isPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {isPaid ? '✓ ชำระแล้ว' : '✗ รอชำระเงิน'}
                                            </span>
                                            {isPaid && (
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${Number(item.remaining_hours) <= 2 ? 'bg-orange-100 text-orange-700 animate-pulse' : 'bg-blue-100 text-blue-700'}`}>
                                                    ⏳ คงเหลือ: {item.remaining_hours} ชม.
                                                </span>
                                            )}
                                        </div>
                                        {item.zoom_link && isPaid && (
                                            <a href={item.zoom_link} target="_blank" rel="noreferrer" className="block mt-2 text-blue-600 hover:underline text-sm">
                                                เข้าห้องเรียน Online
                                            </a>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {viewMode === 'week' && (
                <div className="overflow-x-auto">
                    {renderWeekView()}
                </div>
            )}

            {viewMode === 'month' && (
                <div>
                    {renderMonthView()}
                </div>
            )}
        </div>
    );
}

function BookingTab({ user, setActiveTab }: { user: any, setActiveTab: (tab: string) => void }) {
    const [tutors, setTutors] = useState<any[]>([]);
    const [bookingType, setBookingType] = useState('short');
    const [projectedSchedule, setProjectedSchedule] = useState<string[]>([]);
    const [addedSubjects, setAddedSubjects] = useState<any[]>([]);
    const [form, setForm] = useState({
        subject_name: '',
        tutor_name: '',
        purpose: 'เพิ่มเกรด',
        groupType: 'เดี่ยว',
        course_type: 'ออนไลน์',
        classroom: user.classroom || 'มัธยมต้น',
        totalHours: 0,
        selectedDays: [] as string[],
        dayTimes: {} as Record<string, string>,
        dayDurations: {} as Record<string, string>,
        startDate: '',
        equipment: 'ไม่มี',
        extra: ''
    });

    // Calendar State
    const [viewMode, setViewMode] = useState<'list' | 'week' | 'month'>('week');
    const [currentDate, setCurrentDate] = useState<Date | null>(null);
    const [previewEvents, setPreviewEvents] = useState<any[]>([]);

    // Initialize currentDate on client-side only
    useEffect(() => {
        setCurrentDate(new Date());
    }, []);

    useEffect(() => {
        const fetchTutors = async () => {
            try {
                const res = await fetch('/api/student/tutors');
                const data = await res.json();
                if (data.success) setTutors(data.tutors);
            } catch (error) {
                console.error("Failed to fetch tutors", error);
            }
        };
        fetchTutors();
    }, []);

    // Calculate Schedule Effect (List View)
    useEffect(() => {
        let hoursForCalc = 0;
        if (bookingType === 'short') hoursForCalc = form.totalHours;
        else if (bookingType === 'half') hoursForCalc = 12;
        else if (bookingType === 'full') hoursForCalc = 24;

        if (form.startDate && form.selectedDays.length > 0 && hoursForCalc > 0) {
            const schedule = calculateProjectedSchedule(form.startDate, form.selectedDays, form.dayTimes, form.dayDurations, hoursForCalc);
            setProjectedSchedule(schedule);
        } else {
            setProjectedSchedule([]);
        }
    }, [bookingType, form.totalHours, form.startDate, form.selectedDays, form.dayTimes, form.dayDurations]);

    // Generate Preview Events Effect (Calendar View)
    useEffect(() => {
        const addedEvents = generateAllClassEvents(addedSubjects);
        let currentFormEvents: any[] = [];
        let hoursForCalc = 0;
        if (bookingType === 'short') hoursForCalc = form.totalHours;
        else if (bookingType === 'half') hoursForCalc = 12;
        else if (bookingType === 'full') hoursForCalc = 24;

        if (form.startDate && form.selectedDays.length > 0 && hoursForCalc > 0 && form.subject_name) {
            const serializedTime = Object.entries(form.dayTimes)
                .map(([day, time]) => {
                    const dur = form.dayDurations[day] ? form.dayDurations[day].replace(' ชม.', '') : '1';
                    return `${day}:${time}|${dur}`;
                })
                .join(';');

            const tempSubject = {
                subject_name: form.subject_name + " (กำลังเลือก)",
                tutor_name: form.tutor_name,
                start_date: form.startDate,
                schedule: form.selectedDays.join(','),
                time: serializedTime,
                duration: '1 ชม.',
                totalHours: form.totalHours,
                continuity: bookingType === 'short' ? 'คอร์สสั้น' : (bookingType === 'half' ? 'ครึ่งเทอม' : 'เต็มเทอม'),
                payment_status: 'pending'
            };
            currentFormEvents = generateAllClassEvents([tempSubject]);
        }

        const all = [...addedEvents, ...currentFormEvents].sort((a, b) => a.date.getTime() - b.date.getTime());
        setPreviewEvents(all);
    }, [addedSubjects, form, bookingType]);

    const toggleDay = (day: string) => {
        setForm(prev => {
            const newSelectedDays = prev.selectedDays.includes(day)
                ? prev.selectedDays.filter(d => d !== day)
                : [...prev.selectedDays, day];

            const newDayTimes = { ...prev.dayTimes };
            const newDayDurations = { ...prev.dayDurations };

            if (!newSelectedDays.includes(day)) {
                delete newDayTimes[day];
                delete newDayDurations[day];
            } else if (!prev.selectedDays.includes(day)) {
                newDayDurations[day] = '1 ชม.';
            }

            return {
                ...prev,
                selectedDays: newSelectedDays,
                dayTimes: newDayTimes,
                dayDurations: newDayDurations
            };
        });
    };

    const setTimeForDay = (day: string, time: string) => {
        setForm(prev => ({ ...prev, dayTimes: { ...prev.dayTimes, [day]: time } }));
    };

    const setDurationForDay = (day: string, duration: string) => {
        setForm(prev => ({ ...prev, dayDurations: { ...prev.dayDurations, [day]: duration } }));
    };

    const addSubject = async () => {
        const missingTimes = form.selectedDays.filter(day => !form.dayTimes[day]);
        if (missingTimes.length > 0) {
            alert(`กรุณาระบุเวลาเรียนสำหรับ: ${missingTimes.join(', ')}`);
            return;
        }

        if (!form.subject_name || !form.tutor_name || !form.startDate || form.selectedDays.length === 0) {
            alert("กรุณากรอกข้อมูลให้ครบถ้วน (วิชา, ติวเตอร์, วันเริ่มเรียน, วันที่เรียน)");
            return;
        }

        let price = 0;
        let finalTotalHours = form.totalHours;
        if (bookingType === 'half') finalTotalHours = 12;
        else if (bookingType === 'full') finalTotalHours = 24;

        try {
            const basePrice = await fetchPriceFromAPI(form.classroom, form.groupType, bookingType === 'short' ? 'คอร์สสั้น' : (bookingType === 'half' ? 'ครึ่งเทอม' : 'เต็มเทอม'), form.purpose);
            if (bookingType === 'short') price = basePrice * form.totalHours;
            else price = basePrice;
        } catch (e) {
            console.error("Price calc error", e);
        }

        const serializedTime = Object.entries(form.dayTimes)
            .map(([day, time]) => {
                const dur = form.dayDurations[day] ? form.dayDurations[day].replace(' ชม.', '') : '1';
                return `${day}:${time}|${dur}`;
            })
            .join(';');

        const newSubject = {
            subject_name: form.subject_name,
            tutor_name: form.tutor_name,
            purpose: form.purpose,
            group_type: form.groupType,
            course_type: form.course_type,
            continuity: bookingType === 'short' ? 'คอร์สสั้น' : (bookingType === 'half' ? 'ครึ่งเทอม' : 'เต็มเทอม'),
            start_date: form.startDate,
            schedule: form.selectedDays.join(','),
            time: serializedTime,
            duration: '1 ชม.',
            totalHours: finalTotalHours,
            equipment: form.equipment,
            extra: form.extra,
            price: price,
            displaySchedule: projectedSchedule
        };

        setAddedSubjects([...addedSubjects, newSubject]);

        setForm({
            ...form,
            subject_name: '',
            tutor_name: '',
            selectedDays: [],
            dayTimes: {},
            dayDurations: {},
            startDate: '',
            totalHours: 0
        });
        setProjectedSchedule([]);
        alert("✅ เพิ่มวิชาเรียบร้อยแล้ว");
    };

    const removeSubject = (index: number) => {
        setAddedSubjects(addedSubjects.filter((_, i) => i !== index));
    };

    const submitBooking = async () => {
        const requiredFields = ['fullname', 'nickname', 'phone', 'lineid', 'parent_name', 'parent_phone'];
        const missingFields = requiredFields.filter(field => !user[field]);

        if (missingFields.length > 0) {
            alert("⚠️ กรุณากรอกข้อมูลส่วนตัวให้ครบถ้วนก่อนจองคอร์สเรียน\n(ชื่อ-สกุล, ชื่อเล่น, เบอร์โทร, Line ID, ข้อมูลผู้ปกครอง)");
            setActiveTab('profile');
            return;
        }

        if (addedSubjects.length === 0) {
            alert("กรุณาเพิ่มวิชาอย่างน้อย 1 วิชา");
            return;
        }

        const totalFee = addedSubjects.reduce((sum, subj) => sum + subj.price, 0);

        const payload = {
            ...user,
            subjects: addedSubjects,
            total_fee: totalFee
        };

        try {
            const res = await fetch("/api/server3", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const result = await res.json();
            if (result.success) {
                alert("✅ จองเวลาเรียนสำเร็จ!");
                setAddedSubjects([]);
            } else {
                alert("❌ เกิดข้อผิดพลาด: " + result.message);
            }
        } catch (err) {
            alert("⚠️ ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้");
        }
    };

    const changeDate = (amount: number) => {
        const newDate = new Date(currentDate);
        if (viewMode === 'week') {
            newDate.setDate(newDate.getDate() + (amount * 7));
        } else if (viewMode === 'month') {
            newDate.setMonth(newDate.getMonth() + amount);
        }
        setCurrentDate(newDate);
    };

    const isSameDay = (d1: Date, d2: Date) => {
        return d1.getDate() === d2.getDate() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getFullYear() === d2.getFullYear();
    };

    const renderWeekView = () => {
        if (!currentDate) return <div className="text-center p-4">กำลังโหลด...</div>;
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

        const days = [];
        for (let i = 0; i < 7; i++) {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            days.push(day);
        }

        return (
            <div className="grid grid-cols-7 gap-2 min-w-[800px]">
                {days.map((day, idx) => {
                    const dayEvents = previewEvents.filter(e => isSameDay(e.date, day));
                    const isToday = isSameDay(day, new Date());
                    return (
                        <div key={idx} className={`border rounded-lg p-2 min-h-[150px] ${isToday ? 'bg-pink-50 border-pink-300' : 'bg-white'}`}>
                            <div className={`text-center font-bold mb-2 ${isToday ? 'text-pink-600' : 'text-gray-700'}`}>
                                {day.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric' })}
                            </div>
                            <div className="space-y-2">
                                {dayEvents.map((ev: any, evIdx: number) => (
                                    <div key={evIdx} className={`border border-l-4 rounded p-1 text-xs shadow-sm ${ev.subject_name.includes('(กำลังเลือก)') ? 'bg-yellow-50 border-l-yellow-500 border-yellow-200' : 'bg-white border-l-pink-500'}`}>
                                        <div className="font-bold truncate">{ev.subject_name}</div>
                                        <div className="text-gray-500">{ev.time}-{addHoursToTime(ev.time, ev.duration)} ({ev.duration} ชม.)</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderMonthView = () => {
        if (!currentDate) return <div className="text-center p-4">กำลังโหลด...</div>;
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDay = firstDay.getDay();
        const totalDays = lastDay.getDate();
        const days = [];
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`pad-${i}`} className="bg-gray-50 border min-h-[100px]"></div>);
        }
        for (let i = 1; i <= totalDays; i++) {
            const day = new Date(year, month, i);
            const dayEvents = previewEvents.filter(e => isSameDay(e.date, day));
            const isToday = isSameDay(day, new Date());
            days.push(
                <div key={i} className={`border p-2 min-h-[100px] relative ${isToday ? 'bg-pink-50 border-pink-300' : 'bg-white'}`}>
                    <div className={`font-bold text-sm mb-1 ${isToday ? 'text-pink-600' : 'text-gray-700'}`}>{i}</div>
                    <div className="space-y-1">
                        {dayEvents.map((ev: any, evIdx: number) => (
                            <div key={evIdx} className="bg-green-50 border border-l-4 border-l-green-500 rounded p-1 text-xs shadow-sm">
                                <div className="font-bold truncate text-green-800">{ev.subject_name}</div>
                                <div className="text-gray-500">{ev.time}-{addHoursToTime(ev.time, ev.duration)} </div>
                                <div className="text-gray-500">({ev.duration} ชม.)</div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        return (
            <div className="grid grid-cols-7 gap-0 border rounded-lg overflow-hidden">
                {['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'].map(d => (
                    <div key={d} className="bg-gray-100 text-center py-2 font-bold text-gray-600 border-b">{d}</div>
                ))}
                {days}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-yellow-700">📘 ข้อมูลการสมัครเรียน</h2>

            {/* Form Section */}
            <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* Tutor Selection First */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">พี่ติวเตอร์ที่ต้องการ *</label>
                        <select className="w-full border rounded-lg px-3 py-2" value={form.tutor_name} onChange={(e) => {
                            const selectedTutor = tutors.find(t => t.full_name === e.target.value);
                            setForm({ ...form, tutor_name: e.target.value, subject_name: '' });
                        }}>
                            <option value="">-- เลือกติวเตอร์ --</option>
                            {tutors.map(t => <option key={t.id} value={t.full_name}>{t.full_name} ({t.nickname})</option>)}
                        </select>
                    </div>

                    {/* Subject Selection */}
                    <div>
                        <label className="block text-gray-700 font-medium mb-1">ชื่อวิชา *</label>
                        <select
                            className="w-full border rounded-lg px-3 py-2"
                            value={form.subject_name}
                            onChange={(e) => setForm({ ...form, subject_name: e.target.value })}
                            disabled={!form.tutor_name}
                        >
                            <option value="">-- เลือกวิชา --</option>
                            {(() => {
                                const selectedTutor = tutors.find(t => t.full_name === form.tutor_name);
                                if (selectedTutor && selectedTutor.subjects_taught) {
                                    try {
                                        const subjects = typeof selectedTutor.subjects_taught === 'string'
                                            ? JSON.parse(selectedTutor.subjects_taught)
                                            : selectedTutor.subjects_taught;
                                        if (Array.isArray(subjects)) {
                                            return subjects.map((s: string, i: number) => <option key={i} value={s}>{s}</option>);
                                        }
                                    } catch (e) {
                                        console.error("Error parsing subjects", e);
                                    }
                                }
                                return <option value="" disabled>ไม่มีวิชาที่สอน</option>;
                            })()}
                        </select>
                    </div>

                    {/* Booking Type */}
                    <div className="md:col-span-2">
                        <label className="block text-gray-700 font-medium mb-2">รูปแบบคอร์ส</label>
                        <div className="flex gap-2 p-1 bg-white rounded-lg border">
                            <button onClick={() => setBookingType('short')} className={`flex-1 py-2 rounded-md text-sm font-medium transition ${bookingType === 'short' ? 'bg-yellow-500 text-white shadow' : 'text-gray-600 hover:bg-gray-100'}`}>คอร์สสั้น (Hourly)</button>
                            <button onClick={() => setBookingType('half')} className={`flex-1 py-2 rounded-md text-sm font-medium transition ${bookingType === 'half' ? 'bg-yellow-500 text-white shadow' : 'text-gray-600 hover:bg-gray-100'}`}>ครึ่งเทอม (12 ชม.)</button>
                            <button onClick={() => setBookingType('full')} className={`flex-1 py-2 rounded-md text-sm font-medium transition ${bookingType === 'full' ? 'bg-yellow-500 text-white shadow' : 'text-gray-600 hover:bg-gray-100'}`}>เต็มเทอม (24 ชม.)</button>
                        </div>
                    </div>

                    <Select label="วัตถุประสงค์การเรียน" name="purpose" value={form.purpose} onChange={(e: any) => setForm({ ...form, purpose: e.target.value })} options={["เพิ่มเกรด", "สอบเข้า", "ติวเสริม", "ติวเร่งด่วนก่อนสอบ"]} />
                    <Select label="ลักษณะกลุ่มเรียน" name="groupType" value={form.groupType} onChange={(e: any) => setForm({ ...form, groupType: e.target.value })} options={["เดี่ยว", "กลุ่มเล็ก", "กลุ่มใหญ่"]} />

                    {bookingType === 'short' && (
                        <Input label="จำนวนชั่วโมงรวม" name="totalHours" type="number" value={form.totalHours || ''} onChange={(e: any) => setForm({ ...form, totalHours: parseFloat(e.target.value) })} placeholder="ระบุจำนวนชั่วโมง" />
                    )}

                    <Input label="วันเริ่มเรียน" name="startDate" type="date" value={form.startDate} onChange={(e: any) => setForm({ ...form, startDate: e.target.value })} />

                    <div className="md:col-span-2">
                        <label className="block text-gray-700 font-medium mb-2">ตารางเรียน (เลือกวันและเวลา)</label>
                        <div className="space-y-2">
                            {['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'].map(day => (
                                <div key={day} className={`flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-2 rounded-lg border ${form.selectedDays.includes(day) ? 'bg-pink-50 border-pink-200' : 'bg-white border-gray-100'}`}>
                                    <label className="flex items-center gap-2 cursor-pointer min-w-[100px]">
                                        <input
                                            type="checkbox"
                                            checked={form.selectedDays.includes(day)}
                                            onChange={() => toggleDay(day)}
                                            className="w-4 h-4 text-pink-600 rounded focus:ring-pink-500"
                                        />
                                        <span className={form.selectedDays.includes(day) ? 'font-bold text-pink-700' : 'text-gray-600'}>{day}</span>
                                    </label>

                                    {form.selectedDays.includes(day) && (
                                        <div className="flex-1 flex gap-2">
                                            <input
                                                type="text"
                                                value={form.dayTimes[day] || ''}
                                                onChange={(e) => setTimeForDay(day, e.target.value)}
                                                className="w-full border rounded px-2 py-1 text-sm focus:outline-none focus:border-pink-500"
                                                placeholder="ระบุเวลา (เช่น 16:00-18:00)"
                                            />
                                            <select
                                                value={form.dayDurations[day] || '1 ชม.'}
                                                onChange={(e) => setDurationForDay(day, e.target.value)}
                                                className="border rounded px-2 py-1 text-sm focus:outline-none focus:border-pink-500"
                                            >
                                                {["1 ชม.", "1.5 ชม.", "2 ชม.", "2.5 ชม.", "3 ชม."].map(opt => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <Select label="อุปกรณ์เพิ่มเติม" name="equipment" value={form.equipment} onChange={(e: any) => setForm({ ...form, equipment: e.target.value })} options={["ไม่มี", "แท็บเล็ต", "คอมพิวเตอร์"]} />
                </div>

                {/* Projected Schedule / Calendar Preview */}
                <div className="mt-6 bg-white p-4 rounded-lg border border-yellow-300">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4">
                        <h4 className="font-semibold text-yellow-800 flex items-center gap-2">
                            📅 ตารางเรียนที่คาดการณ์
                            <span className="text-sm font-normal text-gray-500">
                                ({currentDate?.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' }) || 'กำลังโหลด...'})
                            </span>
                        </h4>
                        <div className="flex items-center gap-2">
                            <div className="flex bg-gray-100 rounded-lg p-1">
                                <button onClick={() => setViewMode('list')} className={`px-3 py-1 rounded-md text-sm transition ${viewMode === 'list' ? 'bg-white shadow text-yellow-600 font-bold' : 'text-gray-600'}`}><LuList className="inline mr-1" /> รายการ</button>
                                <button onClick={() => setViewMode('week')} className={`px-3 py-1 rounded-md text-sm transition ${viewMode === 'week' ? 'bg-white shadow text-yellow-600 font-bold' : 'text-gray-600'}`}><LuCalendar className="inline mr-1" /> รายสัปดาห์</button>
                                <button onClick={() => setViewMode('month')} className={`px-3 py-1 rounded-md text-sm transition ${viewMode === 'month' ? 'bg-white shadow text-yellow-600 font-bold' : 'text-gray-600'}`}><LuCalendar className="inline mr-1" /> รายเดือน</button>
                            </div>
                            {viewMode !== 'list' && (
                                <div className="flex gap-1">
                                    <button onClick={() => changeDate(-1)} className="p-2 hover:bg-gray-100 rounded-full"><LuChevronLeft /></button>
                                    <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1 text-sm hover:bg-gray-100 rounded border">วันนี้</button>
                                    <button onClick={() => changeDate(1)} className="p-2 hover:bg-gray-100 rounded-full"><LuChevronRight /></button>
                                </div>
                            )}
                        </div>
                    </div>

                    {viewMode === 'list' && (
                        projectedSchedule.length > 0 ? (
                            <div className="max-h-40 overflow-y-auto text-sm space-y-1">
                                {projectedSchedule.map((date, idx) => (
                                    <div key={idx} className="text-gray-700 border-b border-gray-100 pb-1 last:border-0">
                                        ครั้งที่ {idx + 1}: {date}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-500 italic">
                                กรุณาระบุ {bookingType === 'short' ? 'จำนวนชั่วโมง, ' : ''}วันเริ่มเรียน และเลือกวันเรียน เพื่อดูตารางเรียน
                            </p>
                        )
                    )}

                    {viewMode === 'week' && (
                        <div className="overflow-x-auto">
                            {renderWeekView()}
                        </div>
                    )}

                    {viewMode === 'month' && (
                        <div>
                            {renderMonthView()}
                        </div>
                    )}
                </div>

                <div className="mt-6 text-center">
                    <button onClick={addSubject} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded-lg font-semibold shadow-lg transition transform hover:scale-105">
                        + เพิ่มวิชา
                    </button>
                </div>
            </div>

            {/* Added Subjects List */}
            {addedSubjects.length > 0 && (
                <div className="bg-white p-6 rounded-xl border shadow-sm">
                    <h3 className="text-lg font-bold mb-4">รายการวิชาที่เลือก ({addedSubjects.length})</h3>
                    <div className="space-y-4">
                        {addedSubjects.map((subj, idx) => (
                            <div key={idx} className="border p-4 rounded-lg flex justify-between items-start bg-gray-50">
                                <div>
                                    <h4 className="font-bold text-lg">{subj.subject_name} ({subj.tutor_name})</h4>
                                    <p className="text-sm text-gray-600">
                                        {subj.continuity} | {subj.schedule} | {subj.time}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-1">เริ่ม: {subj.start_date}</p>
                                </div>
                                <button onClick={() => removeSubject(idx)} className="text-red-500 hover:text-red-700 text-sm underline">
                                    ลบ
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="mt-6 text-center border-t pt-4">
                        <button onClick={submitBooking} className="bg-pink-600 hover:bg-pink-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg text-lg transition transform hover:scale-105">
                            ยืนยันการจองทั้งหมด
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function ProfileTab({ user, setUser }: { user: any, setUser: any }) {
    const [form, setForm] = useState(user);

    const handleChange = (e: any) => {
        const { name, value } = e.target;
        setForm((prev: any) => {
            let newForm = { ...prev, [name]: value };
            if (name === 'birthday') {
                const ageObj = calculateAgeDetail(value);
                newForm.age = `${ageObj.years} ปี ${ageObj.months} เดือน ${ageObj.days} วัน`;
            }
            return newForm;
        });
    };

    const handleSave = async () => {
        try {
            const res = await fetch('/api/student/update-profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form)
            });
            const data = await res.json();
            if (data.success) {
                alert("✅ บันทึกข้อมูลเรียบร้อยแล้ว");
                localStorage.setItem('student_user', JSON.stringify(form));
                setUser(form);
            } else {
                alert("❌ เกิดข้อผิดพลาด: " + data.message);
            }
        } catch (e) {
            alert("⚠️ เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
        }
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-bold text-pink-600">📋 แบบฟอร์มข้อมูลนักเรียน</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="รหัสประจำตัวนักเรียน *" name="keystudentID" value={form.keystudentID} onChange={handleChange} disabled={true} />
                <Input label="ชื่อ-นามสกุลจริง *" name="fullname" value={form.fullname} onChange={handleChange} required />
                <Input label="ชื่อเล่น" name="nickname" value={form.nickname} onChange={handleChange} />
                <Select label="เพศ" name="gender" value={form.gender} onChange={handleChange} options={["ชาย", "หญิง", "อื่นๆ"]} />
                <Input label="วันเดือนปีเกิด" name="birthday" type="date" value={form.birthday} onChange={handleChange} />
                <Input label="อายุ" name="age" value={form.age} onChange={handleChange} disabled={true} />
                <Input label="เบอร์โทรศัพท์ *" name="phone" value={form.phone} onChange={handleChange} required />
                <Input label="ID Line *" name="lineid" value={form.lineid} onChange={handleChange} required />
                <Input label="Email" name="email" value={form.email} onChange={handleChange} />
                <Select label="ชั้นเรียน" name="classroom" value={form.classroom} onChange={handleChange} options={["มัธยมต้น", "มัธยมปลาย", "ปริญญาตรี"]} />
                <Input label="ชื่อสถานศึกษาปัจจุบัน" name="school" value={form.school} onChange={handleChange} />
                <Input label="สายการเรียน/คณะ/สาขา" name="major" value={form.major} onChange={handleChange} />
                <Input label="ชื่อ-สกุลจริงของผู้ปกครอง" name="parent_name" value={form.parent_name} onChange={handleChange} />
                <Select label="เกี่ยวข้องเป็น" name="relation" value={form.relation} onChange={handleChange} options={["บิดา", "มารดา", "ผู้ปกครองอื่นๆ"]} />
                <Input label="เบอร์ติดต่อผู้ปกครอง" name="parent_phone" value={form.parent_phone} onChange={handleChange} />
            </div>
            <div className="text-center mt-6">
                <button onClick={handleSave} className="bg-pink-600 hover:bg-pink-700 text-white px-8 py-2 rounded-lg font-semibold">
                    บันทึกการเปลี่ยนแปลง
                </button>
            </div>
        </div>
    );
}
