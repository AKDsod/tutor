"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LuUser, LuCalendar, LuCheck, LuX, LuChevronLeft, LuChevronRight, LuClock, LuEye, LuPencil, LuTrash } from 'react-icons/lu';

// Simple modal
function Modal({ open, onClose, title, children }: any) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 sm:p-6 text-gray-900">
            <div className="bg-white rounded-lg w-full max-w-6xl p-4 sm:p-6 overflow-y-auto max-h-[90vh] shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <button className="text-gray-600 px-2 py-1 hover:bg-gray-100 rounded" onClick={onClose}>✕</button>
                </div>
                <div>{children}</div>
            </div>
        </div>
    );
}

// ================= Schedule Interfaces =================
interface PaymentData {
    selectedSubjects: any[];
    amount: number;
    paymentMethod: string;
    paymentDate: string;
    studentscol: string;
    paymentStatus: string;
    note: string;
}

interface SubjectSchedule {
    id: number;
    subject_name: string | null;
    tutor_name: string | null;
    schedule: string | null;
    time: string | null;
    duration: string | null;
    group_type: string | null;
    course_type: string | null;
    nickname: string | null;
    phone: string | null;
    payment_status: 'unpaid' | 'paid' | null;
    status?: string;
}

const DailyScheduleCard = ({ day, subjects, onMarkCompleted }: { day: string; subjects: SubjectSchedule[], onMarkCompleted: (id: number) => void }) => (
    <div className="bg-white p-4 rounded-xl shadow border border-gray-100 flex-1 min-w-[250px]">
        <h3 className={`font-bold text-lg mb-3 ${day === 'อังคาร' ? 'text-red-600' : 'text-gray-700'}`}>{day}</h3>
        {subjects.length === 0 ? (
            <p className="text-gray-700 text-sm">ไม่มีตารางเรียน</p>
        ) : (
            subjects.map((s, i) => (
                <div key={i} className={`mb-3 p-3 rounded-lg border ${s.payment_status === 'unpaid' ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                    <div className="flex justify-between mb-1">
                        <span className="font-semibold text-gray-700 text-sm">{s.subject_name}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${s.payment_status === 'unpaid' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                            {s.payment_status === 'unpaid' ? 'ยังไม่ชำระ' : 'ชำระแล้ว'}
                        </span>
                    </div>
                    <p className="text-xs text-gray-800">นร: <b>{s.nickname}</b> | โทร: {s.phone}</p>
                    <p className="text-xs text-gray-600">เวลา: {s.time} | ระยะ: <b>{s.duration}</b></p>
                    <p className="text-[10px] text-gray-700 mt-1">{s.group_type} | {s.course_type}</p>
                    <button onClick={() => onMarkCompleted(s.id)} className="mt-2 w-full text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 py-1 rounded flex items-center justify-center gap-1">
                        <LuCheck size={12} /> จบวิชานี้
                    </button>
                </div>
            ))
        )}
    </div>
);


// ================= Student Detail Modal =================
function StudentDetailModal({ student, onClose, onUpdate }: { student: any; onClose: () => void; onUpdate?: () => void }) {
    if (!student) return null;
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(student);
    const [loading, setLoading] = useState(false);
    const [isSubjectEditing, setIsSubjectEditing] = useState(false);

    useEffect(() => { setFormData(student); }, [student]);

    // Format helper
    const fmt = (n: any) => Number(n || 0).toLocaleString();

    const handleSaveBasicInfo = async () => {
        if (!confirm('ยืนยันการบันทึกข้อมูล?')) return;
        setLoading(true);
        try {
            const res = await fetch('/api/admin/students', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, old_keystudentID: student.keystudentID })
            });
            if (res.ok) {
                alert('บันทึกข้อมูลเรียบร้อย');
                setIsEditing(false);
                if (onUpdate) onUpdate();
            } else {
                const err = await res.json();
                alert('เกิดข้อผิดพลาด: ' + (err.error || 'Unknown error'));
            }
        } catch (error) {
            console.error(error);
            alert('เกิดข้อผิดพลาดในการเชื่อมต่อ');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal open={!!student} onClose={onClose} title={`รายละเอียดนักเรียน: ${student.fullname}`}>
            <div className="space-y-6 font-sans">
                {/* 1. Basic Info - Purple */}
                <div className="bg-purple-50 border-l-4 border-purple-500 rounded-lg p-4 shadow-sm relative">
                    <div className="flex justify-between items-start border-b border-purple-200 pb-2 mb-3">
                        <h3 className="text-purple-700 font-bold text-lg">ข้อมูลพื้นฐาน</h3>
                        <div className="flex gap-2">
                            {!isEditing ? (
                                <button
                                    onClick={() => setIsEditing(true)}
                                    className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600 transition flex items-center gap-1"
                                >
                                    <LuPencil size={12} /> แก้ไข
                                </button>
                            ) : (
                                <>
                                    <button onClick={handleSaveBasicInfo} disabled={loading} className="bg-green-600 text-white px-3 py-1 rounded text-xs shadow hover:bg-green-700">
                                        {loading ? '...' : 'บันทึก'}
                                    </button>
                                    <button onClick={() => { setIsEditing(false); setFormData(student); }} className="bg-gray-400 text-white px-3 py-1 rounded text-xs hover:bg-gray-500">
                                        ยกเลิก
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2 text-sm">
                        {/* Fields */}
                        {[
                            { label: 'รหัสประจำตัว', key: 'keystudentID' },
                            { label: 'รหัสผ่าน', key: 'password' },
                            { label: 'ชื่อ-นามสกุล', key: 'fullname' },
                            { label: 'ชื่อเล่น', key: 'nickname' },
                            { label: 'เพศ', key: 'gender', type: 'select', options: ['ชาย', 'หญิง', 'อื่นๆ'] },
                            { label: 'วันเกิด', key: 'birthday', type: 'date' },
                            { label: 'เบอร์โทร', key: 'phone' },
                            { label: 'LINE ID', key: 'lineid' },
                            { label: 'อีเมล', key: 'email' },
                            { label: 'ชั้นเรียน', key: 'classroom', type: 'select', options: ['มัธยมต้น', 'มัธยมปลาย', 'ปริญญาตรี'] },
                            { label: 'โรงเรียน', key: 'school' },
                            { label: 'สายการเรียน', key: 'major' },
                            { label: 'ผู้ปกครอง', key: 'parent_name' },
                            { label: 'ความสัมพันธ์', key: 'relation', type: 'select', options: ['บิดา', 'มารดา', 'ผู้ปกครองอื่นๆ'] },
                            { label: 'เบอร์ผู้ปกครอง', key: 'parent_phone' }
                        ].map((field) => (
                            <div key={field.key} className="flex items-center">
                                <span className="font-semibold w-32 text-gray-600 flex-shrink-0">{field.label}:</span>
                                {isEditing ? (
                                    field.type === 'select' ? (
                                        <select
                                            className="border rounded px-2 py-1 text-sm w-full focus:ring-2 focus:ring-purple-200 outline-none"
                                            value={formData[field.key] || ''}
                                            onChange={e => setFormData({ ...formData, [field.key]: e.target.value })}
                                        >
                                            <option value="">- เลือก -</option>
                                            {field.options?.map(opt => (
                                                <option key={opt} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <input
                                            type={field.type || 'text'}
                                            className="border rounded px-2 py-1 text-sm w-full focus:ring-2 focus:ring-purple-200 outline-none"
                                            value={formData[field.key] || ''}
                                            onChange={e => setFormData({ ...formData, [field.key]: e.target.value })}
                                        />
                                    )
                                ) : (
                                    <span className="truncate" title={student[field.key] || '-'}>{student[field.key] || '-'}</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* 2. Subjects - Orange */}
                <div className="bg-orange-50 border-l-4 border-orange-500 rounded-lg p-4 shadow-sm">
                    <div className="flex justify-between items-center border-b border-orange-200 pb-2 mb-3">
                        <h3 className="text-orange-700 font-bold text-lg">
                            วิชาที่ลงทะเบียน ({(formData.subjects || []).length} วิชา)
                        </h3>
                        <div className="flex gap-2">
                            {!isSubjectEditing ? (
                                <button
                                    onClick={() => setIsSubjectEditing(true)}
                                    className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600 transition shadow-sm flex items-center gap-1"
                                >
                                    <LuPencil size={12} /> แก้ไขวิชา
                                </button>
                            ) : (
                                <>
                                    <button onClick={handleSaveBasicInfo} disabled={loading} className="bg-green-600 text-white px-3 py-1 rounded text-xs shadow hover:bg-green-700">
                                        บันทึกทั้งหมด
                                    </button>
                                    <button onClick={() => setIsSubjectEditing(false)} className="bg-gray-400 text-white px-3 py-1 rounded text-xs hover:bg-gray-500">
                                        ยกเลิก
                                    </button>
                                </>
                            )}
                            <button
                                onClick={() => {
                                    const newSubject = {
                                        id: 0, // 0 indicates new
                                        subject_name: 'วิชาใหม่',
                                        remaining_hours: 0,
                                        price: 0,
                                        payment_status: 'unpaid'
                                    };
                                    setFormData({ ...formData, subjects: [...(formData.subjects || []), newSubject] });
                                    setIsSubjectEditing(true); // Auto enter edit mode
                                }}
                                className="bg-green-500 text-white px-3 py-1 rounded text-xs hover:bg-green-600 transition shadow-sm"
                            >
                                + เพิ่มวิชา
                            </button>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {(formData.subjects || []).map((subj: any, idx: number) => (
                            <div key={idx} className="bg-white border border-orange-100 rounded-lg p-3 shadow-sm relative overflow-hidden transition hover:shadow-md">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-orange-600 text-base flex items-center gap-2">
                                        วิชาที่ {idx + 1}:
                                        {isSubjectEditing ? (
                                            <input
                                                className="border rounded px-1 text-sm bg-gray-50"
                                                value={subj.subject_name || ''}
                                                onChange={e => {
                                                    const newSubjects = [...formData.subjects];
                                                    newSubjects[idx] = { ...newSubjects[idx], subject_name: e.target.value };
                                                    setFormData({ ...formData, subjects: newSubjects });
                                                }}
                                            />
                                        ) : (
                                            subj.subject_name
                                        )}
                                    </h4>
                                    <div className="flex items-center gap-2">
                                        {isSubjectEditing ? (
                                            <select
                                                className={`text-xs px-2 py-1 rounded-full font-medium border ${subj.payment_status === 'paid' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}
                                                value={subj.payment_status || 'unpaid'}
                                                onChange={e => {
                                                    const newSubjects = [...formData.subjects];
                                                    newSubjects[idx] = { ...newSubjects[idx], payment_status: e.target.value };
                                                    setFormData({ ...formData, subjects: newSubjects });
                                                }}
                                            >
                                                <option value="unpaid">ยังไม่ชำระ</option>
                                                <option value="paid">ชำระแล้ว</option>
                                            </select>
                                        ) : (
                                            <span className={`text-xs px-2 py-1 rounded-full font-medium ${subj.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {subj.payment_status === 'paid' ? 'ชำระแล้ว' : 'ยังไม่ชำระ'}
                                            </span>
                                        )}
                                        {isSubjectEditing && (
                                            <button
                                                onClick={() => {
                                                    if (!confirm('ต้องการลบวิชานี้?')) return;
                                                    const newSubjects = formData.subjects.filter((_: any, i: number) => i !== idx);
                                                    setFormData({ ...formData, subjects: newSubjects });
                                                }}
                                                className="text-red-500 hover:text-red-700 p-1"
                                                title="ลบวิชา"
                                            >
                                                <LuTrash size={16} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-700">
                                    {[
                                        { label: 'ติวเตอร์', key: 'tutor_name' },
                                        { label: 'รูปแบบ', key: 'course_type', type: 'select', options: ['ออนไลน์', 'ออนไซต์'] },
                                        { label: 'กลุ่ม', key: 'group_type', type: 'select', options: ['เดี่ยว', 'กลุ่มเล็ก', 'กลุ่มใหญ่'] },
                                        { label: 'ความต่อเนื่อง', key: 'continuity', type: 'select', options: ['คอร์สสั้น', 'รายเดือน', 'เต็มเทอม', 'ครึ่งเทอม'] },
                                        { label: 'ชั่วโมงคงเหลือ', key: 'remaining_hours', type: 'number' },
                                        { label: 'วันเริ่ม', key: 'start_date', type: 'date' },
                                        { label: 'ตารางเรียน', key: 'schedule' },
                                        // { label: 'เวลา', key: 'time' },
                                        // { label: 'ระยะเวลา', key: 'duration' },
                                        { label: 'ราคา', key: 'price', type: 'number' },
                                        { label: 'วัตถุประสงค์', key: 'purpose' }
                                    ].map((field) => (
                                        <div key={field.key} className="flex items-center">
                                            <span className="font-semibold w-24 flex-shrink-0">{field.label}:</span>
                                            {isSubjectEditing ? (
                                                field.type === 'select' ? (
                                                    <select
                                                        className="border rounded px-1 py-0.5 w-full bg-gray-50 focus:ring-1 focus:ring-orange-200 outline-none"
                                                        value={subj[field.key] || ''}
                                                        onChange={e => {
                                                            const newSubjects = [...formData.subjects];
                                                            let newVal = e.target.value;
                                                            let extraUpdates: any = {};

                                                            // Auto-initialize remaining_hours based on continuity
                                                            if (field.key === 'continuity') {
                                                                if (newVal === 'ครึ่งเทอม') extraUpdates.remaining_hours = 12;
                                                                else if (newVal === 'เต็มเทอม') extraUpdates.remaining_hours = 24;
                                                            }

                                                            newSubjects[idx] = { ...newSubjects[idx], [field.key]: newVal, ...extraUpdates };
                                                            setFormData({ ...formData, subjects: newSubjects });
                                                        }}
                                                    >
                                                        <option value="">- เลือก -</option>
                                                        {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                                    </select>
                                                ) : (
                                                    <div className="relative w-full">
                                                        <input
                                                            type={field.type || 'text'}
                                                            className="border rounded px-1 py-0.5 w-full bg-gray-50 focus:ring-1 focus:ring-orange-200 outline-none"
                                                            placeholder={field.key === 'remaining_hours' ? '0' : ''}
                                                            value={(subj[field.key] !== undefined && subj[field.key] !== null) ? subj[field.key] : ''}
                                                            onChange={e => {
                                                                const newSubjects = [...formData.subjects];
                                                                let val: any = e.target.value;
                                                                if (field.type === 'number') val = val === '' ? 0 : Number(val);
                                                                newSubjects[idx] = { ...newSubjects[idx], [field.key]: val };
                                                                setFormData({ ...formData, subjects: newSubjects });
                                                            }}
                                                        />
                                                        {field.key === 'remaining_hours' && (
                                                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">ชม.</span>
                                                        )}
                                                    </div>
                                                )
                                            ) : (
                                                <span className={`truncate font-medium ${field.key === 'remaining_hours' && Number(subj[field.key] || 0) <= 2 ? 'text-red-600 animate-pulse' : ''}`}>
                                                    {field.key === 'price'
                                                        ? fmt(subj[field.key]) + ' บาท'
                                                        : field.key === 'remaining_hours'
                                                            ? (subj[field.key] ?? '0') + ' ชม.'
                                                            : (subj[field.key] || '-')
                                                    }
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 3. Status & Payment - Green */}
                <div className="bg-green-50 border-l-4 border-green-500 rounded-lg p-4 shadow-sm">
                    <h3 className="text-green-700 font-bold text-lg mb-3 border-b border-green-200 pb-2">สถานะและการชำระเงิน</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                            <p className="text-gray-600">สถานะการลงทะเบียน:</p>
                            <p className={`font-bold ${student.studentscol === 'confirmed' ? 'text-green-600' : 'text-orange-600'}`}>
                                {student.studentscol === 'confirmed' ? 'ยืนยันแล้ว' : 'รอตรวจสอบ'}
                            </p>
                        </div>
                        <div>
                            <p className="text-gray-600">การชำระเงิน:</p>
                            <p className={`font-bold ${student.payment_status === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                                {student.payment_status === 'paid' ? 'ครบถ้วน' : 'ยังไม่ครบ'}
                            </p>
                        </div>
                        <div>
                            <p className="text-gray-600">ค่าเรียนรวม:</p>
                            <p className="font-bold text-gray-800">{fmt(student.total_fee)} บาท</p>
                        </div>
                        <div>
                            <p className="text-gray-600">ชำระแล้ว:</p>
                            <p className="font-bold text-green-600">{fmt(student.paid_fee)} บาท</p>
                        </div>
                    </div>

                    <div className="bg-white rounded border border-green-100 p-3">
                        <h5 className="font-bold text-gray-700 text-sm mb-2">ประวัติการชำระเงิน:</h5>
                        {(!student.payments || student.payments.length === 0) ? (
                            <div className="text-center py-4 text-gray-600 text-sm border-2 border-dashed border-gray-300 rounded">
                                ยังไม่มีประวัติการชำระเงิน
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {student.payments.map((pay: any, idx: number) => (
                                    <div key={idx} className="flex justify-between items-center text-sm border-b border-gray-100 last:border-0 pb-1 last:pb-0">
                                        <div>
                                            <span className="font-semibold text-gray-800">{fmt(pay.amount)} บาท</span>
                                            <span className="text-xs text-gray-700 ml-2">({pay.method})</span>
                                        </div>
                                        <div className="text-gray-700 text-xs">
                                            {typeof window !== 'undefined' ? new Date(pay.date).toLocaleDateString('th-TH') : pay.date}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex justify-center pt-2">
                    <button onClick={onClose} className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg shadow transition-colors">
                        ปิด
                    </button>
                </div>
            </div>
        </Modal>
    );
}


// ================= Reports Modal =================
function ReportsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
    const [reports, setReports] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [filterTutor, setFilterTutor] = useState('');
    const [filterSubject, setFilterSubject] = useState('');
    const [filterStartDate, setFilterStartDate] = useState('');
    const [filterEndDate, setFilterEndDate] = useState('');
    const [expandedReport, setExpandedReport] = useState<number | null>(null);

    useEffect(() => {
        if (open) {
            fetchReports();
        }
    }, [open]);

    const fetchReports = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/reports');
            const data = await res.json();
            if (data.ok) {
                setReports(data.reports || []);
            }
        } catch (error) {
            console.error('Error fetching reports:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!open) return null;

    // Filter reports
    const filteredReports = reports.filter(report => {
        if (filterTutor && !report.tutor_name.toLowerCase().includes(filterTutor.toLowerCase()) &&
            !report.tutor_nickname?.toLowerCase().includes(filterTutor.toLowerCase())) {
            return false;
        }
        if (filterSubject && !report.subject.toLowerCase().includes(filterSubject.toLowerCase())) {
            return false;
        }
        if (filterStartDate && report.teaching_date < filterStartDate) {
            return false;
        }
        if (filterEndDate && report.teaching_date > filterEndDate) {
            return false;
        }
        return true;
    });

    return (
        <Modal open={open} onClose={onClose} title="รายงานผลการสอนทั้งหมด">
            <div className="space-y-4">
                {/* Filters */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-300">
                    <h4 className="font-semibold text-gray-700 mb-3">🔍 ค้นหา/กรอง</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">ชื่อติวเตอร์</label>
                            <input
                                type="text"
                                placeholder="ค้นหาชื่อ/ชื่อเล่น"
                                value={filterTutor}
                                onChange={(e) => setFilterTutor(e.target.value)}
                                className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">วิชา</label>
                            <input
                                type="text"
                                placeholder="ค้นหาวิชา"
                                value={filterSubject}
                                onChange={(e) => setFilterSubject(e.target.value)}
                                className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">จากวันที่</label>
                            <input
                                type="date"
                                value={filterStartDate}
                                onChange={(e) => setFilterStartDate(e.target.value)}
                                className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1">ถึงวันที่</label>
                            <input
                                type="date"
                                value={filterEndDate}
                                onChange={(e) => setFilterEndDate(e.target.value)}
                                className="w-full border border-gray-300 rounded px-2 py-1 text-sm"
                            />
                        </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-700">
                        พบ {filteredReports.length} รายงานจากทั้งหมด {reports.length} รายงาน
                    </div>
                </div>

                {/* Reports List */}
                {loading ? (
                    <div className="text-center py-10 text-gray-700">กำลังโหลดรายงาน...</div>
                ) : filteredReports.length === 0 ? (
                    <div className="text-center py-10 text-gray-600 border-2 border-dashed border-gray-300 rounded-lg">
                        ไม่พบรายงาน
                    </div>
                ) : (
                    <div className="space-y-3 max-h-[500px] overflow-y-auto">
                        {filteredReports.map((report) => (
                            <div key={report.id} className="border border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm">
                                {/* Report Header */}
                                <div
                                    className="p-4 bg-gradient-to-r from-orange-50 to-pink-50 cursor-pointer hover:from-orange-100 hover:to-pink-100 transition-colors"
                                    onClick={() => setExpandedReport(expandedReport === report.id ? null : report.id)}
                                >
                                    <div className="flex justify-between items-start">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-bold text-orange-700">📝 รายงานที่ #{report.id}</span>
                                                <span className="text-xs bg-orange-200 text-orange-800 px-2 py-0.5 rounded-full">
                                                    {new Date(report.teaching_date).toLocaleDateString('th-TH')}
                                                </span>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                                                <div>
                                                    <span className="text-gray-600">ติวเตอร์:</span>{' '}
                                                    <span className="font-semibold text-gray-800">
                                                        {report.tutor_name} ({report.tutor_nickname || '-'})
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600">นักเรียน:</span>{' '}
                                                    <span className="font-semibold text-gray-800">
                                                        {report.student_id} ({report.student_nickname || '-'})
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-gray-600">วิชา:</span>{' '}
                                                    <span className="font-semibold text-blue-600">{report.subject}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <button className="text-gray-700 hover:text-gray-700 ml-2">
                                            {expandedReport === report.id ? '▼' : '▶'}
                                        </button>
                                    </div>
                                </div>

                                {/* Report Details (Expanded) */}
                                {expandedReport === report.id && (
                                    <div className="p-4 bg-white border-t border-gray-300">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-gray-600 font-medium mb-2">📚 ข้อมูลการสอน</p>
                                                <div className="space-y-1 pl-2">
                                                    <p><span className="text-gray-700">ระดับ:</span> {report.level || '-'}</p>
                                                    <p><span className="text-gray-700">เวลา:</span> {report.start_time || '-'} - {report.end_time || '-'}</p>
                                                    <p><span className="text-gray-700">ระยะเวลา:</span> {report.duration || '-'}</p>
                                                    <p><span className="text-gray-700">ค่าสอน:</span> {report.teaching_fee || '-'}</p>
                                                    <p><span className="text-gray-700">ความตรงเวลา:</span> {report.timeliness || '-'}</p>
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-gray-600 font-medium mb-2">📝 รายละเอียดเพิ่มเติม</p>
                                                <div className="space-y-1 pl-2">
                                                    <p><span className="text-gray-700">เอกสารที่ต้องการ:</span> {report.document_needed || '-'}</p>
                                                    <p><span className="text-gray-700">ชดเชยการสอน:</span> {report.makeup_class || '-'}</p>
                                                    <p className="text-xs text-gray-600">สร้างเมื่อ: {new Date(report.created_at).toLocaleString('th-TH')}</p>
                                                </div>
                                            </div>
                                        </div>
                                        {(report.objectives || report.feedback || report.additional_info) && (
                                            <div className="mt-4 pt-4 border-t border-gray-100">
                                                {report.objectives && (
                                                    <div className="mb-3">
                                                        <p className="text-gray-600 font-medium mb-1">🎯 วัตถุประสงค์:</p>
                                                        <p className="text-sm text-gray-700 pl-2 bg-gray-50 p-2 rounded">{report.objectives}</p>
                                                    </div>
                                                )}
                                                {report.feedback && (
                                                    <div className="mb-3">
                                                        <p className="text-gray-600 font-medium mb-1">💬 Feedback:</p>
                                                        <p className="text-sm text-gray-700 pl-2 bg-gray-50 p-2 rounded">{report.feedback}</p>
                                                    </div>
                                                )}
                                                {report.additional_info && (
                                                    <div>
                                                        <p className="text-gray-600 font-medium mb-1">ℹ️ ข้อมูลเพิ่มเติม:</p>
                                                        <p className="text-sm text-gray-700 pl-2 bg-gray-50 p-2 rounded">{report.additional_info}</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                {/* Close Button */}
                <div className="flex justify-end pt-2 border-t">
                    <button
                        onClick={onClose}
                        className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg transition-colors"
                    >
                        ปิด
                    </button>
                </div>
            </div>
        </Modal>
    );
}

// ================= Payment Modal =================
// ================= Payment Modal =================
function PaymentModal({ open, onClose, student, onSave }: { open: boolean; onClose: () => void; student: any; onSave: (data: PaymentData) => Promise<void> }) {
    const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [method, setMethod] = useState('');
    const [regStatus, setRegStatus] = useState('');
    const [payStatus, setPayStatus] = useState('');
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (student && open) {
            setRegStatus(student.studentscol || 'pending');
            setPayStatus(student.payment_status || 'unpaid');
            setSelectedIndices(new Set());
            setMethod('');
            setNote('');
            setDate(new Date().toISOString().split('T')[0]);
        }
    }, [student, open]);

    if (!open || !student) return null;

    const subjects = student.subjects || [];
    const unpaidSubjects = subjects.map((s: any, idx: number) => ({ ...s, originalIdx: idx })).filter((s: any) => s.payment_status !== 'paid');

    const totalFee = Number(student.total_fee || 0);
    const paidFee = Number(student.paid_fee || 0);
    const remaining = totalFee - paidFee;

    const handleToggle = (originalIdx: number) => {
        const next = new Set(selectedIndices);
        if (next.has(originalIdx)) next.delete(originalIdx);
        else next.add(originalIdx);
        setSelectedIndices(next);
    };

    const handleSelectAll = () => {
        if (selectedIndices.size === unpaidSubjects.length) {
            setSelectedIndices(new Set());
        } else {
            const allIndices = new Set<number>();
            unpaidSubjects.forEach((s: any) => allIndices.add(s.originalIdx));
            setSelectedIndices(allIndices);
        }
    };

    const calculateAmount = () => {
        let sum = 0;
        selectedIndices.forEach(idx => {
            sum += Number(subjects[idx]?.price || 0);
        });
        return sum;
    };

    const handleSubmit = async () => {
        const amount = calculateAmount();
        if (amount === 0 && selectedIndices.size === 0) {
            if (!confirm("คุณไม่ได้เลือกวิชาที่ชำระ ยอดเงินเป็น 0 ต้องการบันทึกหรือไม่?")) return;
        }

        const selectedSubjects = Array.from(selectedIndices).map(idx => subjects[idx]);

        setLoading(true);
        try {
            await onSave({
                selectedSubjects,
                amount,
                paymentDate: date,
                paymentMethod: method,
                studentscol: regStatus,
                paymentStatus: payStatus,
                note
            });
        } catch (error) {
            console.error(error);
            alert("เกิดข้อผิดพลาดในการบันทึก");
        } finally {
            setLoading(false);
        }
    };

    // Helper to format currency
    const fmt = (n: any) => Number(n || 0).toLocaleString();

    return (
        <Modal open={open} onClose={onClose} title="บันทึกการชำระเงิน">
            <div className="space-y-6 font-sans p-2">
                <div className="text-center">
                    <h3 className="text-xl font-bold text-gray-700">นักเรียน: {student.fullname}</h3>
                </div>

                {/* Summary Box */}
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 shadow-sm">
                    <div className="flex justify-between mb-2 text-sm">
                        <span className="text-gray-600">ค่าเรียนรวม:</span>
                        <span className="font-bold text-blue-600">{fmt(totalFee)} ฿</span>
                    </div>
                    <div className="flex justify-between mb-2 text-sm">
                        <span className="text-gray-600">ชำระแล้ว:</span>
                        <span className="font-bold text-green-600">{fmt(paidFee)} ฿</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-blue-200 text-base">
                        <span className="font-bold text-gray-700">คงเหลือที่ต้องชำระ:</span>
                        <span className="font-bold text-red-600">{fmt(remaining)} ฿</span>
                    </div>
                </div>

                {/* Subject Selection */}
                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-medium text-gray-700">เลือกวิชาที่ต้องการชำระ:</label>
                        <button
                            onClick={handleSelectAll}
                            className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                        >
                            {selectedIndices.size === unpaidSubjects.length && unpaidSubjects.length > 0 ? '✓ ยกเลิกทั้งหมด' : '✓ เลือกทั้งหมด'}
                        </button>
                    </div>
                    <div className="border border-gray-300 rounded-lg p-2 max-h-48 overflow-y-auto bg-gray-50 space-y-2">
                        {unpaidSubjects.length === 0 ? (
                            <p className="text-center text-gray-600 text-sm py-4">ไม่มีวิชาที่ค้างชำระ</p>
                        ) : (
                            unpaidSubjects.map((s: any) => (
                                <div key={s.originalIdx} className="flex items-center bg-white p-3 rounded border border-gray-300 shadow-sm">
                                    <input
                                        type="checkbox"
                                        className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 mr-3"
                                        checked={selectedIndices.has(s.originalIdx)}
                                        onChange={() => handleToggle(s.originalIdx)}
                                    />
                                    <div className="flex-1">
                                        <p className="font-bold text-gray-800 text-sm">{s.subject_name}</p>
                                        <p className="text-xs text-gray-700">ติวเตอร์: {s.tutor_name || '-'}</p>
                                    </div>
                                    <span className="font-bold text-green-600 text-sm">{fmt(s.price)} ฿</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">วิธีการชำระ:</label>
                        <select
                            className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            value={method}
                            onChange={(e) => setMethod(e.target.value)}
                        >
                            <option value="">เลือกวิธีการชำระ</option>
                            <option value="โอนเงิน">โอนเงิน</option>
                            <option value="เงินสด">เงินสด</option>
                            <option value="บัตรเครดิต">บัตรเครดิต</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">วันที่ชำระ:</label>
                        <input
                            type="date"
                            className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">สถานะการลงทะเบียน:</label>
                        <select
                            className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            value={regStatus}
                            onChange={(e) => setRegStatus(e.target.value)}
                        >
                            <option value="confirmed">ยืนยันแล้ว</option>
                            <option value="pending">รอตรวจสอบ</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">สถานะการชำระเงิน:</label>
                        <select
                            className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            value={payStatus}
                            onChange={(e) => setPayStatus(e.target.value)}
                        >
                            <option value="paid">ชำระครบแล้ว</option>
                            <option value="partial">ชำระบางส่วน</option>
                            <option value="unpaid">ยังไม่ชำระ</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">หมายเหตุเพิ่มเติม (ถ้ามี):</label>
                    <textarea
                        className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none h-20 resize-none"
                        placeholder="ระบุหมายเหตุ เช่น ชำระงวดที่ 1"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                    />
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-medium"
                    >
                        ✕ ยกเลิก
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium flex items-center shadow-sm disabled:opacity-50"
                    >
                        {loading ? 'กำลังบันทึก...' : `✓ บันทึกการชำระ (${selectedIndices.size} วิชา)`}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

// ================= Tutor Event Popup =================
function TutorEventPopup({ event, onClose }: { event: any; onClose: () => void }) {
    if (!event) return null;

    // Calculate end time from start time and duration
    const calculateEndTime = (startTime: string, duration: number) => {
        const [hours, minutes] = startTime.split(':').map(Number);
        const totalMinutes = hours * 60 + minutes + (duration * 60);
        const endHours = Math.floor(totalMinutes / 60) % 24;
        const endMinutes = totalMinutes % 60;
        return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
    };

    const endTime = calculateEndTime(event.startTime, event.duration);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-gray-800">ข้อมูลติวเตอร์</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>

                <div className="space-y-4">
                    {/* Tutor Name */}
                    <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-lg border border-purple-200">
                        <div className="text-sm text-gray-600 mb-1">ชื่อติวเตอร์</div>
                        <div className="text-lg font-bold text-gray-800">{event.full_name}</div>
                        {event.nickname && (
                            <div className="text-xs text-gray-500 mt-1">{event.nickname}</div>
                        )}
                    </div>

                    {/* Schedule Info */}
                    <div className="grid grid-cols-3 gap-3">
                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                            <div className="text-xs text-gray-600 mb-1">เวลาเริ่ม</div>
                            <div className="text-base font-bold text-blue-800">{event.startTime}</div>
                        </div>
                        <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                            <div className="text-xs text-gray-600 mb-1">ถึง</div>
                            <div className="text-base font-bold text-green-800">{endTime}</div>
                        </div>
                        <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
                            <div className="text-xs text-gray-600 mb-1">ระยะเวลา</div>
                            <div className="text-base font-bold text-amber-800">{event.duration} ชม.</div>
                        </div>
                    </div>

                    {/* Date */}
                    <div className="bg-orange-50 p-3 rounded-lg border border-orange-200">
                        <div className="text-xs text-gray-600 mb-1">วันที่</div>
                        <div className="text-base font-semibold text-orange-800">
                            {event.date.toLocaleDateString('th-TH', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </div>
                    </div>

                    {/* Note */}
                    {event.note && (
                        <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                            <div className="text-xs text-gray-600 mb-1">หมายเหตุ</div>
                            <div className="text-sm text-gray-800">{event.note}</div>
                        </div>
                    )}
                </div>

                <div className="mt-6 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors shadow-md"
                    >
                        ปิด
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function AdminPage() {
    const router = useRouter();
    const [courseModalOpen, setCourseModalOpen] = useState(false);
    const [peopleModalOpen, setPeopleModalOpen] = useState(false); // New State
    const [peopleModalDefaultTab, setPeopleModalDefaultTab] = useState<'tutors' | 'students' | 'student_schedule' | 'tutor_schedule'>('tutors');
    const [reportsModalOpen, setReportsModalOpen] = useState(false); // Reports Modal State
    const [data, setData] = useState<any[]>([]);
    const [approvedTutors, setApprovedTutors] = useState<any[]>([]);
    const [loadingTutors, setLoadingTutors] = useState(true);
    const [activeView, setActiveView] = useState<'students' | 'tutors'>('students'); // Default to students view
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [searchQuery, setSearchQuery] = useState(''); // Search State
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);

    // Tutor Management Sub-Views & State (Moved from Modal)
    const [tutorSubView, setTutorSubView] = useState<'list' | 'manage' | 'schedule'>('list');
    const [tutorSearchQuery, setTutorSearchQuery] = useState(''); // Tutor Search State
    const [manageTutorSearchQuery, setManageTutorSearchQuery] = useState(''); // Manage Tutor Search State
    const [allTutors, setAllTutors] = useState<any[]>([]); // For manage tab (includes pending if any)
    const [newTutorForm, setNewTutorForm] = useState({ idtutor: '', full_name: '', nickname: '', phone: '', hourly_rate: '', subjects_taught: [] as string[], profile_picture: '', password: '' });
    const [subjectInput, setSubjectInput] = useState('');
    const [editingTutorId, setEditingTutorId] = useState<string | null>(null);
    const [createdCredentials, setCreatedCredentials] = useState<any>(null);
    const [tutorAvailabilityEvents, setTutorAvailabilityEvents] = useState<any[]>([]);
    const [tutorScheduleDate, setTutorScheduleDate] = useState(new Date());
    const [tutorScheduleViewMode, setTutorScheduleViewMode] = useState<'week' | 'month'>('week');
    const [tutorScheduleFilterTutor, setTutorScheduleFilterTutor] = useState('all');
    const [selectedTutorEvent, setSelectedTutorEvent] = useState<any>(null);

    const fetchData = async () => {
        try {
            const res = await fetch("/api/admin/all");
            if (!res.ok) throw new Error("Failed to fetch data");
            const json = await res.json();

            if (!Array.isArray(json)) {
                console.error("Data is not an array:", json);
                return;
            }

            const processedData = json.map((s: any) => {
                if (typeof s.payments === 'string' && s.payments.startsWith('[')) {
                    try { s.payments = JSON.parse(s.payments); } catch (e) { s.payments = []; }
                }
                if (!Array.isArray(s.payments)) s.payments = [];
                if (typeof s.subjects === 'string' && s.subjects.startsWith('[')) {
                    try { s.subjects = JSON.parse(s.subjects); } catch (e) { s.subjects = []; }
                }
                if (!Array.isArray(s.subjects)) s.subjects = [];
                return s;
            });
            setData(processedData);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchApprovedTutors = async () => {
        setLoadingTutors(true);
        try {
            const res = await fetch("/api/admin/tutors");
            const json = await res.json();
            setAllTutors(json.tutors || []);
            // Filter for approved tutors only
            const approved = (json.tutors || []).filter((t: any) => t.status === 'approved');
            setApprovedTutors(approved);
        } catch (err) {
            console.error("Failed to fetch tutors:", err);
            setApprovedTutors([]);
        } finally {
            setLoadingTutors(false);
        }
    };

    const fetchAllTutorAvailability = async () => {
        try {
            const res = await fetch("/api/admin/tutors/availability");
            const data = await res.json();
            if (data.ok) {
                const events = generateAllTutorsEvents(data.recurring || [], data.specific || []);
                setTutorAvailabilityEvents(events);
            }
        } catch (error) {
            console.error("Failed to fetch tutor availability", error);
        }
    };

    const fetchTutorDetailedAvailability = async (tutorId: string) => {
        try {
            const res = await fetch(`/api/tutor/profile?id=${tutorId}`);
            const data = await res.json();
            if (data.ok) {
                const events = generateDetailedTutorEvents(data.profile, data.availability || [], data.date_availability || {});
                setTutorAvailabilityEvents(events);
            }
        } catch (error) {
            console.error("Failed to fetch detailed tutor availability", error);
        }
    };

    useEffect(() => {
        fetchData();
        fetchApprovedTutors();
    }, []);

    useEffect(() => {
        if (activeView === 'tutors' && tutorSubView === 'schedule') {
            if (tutorScheduleFilterTutor && tutorScheduleFilterTutor !== 'all') {
                fetchTutorDetailedAvailability(tutorScheduleFilterTutor);
            } else {
                fetchAllTutorAvailability();
            }
        }
    }, [activeView, tutorSubView, tutorScheduleFilterTutor]);

    async function handlePayment(paymentData: PaymentData) {
        if (!selectedStudent) return;
        try {
            const amount = Number(paymentData.amount);
            const currentPaid = Number(selectedStudent.paid_fee || 0);
            const newPaidFee = currentPaid + amount;
            // Use status from form or calculate? Form status is preferred if provided.
            const newStatus = paymentData.paymentStatus || (newPaidFee >= Number(selectedStudent.total_fee || 0) ? "paid" : "partial");

            const newPaymentHistory = {
                amount: amount,
                date: paymentData.paymentDate,
                method: paymentData.paymentMethod,
                note: paymentData.note,
                subjects: paymentData.selectedSubjects.map(s => s.subject_name).join(', '), // Log subjects paid
                timestamp: new Date().toISOString()
            };

            let existingPayments = selectedStudent.payments;
            if (!Array.isArray(existingPayments)) existingPayments = [];
            const updatedPayments = [...existingPayments, newPaymentHistory];

            // Update Subject Payment Status
            let updatedSubjects = selectedStudent.subjects;
            if (paymentData.selectedSubjects.length > 0 && Array.isArray(updatedSubjects)) {
                updatedSubjects = updatedSubjects.map((s: any) => {
                    // Check if this subject is in the selected list
                    const isSelected = paymentData.selectedSubjects.some((sel: any) =>
                        sel.subject_name === s.subject_name &&
                        (sel.tutor_name === s.tutor_name || (!sel.tutor_name && !s.tutor_name))
                    );

                    if (isSelected) {
                        return { ...s, payment_status: 'paid' };
                    }
                    return s;
                });
            }

            const requestBody = {
                keystudentID: selectedStudent.keystudentID,
                paid_fee: newPaidFee,
                payment_status: newStatus,
                studentscol: paymentData.studentscol || selectedStudent.studentscol,
                payments: updatedPayments,
                subjects: updatedSubjects
            };

            const res = await fetch("/api/admin/payment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody),
            });

            const j = await res.json();
            if (j.ok) {
                await fetchData();
                setPaymentModalOpen(false);
            } else {
                alert("Payment error: " + (j.error || "unknown"));
            }
        } catch (err) {
            console.error(err);
            alert("เกิดข้อผิดพลาด");
        }
    }

    async function handleDelete() {
        if (!selectedStudent) return;
        if (!confirm("Are you sure you want to delete this student?")) return;
        try {
            const res = await fetch("/api/admin/delete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ keystudentID: selectedStudent.keystudentID }),
            });
            const j = await res.json();
            if (j.ok) { await fetchData(); setSelectedStudent(null); }
            else { alert("Delete error: " + (j.error || "unknown")); }
        } catch (err) { console.error(err); alert("เกิดข้อผิดพลาด"); }
    }

    // --- Tutor Management Functions (Moved from Modal) ---
    const addSubjectToTutor = () => {
        if (subjectInput.trim()) {
            setNewTutorForm({ ...newTutorForm, subjects_taught: [...newTutorForm.subjects_taught, subjectInput.trim()] });
            setSubjectInput('');
        }
    };

    const createTutor = async () => {
        if (!newTutorForm.full_name) return alert("Please enter full name");
        const finalSubjects = [...newTutorForm.subjects_taught];
        if (subjectInput.trim()) finalSubjects.push(subjectInput.trim());
        const payload = { ...newTutorForm, subjects_taught: finalSubjects };

        if (editingTutorId) {
            try {
                const res = await fetch("/api/admin/tutors", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: editingTutorId, ...payload }),
                });
                const data = await res.json();
                if (data.ok) {
                    alert('แก้ไขข้อมูลติวเตอร์สำเร็จ');
                    cancelEditTutor();
                    fetchApprovedTutors();
                } else {
                    alert(data.error);
                }
            } catch (error) {
                console.error("Failed to update tutor", error);
                alert("เกิดข้อผิดพลาดในการแก้ไข");
            }
        } else {
            try {
                const res = await fetch("/api/admin/tutors", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
                const data = await res.json();
                if (data.ok) {
                    setCreatedCredentials(data.credentials);
                    setNewTutorForm({ idtutor: '', full_name: '', nickname: '', phone: '', hourly_rate: '', subjects_taught: [], profile_picture: '', password: '' });
                    setSubjectInput('');
                    fetchApprovedTutors();
                } else {
                    alert(data.error);
                }
            } catch (error) {
                console.error("Failed to create tutor", error);
            }
        }
    };

    const startEditTutor = (tutor: any) => {
        setNewTutorForm({
            idtutor: tutor.idtutor,
            full_name: tutor.full_name,
            nickname: tutor.nickname || '',
            phone: tutor.phone || '',
            hourly_rate: tutor.hourly_rate || '',
            subjects_taught: Array.isArray(tutor.subjects_taught) ? tutor.subjects_taught : [],
            profile_picture: tutor.profile_picture || '',
            password: ''
        });
        setEditingTutorId(tutor.id);
        setCreatedCredentials(null);
        setTutorSubView('manage');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEditTutor = () => {
        setNewTutorForm({ idtutor: '', full_name: '', nickname: '', phone: '', hourly_rate: '', subjects_taught: [] as string[], profile_picture: '', password: '' });
        setEditingTutorId(null);
        setSubjectInput('');
    };

    const deleteTutor = async (id: string) => {
        if (!confirm(`ยืนยันการลบติวเตอร์ หรือไม่?`)) return;
        try {
            const res = await fetch("/api/admin/tutors", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            const data = await res.json();
            if (res.ok) {
                alert("ลบติวเตอร์สำเร็จ");
                fetchApprovedTutors();
            } else {
                alert(`เกิดข้อผิดพลาด: ${data.error}`);
            }
        } catch (error) {
            alert("เกิดข้อผิดพลาดในการเชื่อมต่อ: " + error);
        }
    };

    const TUTOR_COLORS = [
        'bg-red-100 text-red-800 border-red-200',
        'bg-blue-100 text-blue-800 border-blue-200',
        'bg-green-100 text-green-800 border-green-200',
        'bg-yellow-100 text-yellow-800 border-yellow-200',
        'bg-purple-100 text-purple-800 border-purple-200',
        'bg-pink-100 text-pink-800 border-pink-200',
        'bg-indigo-100 text-indigo-800 border-indigo-200',
        'bg-orange-100 text-orange-800 border-orange-200',
        'bg-teal-100 text-teal-800 border-teal-200',
        'bg-cyan-100 text-cyan-800 border-cyan-200',
        'bg-lime-100 text-lime-800 border-lime-200',
        'bg-emerald-100 text-emerald-800 border-emerald-200',
        'bg-sky-100 text-sky-800 border-sky-200',
        'bg-violet-100 text-violet-800 border-violet-200',
        'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
        'bg-rose-100 text-rose-800 border-rose-200',
        'bg-slate-200 text-slate-800 border-slate-300',
        'bg-amber-100 text-amber-800 border-amber-200',
        'bg-zinc-200 text-zinc-800 border-zinc-300',
        'bg-neutral-200 text-neutral-800 border-neutral-300',
    ];

    const getTutorColorByIndex = (index: number) => {
        if (index === -1) return 'bg-gray-100 text-gray-800 border-gray-200';
        return TUTOR_COLORS[index % TUTOR_COLORS.length];
    };

    const generateAllTutorsEvents = (recurring: any[], specific: any[]) => {
        const events: any[] = [];
        const today = new Date();
        const startRange = new Date(today);
        startRange.setMonth(today.getMonth() - 2);
        const endRange = new Date(today);
        endRange.setMonth(today.getMonth() + 6);
        const thaiDays = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

        for (let d = new Date(startRange); d <= endRange; d.setDate(d.getDate() + 1)) {
            const dayName = thaiDays[d.getDay()];
            const dateKey = d.toISOString().split('T')[0];
            const matchingRules = recurring.filter((r: any) => r.day_of_week === dayName);

            matchingRules.forEach((row: any, idx: number) => {
                const [startH, startM] = (row.start_time || "00:00").replace('.', ':').split(':').map(Number);
                const [endH, endM] = (row.end_time || "00:00").replace('.', ':').split(':').map(Number);
                const duration = (endH + (endM || 0) / 60) - (startH + (startM || 0) / 60);
                const tutorIndex = allTutors.findIndex(t => t.id === row.tutor_id);

                events.push({
                    id: `rec-${row.tutor_id}-${dateKey}-${idx}`,
                    date: new Date(d),
                    startTime: row.start_time.slice(0, 5).replace('.', ':'),
                    duration: duration,
                    subject_name: row.nickname ? `${row.nickname} (${row.full_name})` : row.full_name,
                    nickname: `ID: ${row.idtutor}`,
                    tutor_id: row.tutor_id,
                    full_name: row.full_name,
                    color: getTutorColorByIndex(tutorIndex),
                    type: 'recurring'
                });
            });
        }

        specific.forEach((row: any) => {
            const d = new Date(row.available_date);
            const [startH, startM] = (row.start_time || "00:00").replace('.', ':').split(':').map(Number);
            const [endH, endM] = (row.end_time || "00:00").replace('.', ':').split(':').map(Number);
            const duration = (endH + (endM || 0) / 60) - (startH + (startM || 0) / 60);
            const tutorIndex = allTutors.findIndex(t => t.id === row.tutor_id);

            events.push({
                id: `sp-${row.id}`,
                date: d,
                startTime: row.start_time.slice(0, 5).replace('.', ':'),
                duration: duration,
                subject_name: row.nickname ? `${row.nickname} (${row.full_name}) - พิเศษ` : `${row.full_name} - พิเศษ`,
                nickname: `ID: ${row.idtutor}`,
                tutor_id: row.tutor_id,
                full_name: row.full_name,
                color: getTutorColorByIndex(tutorIndex),
                type: 'specific',
                note: row.note || ''
            });
        });
        return events;
    };

    const generateDetailedTutorEvents = (profile: any, recurring: any[], dateSpecific: any) => {
        const events: any[] = [];
        const today = new Date();
        const startRange = new Date(today);
        startRange.setMonth(today.getMonth() - 2);
        const endRange = new Date(today);
        endRange.setMonth(today.getMonth() + 6);
        const thaiDays = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

        for (let d = new Date(startRange); d <= endRange; d.setDate(d.getDate() + 1)) {
            const dayName = thaiDays[d.getDay()];
            const dateKey = d.toISOString().split('T')[0];
            const specificSlots = dateSpecific[dateKey];
            if (specificSlots && specificSlots.length > 0) {
                specificSlots.forEach((slot: any, idx: number) => {
                    const [startH, startM] = (slot.start_time || "00:00").replace('.', ':').split(':').map(Number);
                    const [endH, endM] = (slot.end_time || "00:00").replace('.', ':').split(':').map(Number);
                    const duration = (endH + (endM || 0) / 60) - (startH + (startM || 0) / 60);

                    events.push({
                        id: `sp-${dateKey}-${idx}`,
                        date: new Date(d),
                        startTime: slot.start_time.slice(0, 5).replace('.', ':'),
                        duration: duration,
                        subject_name: "(พิเศษ) Available",
                        nickname: `ID: ${profile.idtutor}`,
                        tutor_id: profile.id,
                        full_name: profile.full_name,
                        color: getTutorColorByIndex(allTutors.findIndex(t => t.id === profile.id)),
                        type: 'specific',
                        note: slot.note || ''
                    });
                });
                continue;
            }

            const recurringSlots = recurring.filter((r: any) => r.day_of_week === dayName);
            recurringSlots.forEach((row: any, idx: number) => {
                const [startH, startM] = (row.start_time || "00:00").replace('.', ':').split(':').map(Number);
                const [endH, endM] = (row.end_time || "00:00").replace('.', ':').split(':').map(Number);
                const duration = (endH + (endM || 0) / 60) - (startH + (startM || 0) / 60);

                events.push({
                    id: `rec-${dateKey}-${idx}`,
                    date: new Date(d),
                    startTime: row.start_time.slice(0, 5).replace('.', ':'),
                    duration: duration,
                    subject_name: "Available",
                    nickname: `ID: ${profile.idtutor}`,
                    tutor_id: profile.id,
                    full_name: profile.full_name,
                    color: getTutorColorByIndex(allTutors.findIndex(t => t.id === profile.id)),
                    type: 'recurring',
                    note: row.note || ''
                });
            });
        }
        return events;
    };

    const renderTutorAvailabilityWeekView = () => {
        let startOfWeek = new Date(tutorScheduleDate);
        startOfWeek.setDate(tutorScheduleDate.getDate() - tutorScheduleDate.getDay());

        const days = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            days.push(d);
        }

        return (
            <div className="grid grid-cols-7 gap-0 border rounded-lg overflow-hidden min-w-[800px]">
                {['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'].map((d, i) => (
                    <div key={d} className={`bg-purple-100 text-center py-2 font-bold text-purple-600 border-b border-r last:border-r-0`}>{d}</div>
                ))}
                {days.map((day, idx) => {
                    const isToday = isSameDay(day, new Date());
                    const dayEvents = tutorAvailabilityEvents.filter(e => isSameDay(e.date, day));

                    return (
                        <div key={idx} className={`border-r last:border-r-0 border-b last:border-b-0 p-2 min-h-[150px] relative ${isToday ? 'bg-purple-50' : 'bg-white'}`}>
                            <div className={`text-center font-bold mb-2 ${isToday ? 'text-purple-600' : 'text-gray-700'}`}>
                                {day.getDate()}
                            </div>
                            <div className="space-y-1">
                                {dayEvents.map((ev: any) => (
                                    <div
                                        key={ev.id}
                                        onClick={() => setSelectedTutorEvent(ev)}
                                        className={`rounded p-1 text-[9px] shadow-sm border-l-2 cursor-pointer hover:shadow-md transition-shadow ${ev.color} ${ev.type === 'specific' ? 'border-l-4' : ''}`}
                                    >
                                        <div className="font-bold truncate text-[10px]">{ev.startTime}</div>
                                        <div className="truncate font-medium">{ev.full_name}</div>
                                        <div className="truncate text-gray-500">{ev.subject_name}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )
                })}
            </div>
        )
    };

    const renderTutorAvailabilityMonthView = () => {
        const year = tutorScheduleDate.getFullYear();
        const month = tutorScheduleDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDay = firstDay.getDay();
        const totalDays = lastDay.getDate();

        const days = [];
        // Padding
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`pad-${i}`} className="bg-gray-50 min-h-[100px] border-r border-b"></div>);
        }

        for (let i = 1; i <= totalDays; i++) {
            const day = new Date(year, month, i);
            const isToday = isSameDay(day, new Date());
            const dayEvents = tutorAvailabilityEvents.filter(e => isSameDay(e.date, day));

            days.push(
                <div key={i} className={`p-1 min-h-[100px] border-r border-b relative ${isToday ? 'bg-purple-50' : 'bg-white'}`}>
                    <div className={`text-left text-xs font-bold mb-1 ${isToday ? 'text-purple-600' : 'text-gray-700'}`}>{i}</div>
                    <div className="space-y-0.5">
                        {dayEvents.map((ev: any) => (
                            <div
                                key={ev.id}
                                onClick={() => setSelectedTutorEvent(ev)}
                                className={`rounded px-1 text-[8px] truncate cursor-pointer hover:shadow-sm transition-shadow ${ev.color}`}
                                title={`${ev.startTime} ${ev.full_name} - ${ev.subject_name}`}
                            >
                                <span className="font-semibold">{ev.startTime}</span> {ev.full_name}
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        return (
            <div className="border rounded-lg overflow-hidden min-w-[800px]">
                <div className="grid grid-cols-7 bg-purple-50 border-b">
                    {['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'].map(d => (
                        <div key={d} className="py-2 text-center text-sm font-bold text-purple-600 border-r last:border-r-0">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7">
                    {days}
                </div>
            </div>
        )
    };

    async function handleSaveEdit(updatedStudent: any, updatedSubjects?: any[]) {
        if (!selectedStudent) return;
        try {
            const res = await fetch("/api/admin/update", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ keystudentID: selectedStudent.keystudentID, student: updatedStudent, subjects: updatedSubjects }),
            });
            const j = await res.json();
            if (j.ok) { await fetchData(); setSelectedStudent(null); }
            else { alert("Update error: " + (j.error || "unknown")); }
        } catch (err) { console.error(err); alert("เกิดข้อผิดพลาด"); }
    }

    function downloadCSV() {
        const headers = ["keystudentID", "fullname", "phone", "classroom", "subjects", "total_fee", "paid_fee", "status", "payment_status"];
        const rows = data.map((r) => {
            const subs = (r.subjects || []).map((s: any) => `${s.subject_name || "-"}(${s.tutor_name || "-"})`).join(" | ");
            return [
                r.keystudentID,
                r.fullname,
                r.phone || "",
                r.classroom || "",
                subs,
                r.total_fee || 0,
                r.paid_fee || 0,
                r.status || "",
                r.payment_status || ""
            ];
        });
        const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `students_export_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    const filteredStudents = data.filter(student => {
        // 1. Filter by Status
        if (filterStatus !== 'all' && student.studentscol !== filterStatus) return false;

        // 2. Filter by Search Query
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const id = (student.keystudentID || '').toLowerCase();
            const name = (student.fullname || '').toLowerCase();
            const nick = (student.nickname || '').toLowerCase();

            // Check if any field includes the query
            return id.includes(query) || name.includes(query) || nick.includes(query);
        }

        return true;
    });

    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);



    if (!mounted) return <div className="p-10 text-center text-gray-700">Loading Admin Dashboard...</div>;

    return (
        <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 p-4 md:p-8">

            <div className="max-w-6xl mx-auto">
                <div className="text-center mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                        หน้าจัดการข้อมูลแอดมินดูแลระบบ
                    </h1>
                    {/* <p className="text-gray-600">สถานีบันทอดวางตอนใส่ตัวเตอร์พร้าวกลอย</p> */}
                </div>

                {/* View Tabs and Action Buttons */}
                <div className="flex justify-between items-center gap-3 mb-6">
                    {/* Left side - View Tabs */}
                    <div className="flex gap-3">
                        <button
                            onClick={() => setActiveView('students')}
                            className={`px-6 py-3 rounded-lg font-medium transition-all ${activeView === 'students'
                                ? 'bg-blue-600 text-white shadow-lg'
                                : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            👨‍🎓 นักเรียน ({filteredStudents.length} คน)
                        </button>
                        <button
                            onClick={() => setActiveView('tutors')}
                            className={`px-6 py-3 rounded-lg font-medium transition-all ${activeView === 'tutors'
                                ? 'bg-purple-600 text-white shadow-lg'
                                : 'bg-white text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            👨‍🏫 ติวเตอร์ ({approvedTutors.length} คน)
                        </button>
                    </div>

                    {/* Right side - Action Buttons */}
                    <div className="flex gap-3">
                        <button
                            onClick={() => setCourseModalOpen(true)}
                            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg shadow-md transition-all duration-200 font-medium"
                        >
                            📚 จัดการคอร์สเรียน
                        </button>

                        <button
                            onClick={() => setReportsModalOpen(true)}
                            className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg shadow-md transition-all duration-200 font-medium"
                        >
                            📝 Report
                        </button>

                        <button
                            onClick={() => router.push('/')}
                            className="flex items-center bg-gray-700 hover:bg-gray-800 text-white px-6 py-3 rounded-lg shadow-md transition-all duration-200 font-medium"
                        >
                            <LuUser className="mr-2" /> กลับหน้าหลัก
                        </button>
                    </div>
                </div>

                {/* Students View */}
                {activeView === 'students' && (
                    <div className="mb-8">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-2xl font-bold text-gray-800">รายชื่อนักเรียนทั้งหมด ({filteredStudents.length} คน)</h2>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="ค้นหา (รหัส, ชื่อ, ชื่อเล่น)..."
                                    className="border border-red-500 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 bg-white"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <button
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200 font-medium text-sm"
                                    onClick={() => setPeopleModalOpen(true)}
                                >
                                    📚 จัดการนักเรียน
                                </button>
                                <button
                                    className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200 font-medium text-sm"
                                    onClick={() => router.push('/student/apply')}
                                >
                                    + เพิ่มนักเรียน
                                </button>
                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className={`border border-gray-300 rounded-lg px-4 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 font-medium ${filterStatus === 'confirmed' ? 'bg-green-100 text-green-700 border-green-300' :
                                        filterStatus === 'pending' ? 'bg-orange-100 text-orange-700 border-orange-300' :
                                            'bg-white text-gray-700'
                                        }`}
                                >
                                    <option value="all" className="bg-white text-gray-700">ทั้งหมด</option>
                                    <option value="confirmed" className="bg-white text-gray-700">ยืนยันแล้ว</option>
                                    <option value="pending" className="bg-white text-gray-700">รอยืนยัน</option>
                                </select>
                            </div>
                        </div>


                        {filteredStudents.length === 0 ? (
                            <div className="text-center p-8 bg-white rounded-xl shadow">
                                <p className="text-gray-700">ไม่มีรายชื่อนักเรียนในสถานะนี้</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                {filteredStudents.map((student, index) => (
                                    <div key={student.keystudentID || index} className="bg-white rounded-xl shadow-lg border border-gray-300 p-4 hover:shadow-xl transition-shadow">
                                        {/* Header */}
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex-1">
                                                <h3 className="font-bold text-gray-800 text-lg">{student.fullname || 'ไม่ระบุชื่อ'}</h3>
                                                <p className="text-xs text-gray-700">รหัส: {student.keystudentID}</p>
                                            </div>
                                            <span className={`text-xs px-3 py-1 rounded-full ${student.studentscol === 'confirmed'
                                                ? 'bg-green-500 text-white'
                                                : 'bg-orange-500 text-white'
                                                }`}>
                                                {student.studentscol === 'confirmed' ? 'ยืนยันแล้ว' : 'รอยืนยัน'}
                                            </span>
                                        </div>

                                        {/* Details */}
                                        <div className="space-y-2 text-sm">
                                            <div className="flex items-start">
                                                <span className="font-semibold text-gray-600 w-24 flex-shrink-0">ชื่อเล่น:</span>
                                                <span className="text-gray-800">{student.nickname || '-'}</span>
                                            </div>

                                            <div className="flex items-start">
                                                <span className="font-semibold text-gray-600 w-24 flex-shrink-0">โทรศัพท์:</span>
                                                <span className="text-gray-800">{student.phone || '-'}</span>
                                            </div>

                                            <div className="flex items-start">
                                                <span className="font-semibold text-gray-600 w-24 flex-shrink-0">ชั้นเรียน:</span>
                                                <span className="text-gray-800">{student.classroom || '-'}</span>
                                            </div>

                                            <div className="flex items-start">
                                                <span className="font-semibold text-gray-600 w-24 flex-shrink-0">โรงเรียน:</span>
                                                <span className="text-gray-800">{student.school || '-'}</span>
                                            </div>

                                            <div className="flex items-start">
                                                <span className="font-semibold text-gray-600 w-24 flex-shrink-0">จำนวนวิชา:</span>
                                                <span className="text-gray-800">{(student.subjects || []).length} วิชา</span>
                                            </div>
                                        </div>

                                        {/* Subjects */}
                                        {student.subjects && student.subjects.length > 0 && (
                                            <div className="mt-3 pt-3 border-t border-gray-300">
                                                <p className="font-semibold text-gray-600 text-sm mb-2">วิชาที่ลงทะเบียน:</p>
                                                <div className="flex flex-wrap gap-1">
                                                    {student.subjects.map((subj: any, idx: number) => (
                                                        <span key={idx} className={`text-xs px-2 py-1 rounded ${subj.payment_status === 'paid'
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-red-100 text-red-800'
                                                            }`}>
                                                            {subj.subject_name}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Payment info */}
                                        <div className="mt-3 pt-3 border-t border-gray-300 space-y-1 text-xs text-gray-600">
                                            <div>
                                                <span className="font-semibold">ค่าเรียนรวม:</span> {Number(student.total_fee || 0).toLocaleString()} บาท
                                            </div>
                                            <div>
                                                <span className="font-semibold">ชำระแล้ว:</span> <span className="text-green-600 font-bold">{Number(student.paid_fee || 0).toLocaleString()} บาท</span>
                                            </div>
                                            <div>
                                                <span className="font-semibold">คงเหลือ:</span> <span className="text-red-600 font-bold">{(Number(student.total_fee || 0) - Number(student.paid_fee || 0)).toLocaleString()} บาท</span>
                                            </div>
                                        </div>

                                        {/* Action buttons */}
                                        <div className="mt-4 flex gap-2">
                                            <button
                                                onClick={() => setSelectedStudent(student)}
                                                className="text-xs px-2 py-1 bg-blue-600 text-white rounded"
                                            >
                                                ดูรายละเอียด
                                            </button>
                                            <button
                                                onClick={() => { setSelectedStudent(student); setPaymentModalOpen(true); }}
                                                className="text-xs px-2 py-1 bg-green-600 text-white rounded"
                                            >
                                                ชำระเงิน
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Tutors View */}
                {activeView === 'tutors' && (
                    <div className="mb-8">

                        {/* Sub-view Content */}
                        {tutorSubView === 'list' && (
                            <>
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-2xl font-bold text-gray-800">ติวเตอร์ทั้งหมด ({approvedTutors.length} คน)</h2>
                                    <div className="flex gap-2">
                                        <div className="relative">
                                            <input
                                                type="text"
                                                placeholder="ค้นหาชื่อ, ชื่อเล่น, วิชา..."
                                                value={tutorSearchQuery}
                                                onChange={(e) => setTutorSearchQuery(e.target.value)}
                                                className="border border-gray-300 rounded-lg py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-purple-200 w-64 shadow-sm"
                                            />
                                            <svg className="w-5 h-5 text-gray-400 absolute left-3 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                                            </svg>
                                        </div>
                                        <button
                                            onClick={() => setTutorSubView('manage')}
                                            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200 font-medium text-sm"
                                        >
                                            ⚙️ จัดการข้อมูลติวเตอร์
                                        </button>
                                        <button
                                            onClick={() => setTutorSubView('schedule')}
                                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200 font-medium text-sm"
                                        >
                                            📅 ตารางตารางสอน
                                        </button>
                                    </div>
                                </div>
                                {loadingTutors ? (
                                    <div className="text-center p-8 bg-white rounded-xl shadow">
                                        <p className="text-gray-700">กำลังโหลดข้อมูล...</p>
                                    </div>
                                ) : approvedTutors.length === 0 ? (
                                    <div className="text-center p-8 bg-white rounded-xl shadow">
                                        <p className="text-gray-700">ไม่มีรายชื่อตัวเตอร์ที่ได้รับการอนุมัติ</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                        {approvedTutors.filter(t => {
                                            const q = tutorSearchQuery.toLowerCase();
                                            return !q ||
                                                (t.full_name && t.full_name.toLowerCase().includes(q)) ||
                                                (t.nickname && t.nickname.toLowerCase().includes(q)) ||
                                                (t.subjects_taught && Array.isArray(t.subjects_taught) && t.subjects_taught.some((s: string) => s.toLowerCase().includes(q))) ||
                                                (t.subjects_taught && typeof t.subjects_taught === 'string' && t.subjects_taught.toLowerCase().includes(q));
                                        }).map((tutor, index) => (
                                            <div key={tutor.id || index} className="bg-white rounded-xl shadow-lg border border-gray-300 p-4 hover:shadow-xl transition-shadow">
                                                {/* Header with name and status */}
                                                <div className="flex flex-col items-center mb-4">
                                                    <div className="w-24 h-24 rounded-full overflow-hidden mb-3 border-4 border-purple-100 shadow-sm relative bg-gray-50">
                                                        {tutor.profile_picture ? (
                                                            <img
                                                                src={tutor.profile_picture}
                                                                alt={tutor.full_name}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/150?text=No+Image'; }}
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-gray-300">
                                                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <h3 className="font-bold text-gray-800 text-lg text-center mb-1">{tutor.full_name || 'ไม่ระบุชื่อ'}</h3>

                                                    <div className="flex flex-col items-center gap-1 text-sm text-gray-600">
                                                        <div className="flex items-center gap-2">
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path></svg>
                                                            <span>{tutor.phone || '-'}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                                                            <span>{tutor.email || '-'}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Subjects taught */}
                                                {tutor.subjects_taught && (
                                                    <div className="mt-3 pt-3 border-t border-gray-300">
                                                        <p className="font-semibold text-gray-600 text-sm mb-2">วิชาที่สอน:
                                                            {(Array.isArray(tutor.subjects_taught) ? tutor.subjects_taught : [tutor.subjects_taught]).map((subject, idx) => (
                                                                <span key={idx} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                                                    {subject}
                                                                </span>
                                                            ))}
                                                        </p>
                                                        <p className="font-semibold text-gray-600 text-sm mb-2">เรทค่าจ้าง:
                                                            {(Array.isArray(tutor.hourly_rate) ? tutor.hourly_rate : [tutor.hourly_rate]).map((subject, idx) => (
                                                                <span key={idx} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                                                    {subject}
                                                                </span>
                                                            ))}
                                                        </p>
                                                        {/* <div className="flex flex-wrap gap-1">
                                                            {(Array.isArray(tutor.hourly_rate) ? tutor.hourly_rate : [tutor.hourly_rate]).map((subject, idx) => (
                                                                <span key={idx} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                                                    {subject}
                                                                </span>
                                                            ))}
                                                        </div> */}

                                                    </div>
                                                )}

                                                {/* Additional info */}
                                                <div className="mt-3 pt-3 border-t border-gray-300 space-y-1 text-xs text-gray-600">
                                                    {tutor.schedule && (
                                                        <div>
                                                            <span className="font-semibold">ตารางสอน:</span> {tutor.schedule}
                                                        </div>
                                                    )}
                                                    {tutor.price && (
                                                        <div>
                                                            <span className="font-semibold">ราคา:</span> {tutor.price}
                                                        </div>
                                                    )}
                                                    {tutor.teaching_method && (
                                                        <div>
                                                            <span className="font-semibold">วิธีสอน:</span> {tutor.teaching_method}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Action buttons removed as requested */}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}

                        {tutorSubView === 'manage' && (
                            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-bold text-gray-800 font-primary">จัดการข้อมูลติวเตอร์</h2>
                                    <button
                                        onClick={() => setTutorSubView('list')}
                                        className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200 font-medium text-sm"
                                    >
                                        🏠 กลับไปหน้ารายชื่อ
                                    </button>
                                </div>

                                {/* Create/Edit Form */}
                                <div id="tutor-form-section" className="bg-gray-50 p-6 rounded-xl border border-gray-200 mb-8 shadow-sm">
                                    <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                        <div className="w-2 h-6 bg-purple-600 rounded-full"></div>
                                        {editingTutorId ? 'แก้ไขข้อมูลติวเตอร์' : 'สร้างบัญชีติวเตอร์ใหม่'}
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-gray-500 ml-1">ID Tutor (ระบบ)</label>
                                            <input className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-purple-200 outline-none transition-all" placeholder="T001..." value={newTutorForm.idtutor} onChange={e => setNewTutorForm({ ...newTutorForm, idtutor: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-gray-500 ml-1">รหัสผ่าน (Password)</label>
                                            <input
                                                type="text"
                                                className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                                                placeholder={editingTutorId ? "เปลี่ยนรหัสผ่าน (เว้นว่างถ้ารหัสเดิม)" : "กำหนดรหัสผ่าน"}
                                                value={newTutorForm.password || ''}
                                                onChange={e => setNewTutorForm({ ...newTutorForm, password: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-gray-500 ml-1">ชื่อ-นามสกุล (Full Name)</label>
                                            <input className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-purple-200 outline-none transition-all" placeholder="ชื่อ นามสกุล" value={newTutorForm.full_name} onChange={e => setNewTutorForm({ ...newTutorForm, full_name: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-gray-500 ml-1">ชื่อเล่น (Nickname)</label>
                                            <input className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-purple-200 outline-none transition-all" placeholder="ชื่อเล่น" value={newTutorForm.nickname} onChange={e => setNewTutorForm({ ...newTutorForm, nickname: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-gray-500 ml-1">เบอร์โทรศัพท์ (Phone)</label>
                                            <input className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-purple-200 outline-none transition-all" placeholder="08x-xxx-xxxx" value={newTutorForm.phone} onChange={e => setNewTutorForm({ ...newTutorForm, phone: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-gray-500 ml-1">เรทค่าสอน (Hourly Rate)</label>
                                            <input className="w-full border p-2.5 rounded-lg focus:ring-2 focus:ring-purple-200 outline-none transition-all" placeholder="300" type="number" value={newTutorForm.hourly_rate} onChange={e => setNewTutorForm({ ...newTutorForm, hourly_rate: e.target.value })} />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-semibold text-gray-500 ml-1">วิชาที่สอน</label>
                                            <div className="flex gap-2">
                                                <input
                                                    className="border p-2.5 rounded-lg flex-1 focus:ring-2 focus:ring-purple-200 outline-none transition-all"
                                                    placeholder="เพิ่มวิชา..."
                                                    value={subjectInput}
                                                    onChange={e => setSubjectInput(e.target.value)}
                                                    onKeyPress={e => e.key === 'Enter' && addSubjectToTutor()}
                                                />
                                                <button onClick={addSubjectToTutor} className="bg-purple-600 hover:bg-purple-700 text-white px-4 rounded-lg transition-colors shadow-sm">+</button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Subjects List */}
                                    {newTutorForm.subjects_taught.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mb-6 p-3 bg-white rounded-lg border border-gray-100">
                                            {newTutorForm.subjects_taught.map((sub, idx) => (
                                                <span key={idx} className="bg-purple-50 text-purple-700 text-xs px-2.5 py-1.5 rounded-full border border-purple-100 flex items-center gap-1.5 font-medium">
                                                    {sub}
                                                    <button onClick={() => setNewTutorForm({ ...newTutorForm, subjects_taught: newTutorForm.subjects_taught.filter((_, i) => i !== idx) })} className="hover:text-red-500 transition-colors">×</button>
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex gap-3">
                                        <button onClick={createTutor} className={`flex-1 py-3 rounded-xl text-white font-bold transition-all shadow-md ${editingTutorId ? 'bg-orange-500 hover:bg-orange-600' : 'bg-purple-600 hover:bg-purple-700'}`}>
                                            {editingTutorId ? 'บันทึกการแก้ไขข้อมูล' : 'สร้างบัญชีติวเตอร์ใหม่'}
                                        </button>
                                        {editingTutorId && (
                                            <button onClick={cancelEditTutor} className="bg-gray-400 hover:bg-gray-500 text-white px-6 rounded-xl font-bold transition-all shadow-md">ยกเลิก</button>
                                        )}
                                    </div>

                                    {createdCredentials && (
                                        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800 shadow-inner">
                                            <div className="flex items-center gap-2 mb-2 font-bold">
                                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                                                สร้างบัญชีสำเร็จ!
                                            </div>
                                            <div className="grid grid-cols-2 gap-4 text-sm mt-1 bg-white p-3 rounded-lg border border-green-100">
                                                <div><span className="text-gray-500">Username:</span> <code className="font-bold bg-gray-50 px-1.5 py-0.5 rounded">{createdCredentials.username}</code></div>
                                                <div><span className="text-gray-500">Password:</span> <code className="font-bold bg-gray-50 px-1.5 py-0.5 rounded">{createdCredentials.password}</code></div>
                                            </div>
                                            <p className="text-xs mt-3 text-green-600">* กรุณาจดบันทึกหรือส่งข้อมูลนี้ให้ติวเตอร์ทันที (รหัสผ่านจะไม่สามารถดูได้อีก)</p>
                                        </div>
                                    )}
                                </div>

                                {/* Manage Tutor Search Filter */}
                                <div className="mb-4">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="ค้นหาชื่อ, ชื่อเล่น, ID, หรือวิชาที่สอน..."
                                            value={manageTutorSearchQuery}
                                            onChange={(e) => setManageTutorSearchQuery(e.target.value)}
                                            className="w-full border p-2.5 pl-10 rounded-lg focus:ring-2 focus:ring-purple-200 outline-none transition-all shadow-sm"
                                        />
                                        <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                                        </svg>
                                    </div>
                                </div>

                                {/* Tutors Table */}
                                <div className="overflow-hidden border border-gray-200 rounded-xl shadow-sm">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
                                            <tr>
                                                <th className="px-6 py-4 font-bold">ID / ชื่อเล่น</th>
                                                <th className="px-6 py-4 font-bold">ชื่อ-นามสกุล</th>
                                                <th className="px-6 py-4 font-bold">เบอร์โทร</th>
                                                <th className="px-6 py-4 font-bold">เรทค่าจ้าง</th>
                                                <th className="px-6 py-4 font-bold">วิชาที่สอน</th>
                                                <th className="px-6 py-4 font-bold text-center">จัดการ</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {allTutors.filter(t => {
                                                const q = manageTutorSearchQuery.toLowerCase();
                                                if (!q) return true;
                                                const subjects = Array.isArray(t.subjects_taught) ? t.subjects_taught : (typeof t.subjects_taught === 'string' ? JSON.parse(t.subjects_taught || '[]') : []);
                                                return (
                                                    (t.full_name && t.full_name.toLowerCase().includes(q)) ||
                                                    (t.nickname && t.nickname.toLowerCase().includes(q)) ||
                                                    (t.idtutor && t.idtutor.toLowerCase().includes(q)) ||
                                                    (subjects.some((s: any) => typeof s === 'string' && s.toLowerCase().includes(q)))
                                                );
                                            }).map((t, idx) => (
                                                <tr key={t.id || idx} className="hover:bg-purple-50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-gray-800">{t.idtutor}</div>
                                                        <div className="text-xs text-gray-500">{t.nickname || '-'}</div>
                                                    </td>
                                                    <td className="px-6 py-4 font-medium text-gray-800">{t.full_name}</td>
                                                    <td className="px-6 py-4 text-gray-600">{t.phone || '-'}</td>
                                                    <td className="px-6 py-4 font-bold text-purple-600">
                                                        {t.hourly_rate ? `${Number(t.hourly_rate).toLocaleString()} ฿` : '-'}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex flex-wrap gap-1">
                                                            {(Array.isArray(t.subjects_taught) ? t.subjects_taught : (typeof t.subjects_taught === 'string' ? JSON.parse(t.subjects_taught || '[]') : [])).map((sub: string, i: number) => (
                                                                <span key={i} className="bg-blue-50 text-blue-700 text-[10px] px-2 py-0.5 rounded border border-blue-100">
                                                                    {sub}
                                                                </span>
                                                            ))}
                                                            {(!t.subjects_taught || (Array.isArray(t.subjects_taught) && t.subjects_taught.length === 0)) && '-'}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex justify-center gap-2">
                                                            <button onClick={() => startEditTutor(t)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors" title="แก้ไข">
                                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                                                            </button>
                                                            <button onClick={() => deleteTutor(t.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors" title="ลบ">
                                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                            {allTutors.length === 0 && (
                                                <tr>
                                                    <td colSpan={6} className="px-6 py-10 text-center text-gray-500 bg-gray-50 italic">ไม่พบข้อมูลติวเตอร์</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {tutorSubView === 'schedule' && (
                            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-bold text-gray-800 font-primary">ตารางตารางสอนติวเตอร์</h2>
                                    <button
                                        onClick={() => setTutorSubView('list')}
                                        className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg shadow-md transition-all duration-200 font-medium text-sm"
                                    >
                                        🏠 กลับไปหน้ารายชื่อ
                                    </button>
                                </div>
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                                    <div className="flex flex-wrap gap-2">
                                        <select
                                            className="border p-2 rounded-lg bg-white shadow-sm outline-none focus:ring-2 focus:ring-purple-200"
                                            value={tutorScheduleFilterTutor}
                                            onChange={e => setTutorScheduleFilterTutor(e.target.value)}
                                        >
                                            <option value="all">ติวเตอร์ทุกคน</option>
                                            {allTutors.filter(t => t.status === 'approved').map(t => (
                                                <option key={t.id} value={t.id}>{t.nickname ? `${t.nickname} (${t.full_name})` : t.full_name}</option>
                                            ))}
                                        </select>
                                        <div className="flex border rounded-lg overflow-hidden shadow-sm">
                                            <button onClick={() => setTutorScheduleViewMode('week')} className={`px-4 py-2 text-sm font-bold transition-colors ${tutorScheduleViewMode === 'week' ? 'bg-purple-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>สัปดาห์</button>
                                            <button onClick={() => setTutorScheduleViewMode('month')} className={`px-4 py-2 text-sm font-bold transition-colors ${tutorScheduleViewMode === 'month' ? 'bg-purple-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>เดือน</button>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center mb-4 p-3 bg-purple-50 rounded-xl border border-purple-100 shadow-inner">
                                    <button onClick={() => { const d = new Date(tutorScheduleDate); d.setDate(d.getDate() - (tutorScheduleViewMode === 'week' ? 7 : 30)); setTutorScheduleDate(d); }} className="p-2 hover:bg-white rounded-full transition-colors text-purple-600"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg></button>
                                    <span className="font-bold text-purple-800 text-lg">
                                        {tutorScheduleViewMode === 'week' ? `สัปดาห์ของ ${tutorScheduleDate.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}` : tutorScheduleDate.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })}
                                    </span>
                                    <button onClick={() => { const d = new Date(tutorScheduleDate); d.setDate(d.getDate() + (tutorScheduleViewMode === 'week' ? 7 : 30)); setTutorScheduleDate(d); }} className="p-2 hover:bg-white rounded-full transition-colors text-purple-600"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg></button>
                                </div>

                                <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-sm bg-gray-50/30 p-1">
                                    {tutorScheduleViewMode === 'week' ? renderTutorAvailabilityWeekView() : renderTutorAvailabilityMonthView()}
                                </div>
                                <div className="mt-4 flex flex-wrap gap-4 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-purple-100 border border-purple-200"></div> ประจำสัปดาห์ (Recurring)</div>
                                    <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-indigo-100 border border-indigo-200"></div> เฉพาะวัน (Specific)</div>
                                    <div className="flex items-center gap-1.5"><span className="italic text-purple-600">* รายละเอียดปฏิทินอ้างอิงตามเวลาไทย (UTC+7)</span></div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>


            <CourseManagementModal open={courseModalOpen} onClose={() => setCourseModalOpen(false)} data={data} />
            <ReportsModal open={reportsModalOpen} onClose={() => setReportsModalOpen(false)} />

            {/* People Management Modal */}
            <PeopleManagementModal
                open={peopleModalOpen}
                onClose={() => setPeopleModalOpen(false)}
                defaultTab={peopleModalDefaultTab}
            />

            {/* Student Detail Modal */}
            {/* Student Detail Modal */}
            {!paymentModalOpen && selectedStudent && (
                <StudentDetailModal
                    student={selectedStudent}
                    onClose={() => setSelectedStudent(null)}
                    onUpdate={() => { fetchData(); }}
                />
            )}

            {/* Payment Modal */}
            <PaymentModal
                open={paymentModalOpen}
                onClose={() => { setPaymentModalOpen(false); setSelectedStudent(null); }}
                student={selectedStudent}
                onSave={handlePayment}
            />

            {/* Tutor Event Popup */}
            {selectedTutorEvent && (
                <TutorEventPopup
                    event={selectedTutorEvent}
                    onClose={() => setSelectedTutorEvent(null)}
                />
            )}
        </div>
    );
}

// ================= Schedule Helper Functions =================
function getColorForSubject(subject: string) {
    if (!subject) return 'bg-gray-100 text-gray-800 border-gray-300';
    const colors = [
        'bg-red-100 text-red-800 border-red-200',
        'bg-orange-100 text-orange-800 border-orange-200',
        'bg-amber-100 text-amber-800 border-amber-200',
        'bg-yellow-100 text-yellow-800 border-yellow-200',
        'bg-lime-100 text-lime-800 border-lime-200',
        'bg-green-100 text-green-800 border-green-200',
        'bg-emerald-100 text-emerald-800 border-emerald-200',
        'bg-teal-100 text-teal-800 border-teal-200',
        'bg-cyan-100 text-cyan-800 border-cyan-200',
        'bg-sky-100 text-sky-800 border-sky-200',
        'bg-blue-100 text-blue-800 border-blue-200',
        'bg-indigo-100 text-indigo-800 border-indigo-200',
        'bg-violet-100 text-violet-800 border-violet-200',
        'bg-purple-100 text-purple-800 border-purple-200',
        'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200',
        'bg-pink-100 text-pink-800 border-pink-200',
        'bg-rose-100 text-rose-800 border-rose-200',
    ];
    let hash = 0;
    for (let i = 0; i < subject.length; i++) {
        hash = subject.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
}

function isSameDay(d1: Date, d2: Date) {
    return d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate();
}

function addHoursToTime(time: string, hoursToAdd: number) {
    if (!time) return "00:00";
    const [h, m] = time.split(':').map(x => parseInt(x));
    const totalMinutes = h * 60 + (m || 0) + (hoursToAdd * 60);
    const newH = Math.floor(totalMinutes / 60) % 24;
    const newM = Math.floor(totalMinutes % 60);
    return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
}

function generateStudentScheduleEvents(students: any[], includeUnpaid: boolean = false) {
    const allEvents: any[] = [];
    const dayMap: { [key: string]: number } = {
        'อาทิตย์': 0, 'จันทร์': 1, 'อังคาร': 2, 'พุธ': 3,
        'พฤหัสบดี': 4, 'ศุกร์': 5, 'เสาร์': 6
    };

    students.forEach(s => {
        // Filter logic:
        // If includeUnpaid is true -> Show All (Paid + Unpaid)
        // If includeUnpaid is false -> Show ONLY Paid
        if (!includeUnpaid && s.payment_status !== 'paid') return;

        if (!s.subjects || !Array.isArray(s.subjects)) return;

        s.subjects.forEach((subj: any) => {
            if (!subj.schedule) return;

            // Parse duration
            let duration = 2; // Default
            if (subj.duration) {
                // Try to parse "1 ชม." or "1.5 ชม." or "90 นาที"
                const dStr = subj.duration.toString().trim();
                const numericPart = parseFloat(dStr.replace(/[^\d.]/g, ''));
                if (!isNaN(numericPart)) {
                    if (dStr.includes('นาที')) {
                        duration = numericPart / 60;
                    } else {
                        duration = numericPart;
                    }
                }
            } else if (subj.time) {
                const parts = subj.time.split('-');
                if (parts.length === 2) {
                    const startH = parseFloat(parts[0].replace(':', '.'));
                    const endH = parseFloat(parts[1].replace(':', '.'));
                    // Simple substraction might fail for minutes, let's do properly
                    const [h1, m1] = parts[0].split(':').map((x: string) => parseInt(x));
                    const [h2, m2] = parts[1].split(':').map((x: string) => parseInt(x));
                    if (!isNaN(h1) && !isNaN(h2)) {
                        const startMin = h1 * 60 + (m1 || 0);
                        const endMin = h2 * 60 + (m2 || 0);
                        duration = (endMin - startMin) / 60;
                    }
                }
            }

            let startTime = "00:00";
            if (subj.time) {
                const parts = subj.time.split('-');
                if (parts.length >= 1) startTime = parts[0].trim();
            }


            let daySpecifics: { [key: number]: { startTime: string, duration: number } } = {};
            let isComplexSchedule = false;
            let targetDays: number[] = [];

            // Check for complex format: "Day:Time|Duration;Day:Time"
            const scheduleStr = typeof subj.schedule === 'string' ? subj.schedule : '';
            if (scheduleStr.includes(':') && scheduleStr.includes(';')) {
                isComplexSchedule = true;
                const daySegments = scheduleStr.split(';');
                daySegments.forEach((seg: string) => {
                    const [dayPart, rest] = seg.split(':');
                    if (dayPart && rest) {
                        const dayName = dayPart.trim();
                        const dayIdx = dayMap[dayName];
                        if (dayIdx !== undefined) {
                            targetDays.push(dayIdx);

                            const [timeStr, durStr] = rest.split('|');
                            const cleanTime = timeStr.trim().replace('.', ':');

                            let specificDur = 0;
                            if (durStr) specificDur = parseFloat(durStr);

                            daySpecifics[dayIdx] = {
                                startTime: cleanTime,
                                duration: specificDur
                            };
                        }
                    }
                });
            } else {
                const days = scheduleStr.split(',').map((d: string) => d.trim());
                targetDays = days.map((d: string) => dayMap[d]).filter((d: number) => d !== undefined);
            }

            if (targetDays.length === 0) return;

            // Determine Total Hours / Limits
            let totalHours = 0;
            if (subj.continuity === 'ครึ่งเทอม') totalHours = 12;
            else if (subj.continuity === 'เต็มเทอม') totalHours = 24;
            else if (subj.totalHours) totalHours = parseFloat(subj.totalHours);
            else if (subj.total_hours) totalHours = parseFloat(subj.total_hours); // Check alternate casing

            // Fallback for custom/short courses if no totalHours specified: try to guess or limit?
            // If totalHours is 0, maybe it's a "forever" course or we should show at least 1?
            // Let's assume a default reasonable limit if 0 (e.g. 10 weeks) or check if they want to show all.
            // But user said "not show all", so assuming there MUST be a limit.
            // If no hours, treat as 1 session? Or maybe 10? Tutors usually set hours.
            if (totalHours <= 0) totalHours = 10; // Fallback default to avoid infinite loop or empty

            // Start Date
            let current = subj.start_date ? new Date(subj.start_date) : new Date();
            // If start date is invalid, fallback to today
            if (isNaN(current.getTime())) current = new Date();

            let hoursRemaining = totalHours;
            let iterations = 0;
            // Safety limit 100 iterations to prevent infinite loops (approx 2 years of weekly classes)

            while (hoursRemaining > 0 && iterations < 150) {
                const currentDayIdx = current.getDay();
                if (targetDays.includes(currentDayIdx)) {

                    // Resolve Time and Duration for this specific event
                    let evtStartTime = startTime;
                    if (isComplexSchedule && daySpecifics[currentDayIdx]) {
                        evtStartTime = daySpecifics[currentDayIdx].startTime;
                    }

                    // Fallback for missing start time if global failed
                    if ((!evtStartTime || evtStartTime === "00:00") && subj.time && !isComplexSchedule) {
                        const parts = subj.time.split('-');
                        if (parts.length >= 1) evtStartTime = parts[0].trim();
                    }

                    let evtDuration = duration;
                    if (isComplexSchedule && daySpecifics[currentDayIdx] && daySpecifics[currentDayIdx].duration > 0) {
                        evtDuration = daySpecifics[currentDayIdx].duration;
                    }

                    allEvents.push({
                        id: `${s.keystudentID}-${subj.subject_name}-${current.toISOString()}`,
                        student_id: s.keystudentID,
                        date: new Date(current),
                        subject_name: subj.subject_name,
                        student_name: s.fullname,
                        nickname: s.nickname,
                        tutor_name: subj.tutor_name,
                        time: subj.time,
                        startTime: evtStartTime,
                        duration: evtDuration, // This will help addHoursToTime calculate correctly
                        raw_duration: subj.duration, // "1 ชม."
                        raw_schedule: subj.schedule, // "ศุกร์, เสาร์"
                        learning_type: subj.learning_type || 'Onsite', // Default if missing
                        group: subj.group || 'N/A', // Default if missing
                        color: getColorForSubject(subj.subject_name)
                    });

                    hoursRemaining -= evtDuration;
                }
                current.setDate(current.getDate() + 1);
                iterations++;
            }
        });
    });
    return allEvents;
}

// ================= People Management Modal =================
function PeopleManagementModal({ open, onClose, defaultTab }: { open: boolean; onClose: () => void; defaultTab?: string }) {
    const [activeTab, setActiveTab] = useState<'students' | 'student_schedule'>('students');

    useEffect(() => {
        if (open && defaultTab) {
            if (defaultTab === 'students' || defaultTab === 'student_schedule') {
                setActiveTab(defaultTab as any);
            } else {
                setActiveTab('students');
            }
        } else if (open) {
            setActiveTab('students');
        }
    }, [open, defaultTab]);

    const [students, setStudents] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    // Student Edit/View State
    const [editingStudentId, setEditingStudentId] = useState<string | null>(null);
    const [viewingStudent, setViewingStudent] = useState<any>(null);

    // Schedule View State
    const [scheduleViewMode, setScheduleViewMode] = useState<'week' | 'month'>('week');
    const [scheduleDate, setScheduleDate] = useState(new Date());
    const [scheduleFilterSubject, setScheduleFilterSubject] = useState('all');
    const [includeUnpaid, setIncludeUnpaid] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<any>(null); // For popup

    // Student Form State
    const [newStudentForm, setNewStudentForm] = useState({ keystudentID: '', fullname: '', nickname: '', phone: '', classroom: '', password: '' });
    const [uniqueSubjects, setUniqueSubjects] = useState<string[]>([]);
    const [studentModalSearchQuery, setStudentModalSearchQuery] = useState(''); // Student Modal Search State

    useEffect(() => {
        if (open) {
            fetchStudents();
        }
    }, [open]);

    const studentScheduleEvents = useMemo(() => {
        if (!students) return [];
        return generateStudentScheduleEvents(students, includeUnpaid);
    }, [students, includeUnpaid]);

    useEffect(() => {
        if (students.length > 0) {
            // Extract unique subjects for filter
            const subjects = new Set<string>();
            students.forEach(s => {
                if (s.subjects && Array.isArray(s.subjects)) {
                    s.subjects.forEach((subj: any) => subjects.add(subj.subject_name));
                }
            });
            setUniqueSubjects(Array.from(subjects));
        }
    }, [students]);



    const fetchStudents = async () => {
        try {
            const res = await fetch("/api/admin/students");
            const data = await res.json();
            setStudents(data.students || []);
        } catch (error) {
            console.error("Failed to fetch students", error);
        }
    };

    const startEditStudent = (student: any) => {
        setNewStudentForm({
            keystudentID: student.keystudentID,
            fullname: student.fullname,
            nickname: student.nickname || '',
            phone: student.phone || '',
            classroom: student.classroom || '',
            password: ''
        });
        setEditingStudentId(student.keystudentID);
        // Scroll to form
        const formEl = document.getElementById('student-form-section');
        if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
    };

    const cancelEditStudent = () => {
        setNewStudentForm({ keystudentID: '', fullname: '', nickname: '', phone: '', classroom: '', password: '' });
        setEditingStudentId(null);
    };

    const createStudent = async () => {
        if (!newStudentForm.keystudentID || !newStudentForm.fullname) return alert("Please enter Student ID and Full Name");

        if (editingStudentId) {
            // Update logic
            try {
                const res = await fetch("/api/admin/update", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        keystudentID: editingStudentId,
                        student: newStudentForm
                    }),
                });
                const data = await res.json();
                if (data.ok) {
                    alert("แก้ไขข้อมูลนักเรียนสำเร็จ");
                    cancelEditStudent();
                    fetchStudents();
                } else {
                    alert("Update error: " + (data.error || "unknown"));
                }
            } catch (error) {
                console.error("Failed to update student", error);
                alert("เกิดข้อผิดพลาดในการแก้ไข");
            }
        } else {
            // Create logic
            try {
                const res = await fetch("/api/admin/students", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newStudentForm),
                });
                const data = await res.json();
                if (data.ok) {
                    setNewStudentForm({ keystudentID: '', fullname: '', nickname: '', phone: '', classroom: '', password: '' });
                    fetchStudents();
                    alert("Student created successfully");
                } else {
                    alert(data.error);
                }
            } catch (error) {
                console.error("Failed to create student", error);
            }
        }
    };

    const deleteStudent = async (id: string) => {
        if (!confirm("คุณแน่ใจหรือไม่ที่จะลบนักเรียนคนนี้?")) return;
        try {
            const res = await fetch("/api/admin/students", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            if (res.ok) {
                alert("ลบนักเรียนสำเร็จ");
                fetchStudents();
            } else {
                alert("ไม่สามารถลบได้");
            }
        } catch (error) {
            alert("เกิดข้อผิดพลาดในการลบนักเรียน");
        }
    };

    if (!open) return null;

    return (
        <>
            <Modal open={open} onClose={onClose} title="จัดการนักเรียน">
                <div className="flex gap-2 mb-4 border-b pb-2">
                    <button
                        onClick={() => setActiveTab('students')}
                        className={`px-4 py-2 rounded font-medium ${activeTab === 'students' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                    >
                        👨‍🎓 จัดการนักเรียน
                    </button>
                    <button
                        onClick={() => setActiveTab('student_schedule')}
                        className={`px-4 py-2 rounded font-medium ${activeTab === 'student_schedule' ? 'bg-purple-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                    >
                        📅 ตารางเรียนรวม
                    </button>
                </div>

                <div className="min-h-[400px]">

                    {/* Students Tab */}
                    {activeTab === 'students' && (
                        <div className="space-y-6">
                            <div id="student-form-section" className="bg-gray-50 p-4 rounded-lg border">
                                <h4 className="font-bold text-gray-800 mb-4">
                                    {editingStudentId ? `แก้ไขข้อมูลนักเรียน (${editingStudentId})` : 'เพิ่มนักเรียนใหม่'}
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2 mb-4">
                                    <input
                                        className="border p-2 rounded"
                                        placeholder="Student ID"
                                        value={newStudentForm.keystudentID}
                                        onChange={e => setNewStudentForm({ ...newStudentForm, keystudentID: e.target.value })}
                                    // Enabled editing
                                    />
                                    <input className="border p-2 rounded" placeholder="Full Name" value={newStudentForm.fullname} onChange={e => setNewStudentForm({ ...newStudentForm, fullname: e.target.value })} />
                                    <input className="border p-2 rounded" placeholder="Nickname" value={newStudentForm.nickname} onChange={e => setNewStudentForm({ ...newStudentForm, nickname: e.target.value })} />
                                    <input className="border p-2 rounded" placeholder="Phone" value={newStudentForm.phone} onChange={e => setNewStudentForm({ ...newStudentForm, phone: e.target.value })} />
                                    <input className="border p-2 rounded" placeholder="Classroom" value={newStudentForm.classroom} onChange={e => setNewStudentForm({ ...newStudentForm, classroom: e.target.value })} />
                                    <input
                                        type="text"
                                        className="border p-2 rounded"
                                        placeholder={editingStudentId ? "เปลี่ยนรหัสผ่าน (เว้นว่างถ้ารหัสเดิม)" : "กำหนดรหัสผ่าน"}
                                        value={newStudentForm.password}
                                        onChange={e => setNewStudentForm({ ...newStudentForm, password: e.target.value })}
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={createStudent} className={`flex-1 text-white py-2 rounded font-medium ${editingStudentId ? 'bg-orange-500 hover:bg-orange-600' : 'bg-green-600 hover:bg-green-700'}`}>
                                        {editingStudentId ? 'บันทึกการแก้ไข' : '+ เพิ่มนักเรียน'}
                                    </button>
                                    {editingStudentId && (
                                        <button onClick={cancelEditStudent} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded font-medium">
                                            ยกเลิก
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Student Search Filter */}
                            <div className="mb-1">
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="ค้นหาชื่อ, ชื่อเล่น, ID, เบอร์โทร..."
                                        value={studentModalSearchQuery}
                                        onChange={(e) => setStudentModalSearchQuery(e.target.value)}
                                        className="w-full border p-2.5 pl-10 rounded-lg focus:ring-2 focus:ring-purple-200 outline-none transition-all shadow-sm"
                                    />
                                    <svg className="w-5 h-5 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                                    </svg>
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-gray-100 text-gray-600 uppercase">
                                        <tr>
                                            <th className="px-4 py-3">ID</th>
                                            <th className="px-4 py-3">ชื่อ-นามสกุล</th>
                                            <th className="px-4 py-3">ชั้นเรียน</th>
                                            <th className="px-4 py-3">เบอร์โทร</th>
                                            <th className="px-4 py-3">วิชาที่ลง</th>
                                            <th className="px-4 py-3">จัดการ</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {students.filter(s => {
                                            const q = studentModalSearchQuery.toLowerCase();
                                            if (!q) return true;
                                            return (
                                                (s.fullname && s.fullname.toLowerCase().includes(q)) ||
                                                (s.nickname && s.nickname.toLowerCase().includes(q)) ||
                                                (s.keystudentID && s.keystudentID.toLowerCase().includes(q)) ||
                                                (s.phone && s.phone.includes(q))
                                            );
                                        }).map((s) => (
                                            <tr key={s.keystudentID} className="border-b hover:bg-gray-50">
                                                <td className="px-4 py-3 font-medium">{s.keystudentID}</td>
                                                <td className="px-4 py-3">
                                                    <div>{s.fullname}</div>
                                                    <div className="text-xs text-gray-700">{s.nickname}</div>
                                                </td>
                                                <td className="px-4 py-3">{s.classroom}</td>
                                                <td className="px-4 py-3">{s.phone}</td>
                                                <td className="px-4 py-3">{(s.subjects || []).length} วิชา</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => setViewingStudent(s)}
                                                            className="text-white bg-blue-500 hover:bg-blue-600 p-1.5 rounded-full shadow-sm transition-transform hover:scale-105"
                                                            title="ดูข้อมูล"
                                                        >
                                                            <LuEye size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => startEditStudent(s)}
                                                            className="text-white bg-orange-500 hover:bg-orange-600 p-1.5 rounded-full shadow-sm transition-transform hover:scale-105"
                                                            title="แก้ไข"
                                                        >
                                                            <LuPencil size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => deleteStudent(s.keystudentID)}
                                                            className="text-white bg-red-600 hover:bg-red-700 p-1.5 rounded-lg text-xs shadow-sm ml-2"
                                                        >
                                                            ลบ
                                                        </button>
                                                    </div>
                                                </td>

                                            </tr>
                                        ))}
                                        {students.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="px-4 py-8 text-center text-gray-700">ไม่พบรายชื่อนักเรียน</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div >
                    )
                    }

                    {/* Student Schedule Tab */}
                    {
                        activeTab === 'student_schedule' && (() => {
                            const addHoursToTime = (timeStr: string, hours: number) => {
                                if (!timeStr || timeStr === '??:??') return '??:??';
                                const cleanTime = timeStr.replace('.', ':');
                                const [h, m] = cleanTime.split(':').map(Number);
                                if (isNaN(h) || isNaN(m)) return timeStr;
                                const totalMinutes = h * 60 + m + (hours * 60);
                                const newH = Math.floor(totalMinutes / 60) % 24;
                                const newM = Math.floor(totalMinutes % 60);
                                return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
                            };

                            const filteredEvents = studentScheduleEvents.filter(ev => {
                                if (scheduleFilterSubject !== 'all' && ev.subject_name !== scheduleFilterSubject) return false;
                                return true;
                            });

                            const renderWeekView = () => {
                                let startOfWeek = new Date(scheduleDate);
                                startOfWeek.setDate(scheduleDate.getDate() - scheduleDate.getDay());

                                const days = [];
                                for (let i = 0; i < 7; i++) {
                                    const d = new Date(startOfWeek);
                                    d.setDate(startOfWeek.getDate() + i);
                                    days.push(d);
                                }

                                return (
                                    <div className="grid grid-cols-7 gap-0 border rounded-lg overflow-hidden min-w-[800px]">
                                        {['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'].map((d, i) => (
                                            <div key={d} className={`bg-gray-100 text-center py-2 font-bold text-gray-600 border-b border-r last:border-r-0`}>{d}</div>
                                        ))}
                                        {days.map((day, idx) => {
                                            const isToday = isSameDay(day, new Date());
                                            const dayEvents = filteredEvents.filter(e => isSameDay(e.date, day));

                                            return (
                                                <div key={idx} className={`border-r last:border-r-0 border-b last:border-b-0 p-2 min-h-[150px] relative ${isToday ? 'bg-blue-50' : 'bg-white'}`}>
                                                    <div className={`text-center font-bold mb-2 ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>
                                                        {day.getDate()}
                                                    </div>
                                                    <div className="space-y-1">
                                                        {dayEvents.map((ev: any) => (
                                                            <div
                                                                key={ev.id}
                                                                onClick={() => setSelectedEvent(ev)}
                                                                className={`rounded p-1 text-xs shadow-sm border-l-4 cursor-pointer hover:opacity-80 transition-opacity ${ev.color.replace('bg-', 'bg-opacity-20 bg-').replace('text-', 'text-').replace('border-', 'border-l-')}`} style={{ backgroundColor: 'var(--tw-bg-opacity, 1)' }}
                                                            >
                                                                <div className="font-bold truncate text-[10px]">{ev.student_id}</div>
                                                                <div className="truncate text-gray-600 text-[9px]">{ev.nickname}</div>
                                                                <div className="truncate text-[9px] text-gray-700">{ev.subject_name}</div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )
                            };

                            const renderMonthView = () => {
                                const year = scheduleDate.getFullYear();
                                const month = scheduleDate.getMonth();
                                const firstDay = new Date(year, month, 1);
                                const lastDay = new Date(year, month + 1, 0);
                                const startDay = firstDay.getDay();
                                const totalDays = lastDay.getDate();

                                const days = [];
                                // Padding
                                for (let i = 0; i < startDay; i++) {
                                    days.push(<div key={`pad-${i}`} className="bg-gray-50 min-h-[100px] border-r border-b"></div>);
                                }

                                for (let i = 1; i <= totalDays; i++) {
                                    const day = new Date(year, month, i);
                                    const isToday = isSameDay(day, new Date());
                                    const dayEvents = filteredEvents.filter(e => isSameDay(e.date, day));

                                    days.push(
                                        <div key={i} className={`p-2 min-h-[100px] border-r border-b relative ${isToday ? 'bg-blue-50' : 'bg-white'}`}>
                                            <div className={`text-left text-sm font-bold mb-1 ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>{i}</div>
                                            <div className="space-y-1">
                                                {dayEvents.map((ev: any) => (
                                                    <div
                                                        key={ev.id}
                                                        onClick={() => setSelectedEvent(ev)}
                                                        className={`rounded px-1.5 py-0.5 text-[10px] truncate cursor-pointer hover:opacity-80 transition-opacity ${ev.color}`}
                                                        title={`${ev.time} ${ev.subject_name} - ${ev.nickname}`}
                                                    >
                                                        <span className="font-semibold block">{ev.student_id}</span>
                                                        <span>{ev.nickname} - {ev.subject_name}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                }

                                return (
                                    <div className="border rounded-lg overflow-hidden min-w-[800px]">
                                        <div className="grid grid-cols-7 bg-gray-100 border-b">
                                            {['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'].map(d => (
                                                <div key={d} className="py-2 text-center text-sm font-bold text-gray-600 border-r last:border-r-0">{d}</div>
                                            ))}
                                        </div>
                                        <div className="grid grid-cols-7">
                                            {days}
                                        </div>
                                    </div>
                                )
                            };


                            return (
                                <div className="space-y-4">
                                    <div className="flex flex-wrap justify-between items-center gap-4 bg-white p-4 rounded-lg border shadow-sm">
                                        <div className="flex items-center gap-4">
                                            <h3 className="font-bold text-xl text-gray-800 flex items-center gap-2">
                                                📅 ตารางเรียนรวม
                                                <span className="text-gray-700 font-normal text-sm">
                                                    ({scheduleDate.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })})
                                                </span>
                                            </h3>
                                            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
                                                <button onClick={() => {
                                                    const d = new Date(scheduleDate);
                                                    if (scheduleViewMode === 'week') d.setDate(d.getDate() - 7);
                                                    else d.setMonth(d.getMonth() - 1);
                                                    setScheduleDate(d);
                                                }} className="p-1 hover:bg-white rounded shadow-sm transition"><LuChevronLeft /></button>
                                                <button onClick={() => setScheduleDate(new Date())} className="px-3 text-sm hover:bg-white rounded shadow-sm transition font-medium">วันนี้</button>
                                                <button onClick={() => {
                                                    const d = new Date(scheduleDate);
                                                    if (scheduleViewMode === 'week') d.setDate(d.getDate() + 7);
                                                    else d.setMonth(d.getMonth() + 1);
                                                    setScheduleDate(d);
                                                }} className="p-1 hover:bg-white rounded shadow-sm transition"><LuChevronRight /></button>
                                            </div>
                                        </div>

                                        <div className="flex gap-2 items-center">
                                            {/* <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer bg-white px-2 py-1 rounded border shadow-sm">
                                                <input
                                                    type="checkbox"
                                                    checked={includeUnpaid}
                                                    onChange={(e) => setIncludeUnpaid(e.target.checked)}
                                                    className="rounded text-pink-600 focus:ring-pink-500"
                                                />
                                                แสดงข้อมูลทั้งหมด
                                            </label> */}

                                            <select
                                                value={scheduleFilterSubject}
                                                onChange={(e) => setScheduleFilterSubject(e.target.value)}
                                                className="border rounded-lg px-3 py-1 text-sm bg-gray-50 cursor-pointer"
                                            >
                                                <option value="all">📚 ทุกวิชา ({uniqueSubjects.length})</option>
                                                {uniqueSubjects.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>

                                            <div className="flex bg-gray-100 rounded-lg p-1">
                                                <button
                                                    onClick={() => setScheduleViewMode('week')}
                                                    className={`px-3 py-1 rounded text-sm font-medium transition flex items-center gap-1 ${scheduleViewMode === 'week' ? 'bg-white shadow text-pink-600' : 'text-gray-600 hover:text-gray-900'}`}
                                                >
                                                    <LuCalendar size={14} /> รายสัปดาห์
                                                </button>
                                                <button
                                                    onClick={() => setScheduleViewMode('month')}
                                                    className={`px-3 py-1 rounded text-sm font-medium transition flex items-center gap-1 ${scheduleViewMode === 'month' ? 'bg-white shadow text-pink-600' : 'text-gray-600 hover:text-gray-900'}`}
                                                >
                                                    <LuCalendar size={14} /> รายเดือน
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* DEBUG INFO */}
                                    <div className="hidden bg-yellow-50 p-2 text-xs font-mono border border-yellow-200 rounded text-yellow-800 mb-2">
                                        <strong>Debug Info:</strong><br />
                                        Events (Current View): {studentScheduleEvents.length}, Subjects: {uniqueSubjects.length}<br />
                                        Total Students: {students.length}<br />
                                        Paid Students: {students.filter(s => s.payment_status === 'paid').length}<br />
                                        Unpaid Students: {students.filter(s => s.payment_status !== 'paid').length}<br />
                                        First Student Status: {students[0]?.payment_status} (Fee: {students[0]?.total_fee}, Paid: {students[0]?.paid_fee})<br />
                                        Current Filter: {includeUnpaid ? 'Showing All' : 'Paid Only'}
                                    </div>

                                    <div className="overflow-x-auto">
                                        {scheduleViewMode === 'week' ? renderWeekView() : renderMonthView()}
                                    </div>

                                    <div className="flex gap-4 text-xs text-gray-700 mt-2">
                                        <div className="flex items-center gap-1">
                                            <div className="w-3 h-3 bg-pink-100 border border-pink-200 rounded"></div>
                                            <span>วิชาเรียน</span>
                                        </div>
                                        <span>* แสดงตารางเรียนที่คาดการณ์ล่วงหน้า 1 ปี</span>
                                    </div>

                                    {/* Details Popup */}
                                    {selectedEvent && (
                                        <div className="fixed inset-0 flex items-center justify-center z-[9999]" style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }} onClick={(e) => { e.stopPropagation(); setSelectedEvent(null); }}>
                                            <div className="bg-white rounded-lg p-6 max-w-lg w-full shadow-xl relative" onClick={e => e.stopPropagation()}>
                                                <button onClick={() => setSelectedEvent(null)} className="absolute top-2 right-2 text-gray-700 hover:text-gray-700 text-xl">×</button>

                                                <h3 className="text-xl font-bold text-red-500 mb-4 font-sans">{selectedEvent.subject_name}</h3>

                                                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                                                    <div className="font-semibold text-gray-700">ติวเตอร์:</div>
                                                    <div>{selectedEvent.tutor_name || '-'}</div>

                                                    <div className="font-semibold text-gray-700">กลุ่ม:</div>
                                                    <div>{selectedEvent.group || '-'}</div>

                                                    <div className="font-semibold text-gray-700">รูปแบบ:</div>
                                                    <div>{selectedEvent.learning_type || '-'}</div>

                                                    <div className="font-semibold text-gray-700">ตารางเรียน:</div>
                                                    <div>{selectedEvent.raw_schedule || '-'}</div>

                                                    <div className="font-semibold text-gray-700">ระยะเวลา:</div>
                                                    <div>{selectedEvent.raw_duration || `${selectedEvent.duration} ชม.`}</div>
                                                </div>

                                                <div className="mt-4 pt-4 border-t">
                                                    <div className="font-semibold text-gray-700 mb-1">เวลา:</div>
                                                    <div className="bg-gray-50 p-2 rounded text-gray-600 font-mono text-xs break-all">
                                                        {selectedEvent.time}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })()
                    }

                </div>

                {/* Student Detail Modal nested inside PeopleManagementModal */}
                {/* Student Detail Modal nested inside PeopleManagementModal */}
                {viewingStudent && (
                    <StudentDetailModal
                        student={viewingStudent}
                        onClose={() => setViewingStudent(null)}
                        onUpdate={() => { fetchStudents(); }}
                    />
                )}
            </Modal >

        </>
    );
}

// ================= Course Management Modal =================
// ================= Utility: Fetch base price =================
const fetchPriceFromAPI = async (classroom: string, group: string, continuity: string, purpose: string) => {
    try {
        const res = await fetch("/api/server3", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ classroom, groupType: group, continuity, purpose }),
        });

        if (!res.ok) {
            console.error("Failed to fetch price from API");
            return 0;
        }
        const data = await res.json();
        return data.price || 0;
    } catch (error) {
        console.error("Error fetching price:", error);
        return 0;
    }
};

interface AttendanceRecord {
    id: number;
    subject_id: number;
    date: string;
    status: string;
}

function CourseManagementModal({ open, onClose, data }: any) {
    const [activeTab, setActiveTab] = useState("checker");
    const [classroom, setClassroom] = useState("ม.ปลาย");
    const [group, setGroup] = useState("เดี่ยว");
    const [continuity, setContinuity] = useState("ใหม่");
    const [purpose, setPurpose] = useState("เพิ่มเกรด");
    const [price, setPrice] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);

    // Data for management
    const [fixedPrices, setFixedPrices] = useState<any[]>([]);
    const [hourlyPrices, setHourlyPrices] = useState<any[]>([]);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editForm, setEditForm] = useState<any>({});

    // Schedule Data
    const [scheduleData, setScheduleData] = useState<Record<string, SubjectSchedule[]> | null>(null);
    const [scheduleLoading, setScheduleLoading] = useState(false);
    const [viewMode, setViewMode] = useState<'weekly' | 'monthly'>('weekly');
    const [currentDate, setCurrentDate] = useState<Date | null>(null);
    const [attendanceData, setAttendanceData] = useState<AttendanceRecord[]>([]);
    const [hideCompleted, setHideCompleted] = useState(false);
    const [selectedTutor, setSelectedTutor] = useState<string>('');

    // Tutor Management Data
    const [tutors, setTutors] = useState<any[]>([]);
    const [newTutorForm, setNewTutorForm] = useState({ idtutor: '', full_name: '', nickname: '', age: '', subjects_taught: [] as string[], profile_picture: '', password: '' });
    const [subjectInput, setSubjectInput] = useState('');
    const [createdCredentials, setCreatedCredentials] = useState<any>(null);
    const [editingTutorId, setEditingTutorId] = useState<number | null>(null);

    const startEditTutor = (tutor: any) => {
        setNewTutorForm({
            idtutor: tutor.idtutor,
            full_name: tutor.full_name,
            nickname: tutor.nickname || '',
            age: tutor.age || '',
            subjects_taught: Array.isArray(tutor.subjects_taught) ? tutor.subjects_taught : [],
            profile_picture: tutor.profile_picture || '',
            password: ''
        });
        setEditingTutorId(tutor.id);
        setCreatedCredentials(null);
        // Scroll to top of tutor section
        document.getElementById('tutor-form-section')?.scrollIntoView({ behavior: 'smooth' });
    };

    const cancelEditTutor = () => {
        setNewTutorForm({ idtutor: '', full_name: '', nickname: '', age: '', subjects_taught: [] as string[], profile_picture: '', password: '' });
        setEditingTutorId(null);
        setSubjectInput('');
    };

    // Student Management Data
    const [students, setStudents] = useState<any[]>([]);
    const [newStudentForm, setNewStudentForm] = useState({ keystudentID: '', fullname: '', nickname: '', phone: '', classroom: '' });

    // Booking & Calculator State
    const [bookingType, setBookingType] = useState<'short' | 'half' | 'full'>('short');
    const [bookingForm, setBookingForm] = useState({
        studentId: '',
        subject: '',
        classroom: 'มัธยมต้น',
        groupType: 'เดี่ยว',
        totalHours: 4,
        sessionDuration: 2,
        selectedDays: [] as string[],
        startDate: '',
        startTime: '10:00',
        purpose: 'เพิ่มเกรด'
    });
    const [calculatedPrice, setCalculatedPrice] = useState(0);
    const [projectedSchedule, setProjectedSchedule] = useState<string[]>([]);
    const [tutorSchedule, setTutorSchedule] = useState<any[]>([]); // For Tutor Schedule View

    // Initialize currentDate on client-side only to avoid hydration mismatch
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
        setCurrentDate(new Date());
        setBookingForm(prev => ({
            ...prev,
            startDate: new Date().toISOString().split('T')[0]
        }));
    }, []);

    useEffect(() => {
        if (open) {
            fetchPrices();
            if (activeTab === "schedule") {
                fetchSchedule();
                fetchAttendance();
            }
            if (activeTab === "tutors") {
                fetchTutors();
            }
            if (activeTab === "students") {
                fetchStudents();
            }
        }
    }, [open, activeTab, currentDate?.getMonth(), currentDate?.getFullYear()]);

    const fetchPrices = async () => {
        try {
            const res = await fetch("/api/admin/prices");
            const data = await res.json();

            setFixedPrices(data.fixed || []);
            setHourlyPrices(data.hourly || []);
        } catch (error) {
            console.error("Failed to fetch prices", error);
        }
    };

    const fetchSchedule = async () => {
        setScheduleLoading(true);
        try {
            const res = await fetch("/api/admin/tutor-dashboard");
            const data = await res.json();
            setScheduleData(data.scheduleByDay);
        } catch (error) {
            console.error("Failed to fetch schedule", error);
        } finally {
            setScheduleLoading(false);
        }
    };

    const fetchAttendance = async () => {
        if (!currentDate) return;
        try {
            const res = await fetch(`/api/admin/attendance?month=${currentDate.getMonth() + 1}&year=${currentDate.getFullYear()}`);
            const data = await res.json();
            setAttendanceData(data);
        } catch (error) {
            console.error("Failed to fetch attendance", error);
        }
    };

    const fetchTutors = async () => {
        try {
            const res = await fetch("/api/admin/tutors");
            const data = await res.json();
            setTutors(data.tutors || []);
        } catch (error) {
            console.error("Failed to fetch tutors", error);
        }
    };

    const fetchStudents = async () => {
        try {
            const res = await fetch("/api/admin/students");
            const data = await res.json();
            setStudents(data.students || []);
        } catch (error) {
            console.error("Failed to fetch students", error);
        }
    };

    const checkPrice = async () => {
        setLoading(true);
        const p = await fetchPriceFromAPI(classroom, group, continuity, purpose);
        setPrice(p);
        setLoading(false);
    };

    const handleDelete = async (table: string, id: number) => {
        if (!confirm("Are you sure?")) return;
        await fetch("/api/admin/prices", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ table, id }),
        });
        fetchPrices();
    };

    const handleSave = async (table: string) => {
        const method = editingId ? "PUT" : "POST";
        await fetch("/api/admin/prices", {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ table, id: editingId, data: editForm }),
        });
        setEditingId(null);
        setEditForm({});
        fetchPrices();
    };

    const startEdit = (item: any) => {
        setEditingId(item.id);
        setEditForm(item);
    };

    const createTutor = async () => {
        if (!newTutorForm.full_name) return alert("Please enter full name");

        // Combine existing subjects with any pending input
        const finalSubjects = [...newTutorForm.subjects_taught];
        if (subjectInput.trim()) {
            finalSubjects.push(subjectInput.trim());
        }

        const payload = { ...newTutorForm, subjects_taught: finalSubjects };

        if (editingTutorId) {
            // Update existing tutor
            try {
                const res = await fetch("/api/admin/tutors", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: editingTutorId, ...payload }),
                });
                const data = await res.json();
                if (data.ok) {
                    alert('แก้ไขข้อมูลติวเตอร์สำเร็จ');
                    cancelEditTutor();
                    fetchTutors();
                } else {
                    alert(data.error);
                }
            } catch (error) {
                console.error("Failed to update tutor", error);
                alert("เกิดข้อผิดพลาดในการแก้ไข");
            }
        } else {
            // Create new tutor
            try {
                const res = await fetch("/api/admin/tutors", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
                const data = await res.json();
                if (data.ok) {
                    setCreatedCredentials(data.credentials);
                    setNewTutorForm({ idtutor: '', full_name: '', nickname: '', age: '', subjects_taught: [], profile_picture: '', password: '' });
                    setSubjectInput('');
                    fetchTutors();
                } else {
                    alert(data.error);
                }
            } catch (error) {
                console.error("Failed to create tutor", error);
            }
        }
    };

    // Calculate Price & Schedule
    const calculateBooking = async () => {
        let price = 0;
        let schedule: string[] = [];

        // 1. Get Base Price
        let basePrice = 0;
        if (bookingType === 'short') {
            basePrice = await fetchPriceFromAPI(bookingForm.classroom, bookingForm.groupType, 'คอร์สสั้น', bookingForm.purpose);
            price = basePrice * bookingForm.totalHours;
        } else if (bookingType === 'half') {
            basePrice = await fetchPriceFromAPI(bookingForm.classroom, bookingForm.groupType, 'ครึ่งเทอม', bookingForm.purpose);
            price = basePrice; // Fixed price
        } else if (bookingType === 'full') {
            basePrice = await fetchPriceFromAPI(bookingForm.classroom, bookingForm.groupType, 'เต็มเทอม', bookingForm.purpose);
            price = basePrice; // Fixed price
        }
        setCalculatedPrice(price);

        // 2. Project Schedule
        if (bookingForm.startDate && bookingForm.selectedDays.length > 0) {
            let current = new Date(bookingForm.startDate);
            let hoursRemaining = bookingType === 'short' ? bookingForm.totalHours : (bookingType === 'half' ? 12 : 24);
            const duration = bookingForm.sessionDuration;

            // Map Thai days to JS getDay() (0=Sun, 1=Mon...)
            const dayMap: { [key: string]: number } = { 'อาทิตย์': 0, 'จันทร์': 1, 'อังคาร': 2, 'พุธ': 3, 'พฤหัสบดี': 4, 'ศุกร์': 5, 'เสาร์': 6 };
            const targetDays = bookingForm.selectedDays.map(d => dayMap[d]);

            let iterations = 0;
            while (hoursRemaining > 0 && iterations < 100) { // Safety break
                if (targetDays.includes(current.getDay())) {
                    schedule.push(current.toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
                    hoursRemaining -= duration;
                }
                current.setDate(current.getDate() + 1);
                iterations++;
            }
            setProjectedSchedule(schedule);
        } else {
            setProjectedSchedule([]);
        }
    };

    useEffect(() => {
        calculateBooking();
    }, [bookingType, bookingForm.classroom, bookingForm.groupType, bookingForm.totalHours, bookingForm.sessionDuration, bookingForm.selectedDays, bookingForm.startDate, bookingForm.purpose]);

    const toggleDay = (day: string) => {
        if (bookingForm.selectedDays.includes(day)) {
            setBookingForm({ ...bookingForm, selectedDays: bookingForm.selectedDays.filter(d => d !== day) });
        } else {
            setBookingForm({ ...bookingForm, selectedDays: [...bookingForm.selectedDays, day] });
        }
    };

    const createStudent = async () => {
        if (!newStudentForm.keystudentID || !newStudentForm.fullname) return alert("Please enter Student ID and Full Name");
        try {
            const res = await fetch("/api/admin/students", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newStudentForm),
            });
            const data = await res.json();
            if (data.ok) {
                setNewStudentForm({ keystudentID: '', fullname: '', nickname: '', phone: '', classroom: '' });
                fetchStudents();
                alert("Student created successfully");
            } else {
                alert(data.error);
            }
        } catch (error) {
            console.error("Failed to create student", error);
        }
    };

    const deleteTutor = async (id: string) => {
        if (!confirm(`ยืนยันการลบติวเตอร์ รหัส(PK): ${id} หรือไม่?`)) return;
        try {
            console.log("Sending DELETE for ID:", id);
            const res = await fetch("/api/admin/tutors", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            const data = await res.json();

            if (res.ok) {
                alert("ลบติวเตอร์สำเร็จ");
                fetchTutors();
            } else {
                console.error("Delete failed:", data);
                alert(`เกิดข้อผิดพลาด (${res.status}): ${data.error || "ไม่สามารถลบได้"} \nรายละเอียด: ${data.details || JSON.stringify(data)}`);
            }
        } catch (error) {
            console.error("Failed to delete tutor", error);
            alert("เกิดข้อผิดพลาดในการเชื่อมต่อ: " + error);
        }
    };

    const deleteStudent = async (id: string) => {
        if (!confirm("คุณแน่ใจหรือไม่ที่จะลบนักเรียนคนนี้?")) return;
        try {
            const res = await fetch("/api/admin/students", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            const data = await res.json();
            if (res.ok) {
                alert("ลบนักเรียนสำเร็จ");
                fetchStudents();
            } else {
                alert("เกิดข้อผิดพลาด: " + (data.error || "ไม่สามารถลบได้"));
            }
        } catch (error) {
            console.error("Failed to delete student", error);
            alert("เกิดข้อผิดพลาดในการลบนักเรียน");
        }
    };

    // NUCLEAR FIX: Global Click Listener to bypass React Event System Failure (Scoped to Modal)
    useEffect(() => {
        const handleGlobalClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;

            // Handle Debug Button
            const debugBtn = target.closest('#debug-delete-btn');
            if (debugBtn) {
                e.preventDefault();
                e.stopPropagation();
                const id = prompt("🔧 DEBUG FORCE: กรอกรหัส Tutor ID (PK):");
                if (id) deleteTutor(id);
                return;
            }

            // Handle Table Delete Button
            const deleteBtn = target.closest('[data-tutor-delete-id]');
            if (deleteBtn) {
                e.preventDefault();
                e.stopPropagation();
                const id = deleteBtn.getAttribute('data-tutor-delete-id');
                if (id) deleteTutor(id);
            }
        };

        // Use Capture phase to ensure we catch it before anything stops propagation
        document.addEventListener('click', handleGlobalClick, true);
        return () => document.removeEventListener('click', handleGlobalClick, true);
    }, []); // Empty dependency array

    const addSubjectToTutor = () => {
        if (subjectInput.trim()) {
            setNewTutorForm({ ...newTutorForm, subjects_taught: [...newTutorForm.subjects_taught, subjectInput.trim()] });
            setSubjectInput('');
        }
    };

    const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const generateCalendar = () => {
        if (!scheduleData || !currentDate) return [];
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = getDaysInMonth(year, month);
        const firstDay = getFirstDayOfMonth(year, month);
        const calendarDays = [];
        for (let i = 0; i < firstDay; i++) {
            calendarDays.push(null);
        }
        const dayNames = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
        for (let d = 1; d <= daysInMonth; d++) {
            const date = new Date(year, month, d);
            const dayOfWeekIndex = date.getDay();
            const dayName = dayNames[dayOfWeekIndex];
            const subjects = scheduleData[dayName] || [];
            calendarDays.push({
                date: d,
                fullDate: date.toISOString().split('T')[0],
                subjects: subjects
            });
        }
        return calendarDays;
    };

    const toggleAttendance = async (subjectId: number, date: string) => {
        try {
            const isPresent = attendanceData.some(a => a.subject_id === subjectId && a.date === date && a.status === 'present');
            await fetch('/api/admin/attendance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subject_id: subjectId, date, status: 'present' })
            });
            fetchAttendance();
        } catch (error) {
            console.error("Failed to mark attendance", error);
        }
    };

    const markAsCompleted = async (subjectId: number) => {
        if (!confirm("ยืนยันว่านักเรียนเรียนจบคอร์สนี้แล้ว? รายวิชานี้จะถูกซ่อนจากตารางเรียน")) return;
        try {
            await fetch('/api/admin/subject/status', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subject_id: subjectId, status: 'completed' })
            });
            fetchSchedule();
        } catch (error) {
            console.error("Failed to update status", error);
        }
    };

    const calendarDays = generateCalendar();
    const dayOrder = ['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'];

    if (!open) return null;

    return (
        <Modal open={open} onClose={onClose} title="จัดการคอร์สเรียน & ราคา">
            <div className="flex gap-2 mb-4 border-b pb-2 overflow-x-auto">
                <button onClick={() => setActiveTab("fixed")} className={`px-4 py-2 rounded whitespace-nowrap ${activeTab === "fixed" ? "bg-blue-600 text-white" : "bg-gray-100"}`}>🏷️ ราคาเหมา (Fixed)</button>
                <button onClick={() => setActiveTab("hourly")} className={`px-4 py-2 rounded whitespace-nowrap ${activeTab === "hourly" ? "bg-blue-600 text-white" : "bg-gray-100"}`}>⏳ ราคาชั่วโมง (Hourly)</button>
                <button onClick={() => setActiveTab("booking")} className={`px-4 py-2 rounded whitespace-nowrap ${activeTab === "booking" ? "bg-blue-600 text-white" : "bg-gray-100"}`}>🧮 คำนวณ & จอง (Booking)</button>

            </div>

            <div className="space-y-6 p-2 min-h-[400px]">
                {/* Booking/Calculator Tab */}
                {activeTab === "booking" && (
                    <div className="space-y-6">
                        <div className="bg-white p-6 rounded-lg border shadow-sm">
                            <h3 className="font-bold text-lg mb-4 text-gray-800">🧮 คำนวณราคา & จองเรียน (Calculator & Booking)</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Left Column: Inputs */}
                                <div className="space-y-4">
                                    {/* Course Type Selector */}
                                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                                        <button onClick={() => setBookingType('short')} className={`flex-1 py-2 rounded-md text-sm font-medium ${bookingType === 'short' ? 'bg-white shadow text-blue-600' : 'text-gray-700'}`}>คอร์สสั้น (Hourly)</button>
                                        <button onClick={() => setBookingType('half')} className={`flex-1 py-2 rounded-md text-sm font-medium ${bookingType === 'half' ? 'bg-white shadow text-blue-600' : 'text-gray-700'}`}>ครึ่งเทอม (12 ชม.)</button>
                                        <button onClick={() => setBookingType('full')} className={`flex-1 py-2 rounded-md text-sm font-medium ${bookingType === 'full' ? 'bg-white shadow text-blue-600' : 'text-gray-700'}`}>เต็มเทอม (24 ชม.)</button>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">ระดับชั้น</label>
                                            <select className="w-full border p-2 rounded" value={bookingForm.classroom} onChange={e => setBookingForm({ ...bookingForm, classroom: e.target.value })}>
                                                <option value="ประถม">ประถม</option>
                                                <option value="มัธยมต้น">มัธยมต้น</option>
                                                <option value="มัธยมปลาย">มัธยมปลาย</option>
                                                <option value="ปริญญาตรี">ปริญญาตรี</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">รูปแบบ</label>
                                            <select className="w-full border p-2 rounded" value={bookingForm.groupType} onChange={e => setBookingForm({ ...bookingForm, groupType: e.target.value })}>
                                                <option value="เดี่ยว">เดี่ยว</option>
                                                <option value="กลุ่มเล็ก">กลุ่มเล็ก</option>
                                                <option value="กลุ่มใหญ่">กลุ่มใหญ่</option>
                                            </select>
                                        </div>
                                    </div>

                                    {bookingType === 'short' && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">จำนวนชั่วโมงที่ต้องการเรียน</label>
                                            <input type="number" className="w-full border p-2 rounded" value={bookingForm.totalHours} onChange={e => setBookingForm({ ...bookingForm, totalHours: parseInt(e.target.value) || 0 })} />
                                        </div>
                                    )}

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">เรียนครั้งละ (ชั่วโมง)</label>
                                        <select className="w-full border p-2 rounded" value={bookingForm.sessionDuration} onChange={e => setBookingForm({ ...bookingForm, sessionDuration: parseFloat(e.target.value) })}>
                                            <option value="1">1 ชม.</option>
                                            <option value="1.5">1.5 ชม.</option>
                                            <option value="2">2 ชม.</option>
                                            <option value="3">3 ชม.</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">วันที่ต้องการเรียน</label>
                                        <div className="flex flex-wrap gap-2">
                                            {['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'].map(day => (
                                                <button
                                                    key={day}
                                                    onClick={() => toggleDay(day)}
                                                    className={`px-3 py-1 rounded-full text-xs border ${bookingForm.selectedDays.includes(day) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300'}`}
                                                >
                                                    {day}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">วันเริ่มเรียน</label>
                                        <input type="date" className="w-full border p-2 rounded" value={bookingForm.startDate} onChange={e => setBookingForm({ ...bookingForm, startDate: e.target.value })} />
                                    </div>
                                </div>

                                {/* Right Column: Results */}
                                <div className="bg-gray-50 p-6 rounded-xl border">
                                    <h4 className="font-bold text-gray-800 mb-4 border-b pb-2">สรุปรายการ (Summary)</h4>

                                    <div className="space-y-3 mb-6">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">ประเภทคอร์ส:</span>
                                            <span className="font-medium">{bookingType === 'short' ? 'คอร์สสั้น (รายชั่วโมง)' : (bookingType === 'half' ? 'ครึ่งเทอม (12 ชม.)' : 'เต็มเทอม (24 ชม.)')}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">จำนวนชั่วโมงรวม:</span>
                                            <span className="font-medium">{bookingType === 'short' ? bookingForm.totalHours : (bookingType === 'half' ? 12 : 24)} ชม.</span>
                                        </div>
                                        <div className="flex justify-between items-center pt-2 border-t">
                                            <span className="text-gray-800 font-bold">ราคาประเมิน:</span>
                                            <span className="text-2xl font-bold text-green-600">{calculatedPrice.toLocaleString()} บาท</span>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <h5 className="font-bold text-sm text-gray-700">📅 ตารางเรียนที่คาดการณ์ (Projected Schedule)</h5>
                                        {projectedSchedule.length > 0 ? (
                                            <div className="bg-white border rounded p-2 max-h-60 overflow-y-auto text-sm space-y-1">
                                                {projectedSchedule.map((date, i) => (
                                                    <div key={i} className="flex justify-between text-gray-600">
                                                        <span>ครั้งที่ {i + 1}</span>
                                                        <span>{date}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-gray-600 italic">กรุณาเลือกวันและวันเริ่มเรียนเพื่อดูตาราง</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Fixed Prices Tab */}
                {activeTab === "fixed" && (
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="font-bold">รายการราคาเหมา</h4>
                            <button onClick={() => { setEditingId(0); setEditForm({}); }} className="bg-green-600 text-white px-3 py-1 rounded text-sm">+ เพิ่ม</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm border">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="p-2 border">Classroom</th>
                                        <th className="p-2 border">Course Type</th>
                                        <th className="p-2 border">Price</th>
                                        <th className="p-2 border">Unit</th>
                                        <th className="p-2 border">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {editingId === 0 && (
                                        <tr className="bg-yellow-50">
                                            <td className="p-1 border"><input className="w-full border p-1" placeholder="มัธยมต้น/ปลาย" value={editForm.ClassroomKey || ""} onChange={e => setEditForm({ ...editForm, ClassroomKey: e.target.value })} /></td>
                                            <td className="p-1 border"><input className="w-full border p-1" placeholder="เต็มเทอม" value={editForm.CourseType || ""} onChange={e => setEditForm({ ...editForm, CourseType: e.target.value })} /></td>
                                            <td className="p-1 border"><input className="w-full border p-1" type="number" placeholder="Price" value={editForm.Price || ""} onChange={e => setEditForm({ ...editForm, Price: e.target.value })} /></td>
                                            <td className="p-1 border"><input className="w-full border p-1" placeholder="Unit" value={editForm.Unit || ""} onChange={e => setEditForm({ ...editForm, Unit: e.target.value })} /></td>
                                            <td className="p-1 border flex gap-1">
                                                <button onClick={() => handleSave("fixed")} className="bg-blue-600 text-white px-2 py-1 rounded text-xs">Save</button>
                                                <button onClick={() => setEditingId(null)} className="bg-gray-400 text-white px-2 py-1 rounded text-xs">Cancel</button>
                                            </td>
                                        </tr>
                                    )}
                                    {fixedPrices.map((item) => (
                                        <tr key={item.id} className="border-b">
                                            {editingId === item.id ? (
                                                <>
                                                    <td className="p-1 border"><input className="w-full border p-1" value={editForm.ClassroomKey || ""} onChange={e => setEditForm({ ...editForm, ClassroomKey: e.target.value })} /></td>
                                                    <td className="p-1 border"><input className="w-full border p-1" value={editForm.CourseType || ""} onChange={e => setEditForm({ ...editForm, CourseType: e.target.value })} /></td>
                                                    <td className="p-1 border"><input className="w-full border p-1" type="number" value={editForm.Price || ""} onChange={e => setEditForm({ ...editForm, Price: e.target.value })} /></td>
                                                    <td className="p-1 border"><input className="w-full border p-1" value={editForm.Unit || ""} onChange={e => setEditForm({ ...editForm, Unit: e.target.value })} /></td>
                                                    <td className="p-1 border flex gap-1">
                                                        <button onClick={() => handleSave("fixed")} className="bg-blue-600 text-white px-2 py-1 rounded text-xs">Save</button>
                                                        <button onClick={() => setEditingId(null)} className="bg-gray-400 text-white px-2 py-1 rounded text-xs">Cancel</button>
                                                    </td>
                                                </>
                                            ) : (
                                                <>
                                                    <td className="p-2 border">{item.ClassroomKey}</td>
                                                    <td className="p-2 border">{item.CourseType}</td>
                                                    <td className="p-2 border">{Number(item.Price).toLocaleString()}</td>
                                                    <td className="p-2 border">{item.Unit}</td>
                                                    <td className="p-2 border flex gap-1">
                                                        <button onClick={() => startEdit(item)} className="bg-yellow-500 text-white px-2 py-1 rounded text-xs">Edit</button>
                                                        <button onClick={() => handleDelete("fixed", item.id)} className="bg-red-600 text-white px-2 py-1 rounded text-xs">Del</button>
                                                    </td>
                                                </>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Hourly Prices Tab */}
                {activeTab === "hourly" && (
                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="font-bold">รายการราคาชั่วโมง</h4>
                            <button onClick={() => { setEditingId(0); setEditForm({}); }} className="bg-green-600 text-white px-3 py-1 rounded text-sm">+ เพิ่ม</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm border">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="p-2 border">Classroom</th>
                                        <th className="p-2 border">Course Type</th>
                                        <th className="p-2 border">Price</th>
                                        <th className="p-2 border">Unit</th>
                                        <th className="p-2 border">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {editingId === 0 && (
                                        <tr className="bg-yellow-50">
                                            <td className="p-1 border"><input className="w-full border p-1" placeholder="มัธยมต้น/ปลาย" value={editForm.ClassroomKey || ""} onChange={e => setEditForm({ ...editForm, ClassroomKey: e.target.value })} /></td>
                                            <td className="p-1 border"><input className="w-full border p-1" placeholder="รายชั่วโมง" value={editForm.CourseType || ""} onChange={e => setEditForm({ ...editForm, CourseType: e.target.value })} /></td>
                                            <td className="p-1 border"><input className="w-full border p-1" type="number" placeholder="Price" value={editForm.Price || ""} onChange={e => setEditForm({ ...editForm, Price: e.target.value })} /></td>
                                            <td className="p-1 border"><input className="w-full border p-1" placeholder="Unit" value={editForm.Unit || ""} onChange={e => setEditForm({ ...editForm, Unit: e.target.value })} /></td>
                                            <td className="p-1 border flex gap-1">
                                                <button onClick={() => handleSave("hourly")} className="bg-blue-600 text-white px-2 py-1 rounded text-xs">Save</button>
                                                <button onClick={() => setEditingId(null)} className="bg-gray-400 text-white px-2 py-1 rounded text-xs">Cancel</button>
                                            </td>
                                        </tr>
                                    )}
                                    {hourlyPrices.map((item) => (
                                        <tr key={item.id} className="border-b">
                                            {editingId === item.id ? (
                                                <>
                                                    <td className="p-1 border"><input className="w-full border p-1" value={editForm.ClassroomKey || ""} onChange={e => setEditForm({ ...editForm, ClassroomKey: e.target.value })} /></td>
                                                    <td className="p-1 border"><input className="w-full border p-1" value={editForm.CourseType || ""} onChange={e => setEditForm({ ...editForm, CourseType: e.target.value })} /></td>
                                                    <td className="p-1 border"><input className="w-full border p-1" type="number" value={editForm.Price || ""} onChange={e => setEditForm({ ...editForm, Price: e.target.value })} /></td>
                                                    <td className="p-1 border"><input className="w-full border p-1" value={editForm.Unit || ""} onChange={e => setEditForm({ ...editForm, Unit: e.target.value })} /></td>
                                                    <td className="p-1 border flex gap-1">
                                                        <button onClick={() => handleSave("hourly")} className="bg-blue-600 text-white px-2 py-1 rounded text-xs">Save</button>
                                                        <button onClick={() => setEditingId(null)} className="bg-gray-400 text-white px-2 py-1 rounded text-xs">Cancel</button>
                                                    </td>
                                                </>
                                            ) : (
                                                <>
                                                    <td className="p-2 border">{item.ClassroomKey}</td>
                                                    <td className="p-2 border">{item.CourseType}</td>
                                                    <td className="p-2 border">{Number(item.Price).toLocaleString()}</td>
                                                    <td className="p-2 border">{item.Unit}</td>
                                                    <td className="p-2 border flex gap-1">
                                                        <button onClick={() => startEdit(item)} className="bg-yellow-500 text-white px-2 py-1 rounded text-xs">Edit</button>
                                                        <button onClick={() => handleDelete("hourly", item.id)} className="bg-red-600 text-white px-2 py-1 rounded text-xs">Del</button>
                                                    </td>
                                                </>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Schedule Tab */}
                {activeTab === "schedule" && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h4 className="font-bold flex items-center gap-2">
                                📅 ตารางเรียน (Schedule)
                            </h4>
                            <div className="flex gap-2">
                                <select
                                    className="border rounded px-2 py-1 text-sm text-gray-600"
                                    value={selectedTutor}
                                    onChange={e => setSelectedTutor(e.target.value)}
                                >
                                    <option value="">ทั้งหมด (All Tutors)</option>
                                    {tutors.map(t => (
                                        <option key={t.id} value={t.full_name}>{t.full_name} ({t.username})</option>
                                    ))}
                                </select>
                                <label className="flex items-center gap-1 text-sm text-gray-600">
                                    <input type="checkbox" checked={hideCompleted} onChange={e => setHideCompleted(e.target.checked)} />
                                    ซ่อนวิชาที่จบแล้ว
                                </label>
                                <div className="flex bg-gray-100 rounded p-1">
                                    <button
                                        onClick={() => setViewMode('weekly')}
                                        className={`px-3 py-1 rounded text-sm ${viewMode === 'weekly' ? 'bg-white shadow text-blue-600 font-medium' : 'text-gray-700'}`}
                                    >
                                        รายสัปดาห์
                                    </button>
                                    <button
                                        onClick={() => setViewMode('monthly')}
                                        className={`px-3 py-1 rounded text-sm ${viewMode === 'monthly' ? 'bg-white shadow text-blue-600 font-medium' : 'text-gray-700'}`}
                                    >
                                        รายเดือน
                                    </button>
                                </div>
                                <button onClick={() => { fetchSchedule(); fetchAttendance(); }} className="text-sm bg-gray-200 px-2 py-1 rounded hover:bg-gray-300">🔄 รีเฟรช</button>
                            </div>
                        </div>

                        {scheduleLoading ? (
                            <div className="text-center p-8 text-gray-700">กำลังโหลดข้อมูล...</div>
                        ) : scheduleData ? (
                            <>
                                {viewMode === 'weekly' ? (
                                    <div className="flex flex-wrap gap-4">
                                        {dayOrder.map(day => {
                                            const subjects = (scheduleData[day] || []).filter(s =>
                                                (!hideCompleted || s.status !== 'completed') &&
                                                (!selectedTutor || s.tutor_name === selectedTutor)
                                            );
                                            return <DailyScheduleCard key={day} day={day} subjects={subjects} onMarkCompleted={markAsCompleted} />;
                                        })}
                                    </div>
                                ) : (
                                    // Monthly View
                                    <div className="bg-white rounded-lg border shadow-sm p-4">
                                        <div className="flex justify-between items-center mb-4">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => currentDate && setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} className="p-1 hover:bg-gray-100 rounded"><LuChevronLeft /></button>
                                                <h3 className="font-bold text-lg">
                                                    {currentDate?.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' }) || 'กำลังโหลด...'}
                                                </h3>
                                                <button onClick={() => currentDate && setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} className="p-1 hover:bg-gray-100 rounded"><LuChevronRight /></button>
                                            </div>
                                            <div className="text-sm text-gray-700">
                                                คลิก <LuCheck className="inline text-green-500" /> เพื่อยืนยันการเข้าเรียน
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-7 gap-1 text-center mb-2">
                                            {['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].map(d => <div key={d} className="font-bold text-gray-700 text-sm">{d}</div>)}
                                        </div>
                                        <div className="grid grid-cols-7 gap-1">
                                            {calendarDays.map((day, idx) => {
                                                if (!day) return <div key={idx} className="bg-gray-50 rounded min-h-[100px]"></div>;

                                                const daySubjects = day.subjects.filter(s => !hideCompleted || s.status !== 'completed');

                                                return (
                                                    <div key={idx} className="border rounded p-1 min-h-[100px] bg-white hover:bg-gray-50 transition relative">
                                                        <div className="text-right text-xs font-bold text-gray-600 mb-1">{day.date}</div>
                                                        <div className="space-y-1">
                                                            {daySubjects.map((sub, sIdx) => {
                                                                const isConfirmed = attendanceData.some(a => a.subject_id === sub.id && a.date === day.fullDate && a.status === 'present');
                                                                return (
                                                                    <div key={sIdx} className={`text-[10px] p-1 rounded border flex justify-between items-center ${isConfirmed ? 'bg-green-100 border-green-300' : 'bg-blue-50 border-blue-200'}`}>
                                                                        <span className="truncate w-16" title={`${sub.subject_name} (${sub.nickname})`}>
                                                                            {sub.nickname}
                                                                        </span>
                                                                        {isConfirmed ? (
                                                                            <span className="text-green-600"><LuCheck size={12} /></span>
                                                                        ) : (
                                                                            <button
                                                                                onClick={() => toggleAttendance(sub.id, day.fullDate)}
                                                                                className="text-gray-600 hover:text-green-600"
                                                                                title="ยืนยันการเข้าเรียน"
                                                                            >
                                                                                <LuCheck size={12} />
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center p-8 text-gray-700">ไม่พบข้อมูลตารางเรียน</div>
                        )}

                        {/* All Subjects List */}
                        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                            <h3 className="font-bold text-purple-800 mb-2">📅 รายชื่อวิชาทั้งหมด</h3>
                            {(() => {
                                const allSubjects: any[] = [];
                                data.forEach((student: any) => {
                                    if (student.subjects && Array.isArray(student.subjects)) {
                                        student.subjects.forEach((subj: any) => {
                                            allSubjects.push({ ...subj, student_name: student.fullname, student_id: student.keystudentID });
                                        });
                                    }
                                });

                                if (allSubjects.length === 0) return <div className="text-center p-4 text-gray-700">ยังไม่มีวิชา</div>;

                                return (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-sm border">
                                            <thead className="bg-gray-100">
                                                <tr>
                                                    <th className="p-2 border">#</th>
                                                    <th className="p-2 border">วิชา</th>
                                                    <th className="p-2 border">ติวเตอร์</th>
                                                    <th className="p-2 border">นักเรียน</th>
                                                    <th className="p-2 border">ตารางเรียน</th>
                                                    <th className="p-2 border">สถานะ</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {allSubjects.map((subj, idx) => (
                                                    <tr key={idx} className={`border-b ${subj.payment_status === 'paid' ? 'bg-green-50' : 'bg-red-50'}`}>
                                                        <td className="p-2 border text-gray-700">{idx + 1}</td>
                                                        <td className="p-2 border font-bold text-gray-800">{subj.subject_name || '-'}</td>
                                                        <td className="p-2 border text-blue-600">{subj.tutor_name || '-'}</td>
                                                        <td className="p-2 border">{subj.student_name}</td>
                                                        <td className="p-2 border text-xs">{subj.schedule} {subj.time}</td>
                                                        <td className="p-2 border text-center">
                                                            {subj.payment_status === 'paid' ? (
                                                                <span className="bg-green-500 text-white px-2 py-1 rounded text-xs">✓ ชำระแล้ว</span>
                                                            ) : (
                                                                <span className="bg-red-500 text-white px-2 py-1 rounded text-xs">✗ ยังไม่ชำระ</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        <div className="mt-4 p-3 bg-gray-50 rounded border text-sm text-gray-600">
                                            <strong>สรุป:</strong> ทั้งหมด {allSubjects.length} วิชา |
                                            ชำระแล้ว: <span className="text-green-600 font-bold">{allSubjects.filter(s => s.payment_status === 'paid').length}</span> |
                                            ยังไม่ชำระ: <span className="text-red-600 font-bold">{allSubjects.filter(s => s.payment_status !== 'paid').length}</span>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                )}

            </div>
        </Modal>
    );
}

// ================= Recovery Stubs =================



function AdminPageRecovery() {
    const [peopleModalOpen, setPeopleModalOpen] = useState(false);
    const [courseModalOpen, setCourseModalOpen] = useState(false);
    const [reportsModalOpen, setReportsModalOpen] = useState(false);

    return (
        <div className="p-6 bg-gray-50 min-h-screen font-sans">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-bold text-gray-800 mb-2">ผู้ดูแลระบบ (Admin)</h1>
                <p className="text-gray-700 mb-6 flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                    System Online (Recovery Mode)
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <button onClick={() => setPeopleModalOpen(true)} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-100 flex flex-col items-center gap-3 group">
                        <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-2xl group-hover:scale-110 transition">👥</div>
                        <h2 className="font-bold text-gray-700 text-lg">จัดการบุคคล</h2>
                        <p className="text-xs text-gray-700 text-center">จัดการข้อมูลติวเตอร์, นักเรียน<br />และตารางเรียน (Availability)</p>
                    </button>

                    <button onClick={() => setCourseModalOpen(true)} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-100 flex flex-col items-center gap-3 group">
                        <div className="w-14 h-14 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 text-2xl group-hover:scale-110 transition">📚</div>
                        <h2 className="font-bold text-gray-700 text-lg">จัดการคอร์ส</h2>
                        <p className="text-xs text-gray-700 text-center">กำหนดราคา, ข้อมูลคอร์ส<br />(Unavailable)</p>
                    </button>

                    <button onClick={() => setReportsModalOpen(true)} className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-100 flex flex-col items-center gap-3 group">
                        <div className="w-14 h-14 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 text-2xl group-hover:scale-110 transition">📊</div>
                        <h2 className="font-bold text-gray-700 text-lg">รายงาน</h2>
                        <p className="text-xs text-gray-700 text-center">สรุปยอดการลงทะเบียน<br />และการชำระเงิน</p>
                    </button>
                </div>

                <PeopleManagementModal open={peopleModalOpen} onClose={() => setPeopleModalOpen(false)} />
                <CourseManagementModal open={courseModalOpen} onClose={() => setCourseModalOpen(false)} />
                <ReportsModal open={reportsModalOpen} onClose={() => setReportsModalOpen(false)} />
            </div>
        </div>
    );
}
