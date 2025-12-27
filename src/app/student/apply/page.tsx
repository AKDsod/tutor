"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LuBookOpen, LuList, LuCalendar, LuChevronLeft, LuChevronRight, LuUser, LuLogOut, LuSearch, LuPlus, LuTrash2, LuClock } from "react-icons/lu";
// Utility: Fetch base price per hour/course from API
const fetchPriceFromAPI = async (classroom: string, group: string, continuity: string, purpose: string) => {
  const res = await fetch("/api/server3", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Payload สำหรับ Price Lookup ไม่ควรมี subjects
    body: JSON.stringify({ classroom, groupType: group, continuity, purpose }),
  });

  if (!res.ok) {
    console.error("Failed to fetch price from API");
    return 0;
  }

  const data = await res.json();
  // คืนค่า base price ที่ได้จาก API (ต่อชั่วโมงหรือต่อคอร์ส)
  return data.price || 0;
};

/**
 * ฟังก์ชันคำนวณอายุจากวันเกิด (ปี / เดือน / วัน)
 * @param birthdayStr วันเกิดรูปแบบ YYYY-MM-DD
 * @returns { years, months, days }
 */
const calculateAgeDetail = (birthdayStr: string) => {
  if (!birthdayStr) return { years: 0, months: 0, days: 0 };

  const birth = new Date(birthdayStr);
  const today = new Date();

  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();

  // ถ้าวันติดลบ ให้ยืมจำนวนวันจากเดือนก่อนหน้า
  if (days < 0) {
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
    months -= 1;
  }

  // ถ้าเดือนติดลบ ให้ยืม 12 เดือน แล้วลดปีลง
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  // ป้องกันกรณีที่วันเกิดเป็นอนาคต
  if (years < 0) return { years: 0, months: 0, days: 0 };

  return { years, months, days };
};

// กำหนด Type สำหรับ Subject (เพิ่ม price: number และ loading: boolean)
type Subject = {
  id: number;
  subject_name: string;
  tutor_name: string;
  purpose: string;
  group_type: string;
  course_type: string;
  continuity: string;
  start_date: string;
  schedule: string[];
  time: string;
  duration: string;
  dayTimes?: Record<string, string>; // เวลาแยกตามแต่ละวัน
  dayDurations?: Record<string, string>; // ระยะเวลาแยกตามแต่ละวัน
  totalHours?: number; // เพิ่มจำนวนชั่วโมงรวม
  projectedSchedule?: string[]; // เพิ่มตารางเรียนที่คาดการณ์
  equipment: string;
  extra: string;
  price: number; // ราคา
  remaining_hours?: number; // จำนวนชั่วโมงคงเหลือเริ่มต้น
  loading?: boolean; // กำลังคำนวณราคาไหม
};

// กำหนด Type สำหรับ Form 
type FormState = {
  keystudentID: string;
  fullname: string;
  nickname: string;
  gender: string;
  birthday: string;
  age: string;
  phone: string;
  lineid: string;
  email: string;
  classroom: string;
  school: string;
  major: string;
  parent_name: string;
  relation: string;
  parent_phone: string;
  channel: string;
  comment: string;
  agree1: boolean;
  agree2: boolean;
  agree3: boolean;
  agree4: boolean;
  agree5: boolean;
  agree6: boolean;
  agree7: boolean;
  reason1: boolean;
  reason2: boolean;
  reason3: boolean;
  reason4: boolean;
  reason5: boolean;
  reason6: boolean;
  password?: string;
};

// ------------------------------------------------------------
// 1. กำหนดรายการวิชาที่ต้องการให้เลือก
// ------------------------------------------------------------
const SUBJECT_OPTIONS = [
  "คณิตศาสตร์",
  "ฟิสิกส์",
  "เคมี",
  "ชีววิทยา",
  "ภาษาอังกฤษ",
  "ภาษาไทย",
  "สังคมศึกษา",
  "อื่นๆ",
];

// Helper: Calculate Projected Schedule
const calculateProjectedSchedule = (startDate: string, selectedDays: string[], totalHours: number, sessionDuration: string) => {
  if (!startDate || selectedDays.length === 0 || totalHours <= 0) return [];

  let schedule: string[] = [];
  let current = new Date(startDate);
  let hoursRemaining = totalHours;

  // Parse duration string "1 ชม." -> 1
  const durationMatch = sessionDuration.match(/([\d\.]+)/);
  const duration = durationMatch ? parseFloat(durationMatch[1]) : 1;

  // Map Thai days to JS getDay() (0=Sun, 1=Mon...)
  const dayMap: { [key: string]: number } = { 'อาทิตย์': 0, 'จันทร์': 1, 'อังคาร': 2, 'พุธ': 3, 'พฤหัสบดี': 4, 'ศุกร์': 5, 'เสาร์': 6 };
  const targetDays = selectedDays.map(d => dayMap[d]);

  let iterations = 0;
  while (hoursRemaining > 0 && iterations < 100) { // Safety break
    if (targetDays.includes(current.getDay())) {
      schedule.push(current.toLocaleDateString('th-TH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
      hoursRemaining -= duration;
    }
    current.setDate(current.getDate() + 1);
    iterations++;
  }
  return schedule;
};



// Utility function to add hours to a time string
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

const generateAllClassEvents = (subjects: any[]) => {
  let allEvents: any[] = [];
  subjects.forEach((subj, idx) => {
    if (!subj.start_date || !subj.schedule) return;

    // Determine total hours
    let totalHours = 0;
    if (subj.continuity === 'ครึ่งเทอม') totalHours = 12;
    else if (subj.continuity === 'เต็มเทอม') totalHours = 24;
    else totalHours = parseFloat(subj.totalHours) || 0;

    if (totalHours <= 0) return;

    // Parse time and duration (handle serialized map)
    let timeMap: Record<string, string> = {};
    let durationMap: Record<string, number> = {};

    const isSerialized = subj.time && (subj.time.includes(';') || ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'].some((d: string) => subj.time.startsWith(d)));

    if (isSerialized) {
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
        hoursRemaining -= eventDuration;
      }
      current.setDate(current.getDate() + 1);
      iterations++;
    }
  });
  return allEvents.sort((a, b) => a.date.getTime() - b.date.getTime());
};

export default function StudentForm() {
  const router = useRouter();

  // ref เก็บค่า classroom ล่าสุด เพื่อให้ async ฟังก์ชันอ่านได้เสมอ
  const classroomRef = useRef<string>("");

  // state สำหรับเก็บข้อมูล Form
  const [form, setForm] = useState<FormState>({
    keystudentID: "",
    password: "",
    fullname: "",
    nickname: "",
    gender: "",
    birthday: "",
    age: "",
    phone: "",
    lineid: "",
    email: "",
    classroom: "",
    school: "",
    major: "",
    parent_name: "",
    relation: "",
    parent_phone: "",
    channel: "",
    comment: "",
    agree1: false,
    agree2: false,
    agree3: false,
    agree4: false,
    agree5: false,
    agree6: false,
    agree7: false,
    reason1: false,
    reason2: false,
    reason3: false,
    reason4: false,
    reason5: false,
    reason6: false,
  });

  // sync ref เมื่อ form.classroom เปลี่ยน
  useEffect(() => {
    classroomRef.current = form.classroom;
  }, [form.classroom]);

  // Load user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('student_user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setForm(prev => ({
        ...prev,
        keystudentID: user.keystudentID || "",
        fullname: user.fullname || "",
        nickname: user.nickname || "",
        gender: user.gender || "",
        birthday: user.birthday || "",
        phone: user.phone || "",
        lineid: user.lineid || "",
        email: user.email || "",
        classroom: user.classroom || "",
        school: user.school || "",
        major: user.major || "",
        parent_name: user.parent_name || "",
        relation: user.relation || "",
        parent_phone: user.parent_phone || "",
        channel: user.channel || "",
      }));
    }
  }, []);

  // ----------------------------------------------------------------
  // ----------------------------------------------------------------
  // Dashboard Booking Logic State
  // ----------------------------------------------------------------

  // Helper to parse subjects from DB format
  const getSubjects = (tutor: any): string[] => {
    if (!tutor) return [];
    try {
      if (tutor.subjects) return tutor.subjects.split(',').map((s: string) => s.trim());
      if (tutor.subjects_taught) {
        if (typeof tutor.subjects_taught === 'string' && tutor.subjects_taught.startsWith('[')) {
          return JSON.parse(tutor.subjects_taught);
        }
        return [tutor.subjects_taught];
      }
      return [];
    } catch (e) {
      console.error("Parse subjects error", e);
      return [];
    }
  };

  const [tutors, setTutors] = useState<any[]>([]);
  const [bookingType, setBookingType] = useState('short');
  const [projectedSchedule, setProjectedSchedule] = useState<string[]>([]);
  const [addedSubjects, setAddedSubjects] = useState<any[]>([]);

  // New Booking Form State (renamed to bookingForm to differentiate from personal info form)
  const [bookingForm, setBookingForm] = useState({
    subject_name: '',
    tutor_name: '',
    purpose: 'เพิ่มเกรด',
    groupType: 'เดี่ยว',
    course_type: 'ออนไลน์',
    // classroom: user.classroom || 'มัธยมต้น', // Will use form.classroom from personal info
    totalHours: 0,
    selectedDays: [] as string[],
    dayTimes: {} as Record<string, string>,
    dayDurations: {} as Record<string, string>,
    startDate: '',
    equipment: 'ไม่มี',
    extra: ''
  });

  const [currentPrice, setCurrentPrice] = useState(0);

  const calculateProjectedPrice = () => currentPrice;

  // Calculate Price Effect
  useEffect(() => {
    const calculatePrice = async () => {
      if (!bookingForm.subject_name || !bookingForm.tutor_name || !bookingForm.startDate) {
        setCurrentPrice(0);
        return;
      }

      try {
        const basePrice = await fetchPriceFromAPI(
          form.classroom || 'มัธยมต้น',
          bookingForm.groupType,
          bookingType === 'short' ? 'คอร์สสั้น' : (bookingType === 'half' ? 'ครึ่งเทอม' : 'เต็มเทอม'),
          bookingForm.purpose
        );

        let final = basePrice;
        if (bookingType === 'short' && basePrice > 0) {
          final = basePrice * (bookingForm.totalHours || 0);
        }
        setCurrentPrice(final);
      } catch (err) {
        console.error("Price calc error", err);
        setCurrentPrice(0);
      }
    };

    // Debounce slightly to avoid too many calls? Or just call.
    const timer = setTimeout(() => {
      calculatePrice();
    }, 300);
    return () => clearTimeout(timer);

  }, [bookingForm.subject_name, bookingForm.tutor_name, bookingForm.groupType, bookingForm.purpose, bookingForm.totalHours, bookingType, form.classroom]);

  // Calendar State
  const [viewMode, setViewMode] = useState<'list' | 'week' | 'month'>('week');
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [previewEvents, setPreviewEvents] = useState<any[]>([]);

  // Initialize currentDate
  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  // Fetch Tutors
  useEffect(() => {
    const fetchTutors = async () => {
      try {
        const res = await fetch('/api/student/tutors');
        const data = await res.json();
        if (data.success && data.tutors && data.tutors.length > 0) {
          setTutors(data.tutors);

          // Auto-select first tutor and subject
          const firstTutor = data.tutors[0];
          const subjects = getSubjects(firstTutor);
          const firstSubject = subjects.length > 0 ? subjects[0] : "";

          setBookingForm(prev => ({
            ...prev,
            tutor_name: firstTutor.nickname,
            subject_name: firstSubject
          }));
        }
      } catch (error) {
        console.error("Failed to fetch tutors", error);
      }
    };
    fetchTutors();
  }, []);

  // Calculate Schedule Effect (List View)
  useEffect(() => {
    let hoursForCalc = 0;
    if (bookingType === 'short') hoursForCalc = bookingForm.totalHours;
    else if (bookingType === 'half') hoursForCalc = 12;
    else if (bookingType === 'full') hoursForCalc = 24;

    // Use duration of 1 hour for standard calculation, or specific logic if needed
    // Current calculateProjectedSchedule takes sessionDuration string
    // But dashboard version used dayDurations inside it?
    // Let's use the dashboard's logic for calculateProjectedSchedule too?
    // Wait, dashboard defines calculateProjectedSchedule differently.
    // I should have copied calculateProjectedSchedule from dashboard too or adapted this call.
    // The dashboard one handles dayTimes and dayDurations inside.
    // The apply page one (current) handles duration as a single string.

    // Let's update calculateProjectedSchedule in this file to match dashboard's power later or now?
    // Actually dashboard's calculateProjectedSchedule is better. 
    // But for now let's just use what we have or fix it.
    // Dashboard uses: (startDate, selectedDays, dayTimes, dayDurations, totalHours)
    // Apply uses: (startDate, selectedDays, totalHours, sessionDuration)

    // I'll stick to dashboard logic. I need to update the helper function `calculateProjectedSchedule` eventually.
    // For now, let's assume I will replace the helper later or inline logic.

    // Let's copy calculateProjectedSchedule from dashboard to here (renaming/overwriting the old one)
    // But I can't do it in this chunk easily.
    // I'll leave this effect here and fix the helper in a separate step or just assume I'll fix it.

  }, [bookingType, bookingForm.totalHours, bookingForm.startDate, bookingForm.selectedDays, bookingForm.dayTimes, bookingForm.dayDurations]);

  // Re-implementing the calculateProjectedSchedule Logic inside this effect or use helper
  // For safety, let's define the dashboard version of calculateProjectedSchedule right here or use a new name
  const calculateProjectedScheduleDashboard = (startDate: string, selectedDays: string[], dayTimes: Record<string, string>, dayDurations: Record<string, string>, totalHours: number) => {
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

  useEffect(() => {
    let hoursForCalc = 0;
    if (bookingType === 'short') hoursForCalc = bookingForm.totalHours;
    else if (bookingType === 'half') hoursForCalc = 12;
    else if (bookingType === 'full') hoursForCalc = 24;

    if (bookingForm.startDate && bookingForm.selectedDays.length > 0 && hoursForCalc > 0) {
      const schedule = calculateProjectedScheduleDashboard(bookingForm.startDate, bookingForm.selectedDays, bookingForm.dayTimes, bookingForm.dayDurations, hoursForCalc);
      setProjectedSchedule(schedule);
    } else {
      setProjectedSchedule([]);
    }
  }, [bookingType, bookingForm.totalHours, bookingForm.startDate, bookingForm.selectedDays, bookingForm.dayTimes, bookingForm.dayDurations]);

  // Generate Preview Events Effect
  useEffect(() => {
    const addedEvents = generateAllClassEvents(addedSubjects);
    let currentFormEvents: any[] = [];
    let hoursForCalc = 0;
    if (bookingType === 'short') hoursForCalc = bookingForm.totalHours;
    else if (bookingType === 'half') hoursForCalc = 12;
    else if (bookingType === 'full') hoursForCalc = 24;

    if (bookingForm.startDate && bookingForm.selectedDays.length > 0 && hoursForCalc > 0 && bookingForm.subject_name) {
      const serializedTime = Object.entries(bookingForm.dayTimes)
        .map(([day, time]) => {
          const dur = bookingForm.dayDurations[day] ? bookingForm.dayDurations[day].replace(' ชม.', '') : '1';
          return `${day}:${time}|${dur}`;
        })
        .join(';');

      const tempSubject = {
        subject_name: bookingForm.subject_name + " (กำลังเลือก)",
        tutor_name: bookingForm.tutor_name,
        start_date: bookingForm.startDate,
        schedule: bookingForm.selectedDays.join(','),
        time: serializedTime,
        duration: '1 ชม.',
        totalHours: bookingForm.totalHours,
        continuity: bookingType === 'short' ? 'คอร์สสั้น' : (bookingType === 'half' ? 'ครึ่งเทอม' : 'เต็มเทอม'),
        payment_status: 'pending'
      };
      currentFormEvents = generateAllClassEvents([tempSubject]);
    }

    const all = [...addedEvents, ...currentFormEvents].sort((a, b) => a.date.getTime() - b.date.getTime());
    setPreviewEvents(all);
  }, [addedSubjects, bookingForm, bookingType]);

  const toggleDay = (day: string) => {
    setBookingForm(prev => {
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
    setBookingForm(prev => ({ ...prev, dayTimes: { ...prev.dayTimes, [day]: time } }));
  };

  const setDurationForDay = (day: string, duration: string) => {
    setBookingForm(prev => ({ ...prev, dayDurations: { ...prev.dayDurations, [day]: duration } }));
  };

  const addSubjectToCart = async () => {
    const missingTimes = bookingForm.selectedDays.filter(day => !bookingForm.dayTimes[day]);
    if (missingTimes.length > 0) {
      alert(`กรุณาระบุเวลาเรียนสำหรับ: ${missingTimes.join(', ')}`);
      return;
    }

    if (!bookingForm.subject_name || !bookingForm.tutor_name || !bookingForm.startDate || bookingForm.selectedDays.length === 0) {
      alert("กรุณากรอกข้อมูลให้ครบถ้วน (วิชา, ติวเตอร์, วันเริ่มเรียน, วันที่เรียน)");
      return;
    }

    let price = 0;
    let finalTotalHours = bookingForm.totalHours;
    if (bookingType === 'half') finalTotalHours = 12;
    else if (bookingType === 'full') finalTotalHours = 24;

    try {
      const basePrice = await fetchPriceFromAPI(
        form.classroom || 'มัธยมต้น', // Use personal info form classroom
        bookingForm.groupType,
        bookingType === 'short' ? 'คอร์สสั้น' : (bookingType === 'half' ? 'ครึ่งเทอม' : 'เต็มเทอม'),
        bookingForm.purpose
      );
      if (bookingType === 'short') price = basePrice * finalTotalHours;
      else price = basePrice;
    } catch (e) {
      console.error("Price calc error", e);
    }

    const serializedTime = Object.entries(bookingForm.dayTimes)
      .map(([day, time]) => {
        const dur = bookingForm.dayDurations[day] ? bookingForm.dayDurations[day].replace(' ชม.', '') : '1';
        return `${day}:${time}|${dur}`;
      })
      .join(';');

    const newSubject = {
      subject_name: bookingForm.subject_name,
      tutor_name: bookingForm.tutor_name,
      purpose: bookingForm.purpose,
      group_type: bookingForm.groupType,
      course_type: bookingForm.course_type,
      continuity: bookingType === 'short' ? 'คอร์สสั้น' : (bookingType === 'half' ? 'ครึ่งเทอม' : 'เต็มเทอม'),
      start_date: bookingForm.startDate,
      schedule: bookingForm.selectedDays, // Array
      time: serializedTime,
      duration: '1 ชม.',
      totalHours: finalTotalHours,
      equipment: bookingForm.equipment,
      extra: bookingForm.extra,
      price: price,
      // displaySchedule: projectedSchedule // Optional
    };

    setAddedSubjects([...addedSubjects, newSubject]);

    setBookingForm({
      ...bookingForm,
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

  const removeSubjectFromCart = (index: number) => {
    setAddedSubjects(addedSubjects.filter((_, i) => i !== index));
  };









  // handle input เปลี่ยนค่า (จัดการ Async function เมื่อ 'classroom' เปลี่ยน)
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, type, value, checked } = e.target as HTMLInputElement;

    setForm((prev) => {
      let newForm = {
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      } as FormState;

      // คำนวณอายุอัตโนมัติ
      if (name === 'birthday') {
        const ageObj = calculateAgeDetail(value);
        const ageStr = `${ageObj.years} ปี ${ageObj.months} เดือน ${ageObj.days} วัน`;
        newForm = { ...newForm, age: ageStr };
      }

      return newForm;
    });


  };

  // ตรวจว่าติ๊กครบทุกข้อหรือยัง
  const isAllAgreed = [
    form.agree1,
    form.agree2,
    form.agree3,
    form.agree4,
    form.agree5,
    form.agree6,
    form.agree7,
  ].every(Boolean);

  // ----------------------------------------------------------------
  // Final Submission
  // ----------------------------------------------------------------
  // ----------------------------------------------------------------
  // Final Submission
  // ----------------------------------------------------------------
  const handleSubmit = async (e?: React.FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault();
    // Validate Personal Info
    const requiredFields = ['fullname', 'nickname', 'phone', 'lineid', 'parent_name', 'parent_phone', 'birthday'];
    // @ts-ignore
    const missingFields = requiredFields.filter(field => !form[field]);

    if (missingFields.length > 0) {
      alert("⚠️ กรุณากรอกข้อมูลส่วนตัวให้ครบถ้วนก่อนจองคอร์สเรียน\n(ชื่อ-สกุล, ชื่อเล่น, เบอร์โทร, Line ID, ข้อมูลผู้ปกครอง)");
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!isAllAgreed) {
      alert("⚠️ กรุณาติ๊กยอมรับข้อปฏิบัติและกติกาทั้งหมดก่อนส่งฟอร์ม");
      return;
    }

    if (addedSubjects.length === 0) {
      alert("กรุณาเพิ่มวิชาอย่างน้อย 1 วิชา");
      return;
    }

    const totalFee = addedSubjects.reduce((sum, subj) => sum + subj.price, 0);

    // Update subjects for API consistency
    const subjectsForPayload = addedSubjects.map(subj => ({
      ...subj,
      schedule: Array.isArray(subj.schedule) ? subj.schedule.join(',') : subj.schedule
    }));

    const payload = {
      ...form, // Personal Info
      subjects: subjectsForPayload,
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
        window.location.reload();
      } else {
        alert("❌ เกิดข้อผิดพลาด: " + result.message);
      }
    } catch (err) {
      alert("⚠️ ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้");
    }
  };

  const changeDate = (amount: number) => {
    const newDate = new Date(currentDate || new Date());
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

  return (
    <main className="min-h-screen bg-pink-50 py-10">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header: Title + Back button (top-right) */}
        <header className="flex items-center justify-between bg-white p-4 rounded-xl shadow">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-pink-600">📋 แบบฟอร์มข้อมูลนักเรียน</h1>
            <p className="text-sm text-gray-500">กรอกข้อมูลนักเรียนและวิชาที่ต้องการ</p>
          </div>

          <div>
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="ย้อนกลับ"
              className="inline-flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-100 transition"
            >
              ← ย้อนกลับ
            </button>
          </div>
        </header>

        {/* Combined Form Section */}
        <section className="bg-white p-8 rounded-xl shadow-md">
          <form
            onSubmit={handleSubmit}
            className="space-y-8"
          >
            {/* Personal Information */}
            <div>
              <h2 className="text-2xl font-bold text-pink-600 mb-6 flex items-center gap-2">
                👤 ข้อมูลส่วนตัว
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="รหัสประจำตัวนักเรียน"
                  name="keystudentID"
                  placeholder="ใช้รหัสที่เจ้าหน้าที่แจ้งเท่านั้น"
                  value={form.keystudentID}
                  onChange={handleChange}
                  required
                  disabled={true}
                />
                <Input
                  label="ชื่อ-นามสกุลจริง *"
                  name="fullname"
                  value={form.fullname}
                  onChange={handleChange}
                  required
                />
                <Input
                  label="รหัสผ่าน"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="กำหนดรหัสผ่าน..."
                />
                <Input
                  label="ชื่อเล่น"
                  name="nickname"
                  value={form.nickname}
                  onChange={handleChange}
                />
                <Select
                  label="เพศ"
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  options={["ชาย", "หญิง", "อื่นๆ"]}
                />
                <Input
                  label="วันเดือนปีเกิด"
                  name="birthday"
                  type="date"
                  value={form.birthday}
                  onChange={handleChange}
                />
                <Input
                  label="อายุ "
                  name="age"
                  value={form.age}
                  onChange={handleChange}
                  disabled={true}
                />
                <Input
                  label="เบอร์โทรศัพท์ *"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
                <Input
                  label="ID Line *"
                  name="lineid"
                  value={form.lineid}
                  onChange={handleChange}
                  required
                />
                <Input
                  label="Email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                />
                <Select
                  label="ชั้นเรียน"
                  name="classroom"
                  value={form.classroom}
                  onChange={handleChange}
                  options={["มัธยมต้น", "มัธยมปลาย", "ปริญญาตรี"]}
                />
                <Input
                  label="ชื่อสถานศึกษาปัจจุบัน"
                  name="school"
                  value={form.school}
                  onChange={handleChange}
                />
                <Input
                  label="สายการเรียน/คณะ/สาขา"
                  name="major"
                  value={form.major}
                  onChange={handleChange}
                />
                <Input
                  label="ชื่อ-สกุลจริงของผู้ปกครอง"
                  name="parent_name"
                  value={form.parent_name}
                  onChange={handleChange}
                  required
                />
                <Select
                  label="เกี่ยวข้องเป็น"
                  name="relation"
                  value={form.relation}
                  onChange={handleChange}
                  options={["บิดา", "มารดา", "ผู้ปกครองอื่นๆ"]}
                />
                <Input
                  label="เบอร์ติดต่อผู้ปกครอง"
                  name="parent_phone"
                  value={form.parent_phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>


            {/* Subject/Booking Information - Complete Dashboard Replacement */}
            <div className="pt-6 border-t border-gray-200">
              <h2 className="text-2xl font-bold text-pink-600 mb-6 flex items-center gap-2">
                <LuCalendar className="w-8 h-8" />
                จองเวลาเรียน
              </h2>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Booking Form Side */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Step 1: Tutor & Subject Identification */}
                  <div className="bg-pink-50 p-6 rounded-2xl border border-pink-100 shadow-sm transition-all hover:shadow-md">
                    <h3 className="text-lg font-bold text-pink-700 mb-4 flex items-center gap-2">
                      <LuBookOpen className="w-5 h-5" />
                      1. เลือกวิชาและติวเตอร์
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Tutor Selection */}
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-pink-900 ml-1">เลือกพี่ติวเตอร์</label>
                        <select
                          className="w-full p-4 rounded-xl border-2 border-pink-200 focus:border-pink-500 focus:ring-4 focus:ring-pink-100 outline-none transition-all bg-white text-gray-700 font-medium"
                          value={bookingForm.tutor_name}
                          onChange={(e) => setBookingForm(prev => ({ ...prev, tutor_name: e.target.value, subject_name: '' }))}
                        >
                          <option value="">-- เลือกติวเตอร์ --</option>
                          {tutors.map((t, idx) => {
                            const subjs = getSubjects(t);
                            const subjStr = subjs.join(', ');
                            const name = t.nickname || t.full_name;
                            return (
                              <option key={idx} value={name}>พี่{name} ({subjStr})</option>
                            );
                          })}
                        </select>
                      </div>

                      {/* Subject Selection */}
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-pink-900 ml-1">วิชาที่ต้องการเรียน</label>
                        <select
                          className="w-full p-4 rounded-xl border-2 border-pink-200 focus:border-pink-500 focus:ring-4 focus:ring-pink-100 outline-none transition-all bg-white text-gray-700 font-medium disabled:opacity-50 disabled:bg-gray-50"
                          value={bookingForm.subject_name}
                          onChange={(e) => setBookingForm(prev => ({ ...prev, subject_name: e.target.value }))}
                          disabled={!bookingForm.tutor_name}
                        >
                          <option value="">-- เลือกวิชา --</option>
                          {bookingForm.tutor_name && (() => {
                            const selectedTutor = tutors.find(t => (t.nickname || t.full_name) === bookingForm.tutor_name);
                            const subjects = getSubjects(selectedTutor);
                            return subjects.map((s: string, idx: number) => (
                              <option key={idx} value={s.trim()}>{s.trim()}</option>
                            ));
                          })()}
                        </select>
                      </div>

                      {/* Purpose Selection */}
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-semibold text-pink-900 ml-1">วัตถุประสงค์การเรียน</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {['เพิ่มเกรด', 'สอบเข้า', 'ติวเสริม', 'ติวเร่งด่วน'].map((p) => (
                            <button
                              key={p}
                              type="button"
                              onClick={() => setBookingForm(prev => ({ ...prev, purpose: p }))}
                              className={`p-3 rounded-xl text-sm font-bold transition-all border-2 ${bookingForm.purpose === p
                                ? 'bg-pink-500 text-white border-pink-500 shadow-lg scale-105'
                                : 'bg-white text-pink-600 border-pink-100 hover:border-pink-300'
                                }`}
                            >
                              {p}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Course Type & Intensity */}
                  <div className="bg-white p-6 rounded-2xl border-2 border-pink-100 shadow-sm transition-all hover:shadow-md">
                    <h3 className="text-lg font-bold text-pink-700 mb-4 flex items-center gap-2">
                      <LuList className="w-5 h-5" />
                      2. รูปแบบการเรียนและความต่อเนื่อง
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Course Type */}
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-pink-900 ml-1">สถานที่เรียน</label>
                        <div className="flex gap-2 p-1 bg-pink-50 rounded-xl border border-pink-100">
                          {['ออนไลน์', 'ออนไซต์'].map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setBookingForm(prev => ({ ...prev, course_type: type }))}
                              className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${bookingForm.course_type === type
                                ? 'bg-white text-pink-600 shadow-sm ring-1 ring-pink-200'
                                : 'text-gray-500 hover:text-pink-600'
                                }`}
                            >
                              {type}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Continuity Type */}
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-pink-900 ml-1">ความต่อเนื่องของคอร์ส</label>
                        <div className="flex gap-2 p-1 bg-pink-50 rounded-xl border border-pink-100">
                          {[
                            { id: 'short', label: 'คอร์สสั้น' },
                            { id: 'half', label: 'ครึ่งเทอม' },
                            { id: 'full', label: 'เต็มเทอม' }
                          ].map((type) => (
                            <button
                              key={type.id}
                              type="button"
                              onClick={() => setBookingType(type.id)}
                              className={`flex-1 py-3 rounded-lg text-sm font-bold transition-all ${bookingType === type.id
                                ? 'bg-white text-pink-600 shadow-sm ring-1 ring-pink-200'
                                : 'text-gray-500 hover:text-pink-600'
                                }`}
                            >
                              {type.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Group Type */}
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-pink-900 ml-1">ลักษณะกลุ่มเรียน</label>
                        <select
                          className="w-full p-4 rounded-xl border-2 border-pink-200 focus:border-pink-500 focus:ring-4 focus:ring-pink-100 outline-none transition-all bg-white text-gray-700 font-medium"
                          value={bookingForm.groupType}
                          onChange={(e) => setBookingForm(prev => ({ ...prev, groupType: e.target.value }))}
                        >
                          <option value="เดี่ยว">ตัวต่อตัว</option>
                          <option value="กลุ่ม 2 คน">เรียนกลุ่ม 2 คน</option>
                          <option value="กลุ่ม 3 คน">เรียนกลุ่ม 3 คน</option>
                          <option value="กลุ่ม 4 คน">เรียนกลุ่ม 4 คน</option>
                          <option value="กลุ่ม 5 คน">เรียนกลุ่ม 5 คน</option>
                        </select>
                      </div>

                      {/* Extra Details */}
                      <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-semibold text-pink-900 ml-1">รายละเอียดที่พี่ติวเตอร์ควรทราบ</label>
                        <textarea
                          className="w-full p-4 rounded-xl border-2 border-pink-200 focus:border-pink-500 focus:ring-4 focus:ring-pink-100 outline-none transition-all bg-white text-gray-700 font-medium h-[100px] resize-none"
                          placeholder="อธิบายความต้องการเพิ่มเติมสำหรับผู้เรียน..."
                          value={bookingForm.extra}
                          onChange={(e) => setBookingForm(prev => ({ ...prev, extra: e.target.value }))}
                        />
                      </div>

                      {/* Total Hours for short course */}
                      {bookingType === 'short' && (
                        <div className="space-y-2 md:col-span-2 animation-fade-in">
                          <label className="text-sm font-semibold text-pink-900 ml-1">จำนวนชั่วโมงเรียนทั้งหมด</label>
                          <div className="relative">
                            <input
                              type="number"
                              className="w-full p-4 rounded-xl border-2 border-pink-200 focus:border-pink-500 outline-none bg-white font-bold text-center text-2xl text-pink-600"
                              value={bookingForm.totalHours || ''}
                              onChange={(e) => setBookingForm(prev => ({ ...prev, totalHours: Number(e.target.value) }))}
                              placeholder="0"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-pink-400">ชั่วโมง</span>
                          </div>
                          <p className="text-xs text-pink-400 mt-1 italic">* ระบุจำนวนชั่วโมงที่ต้องการเรียนตามตกลงกับเจ้าหน้าที่</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Step 3: Date & Schedule Selection */}
                  <div className="bg-pink-50 p-6 rounded-3xl border border-pink-100 shadow-sm overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-pink-100/50 rounded-full blur-3xl -mr-16 -mt-16"></div>
                    <h3 className="text-lg font-bold text-pink-700 mb-6 flex items-center gap-2 relative z-10">
                      <LuCalendar className="w-5 h-5 text-pink-500" />
                      3. กำหนดวันเริ่มเรียนและตารางสอน
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                      {/* Start Date */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-pink-900 flex items-center gap-2">
                          📅 วันที่เริ่มเรียนครั้งแรก
                        </label>
                        <input
                          type="date"
                          className="w-full p-4 rounded-xl border-2 border-pink-200 focus:border-pink-500 outline-none bg-white shadow-inner font-medium text-gray-700"
                          value={bookingForm.startDate}
                          onChange={(e) => setBookingForm(prev => ({ ...prev, startDate: e.target.value }))}
                        />
                      </div>

                      {/* Day Toggles */}
                      <div className="space-y-3">
                        <label className="text-sm font-bold text-pink-900">🗓️ วันที่สะดวกเรียน (เลือกได้มากกว่า 1 วัน)</label>
                        <div className="flex flex-wrap gap-2">
                          {['จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์', 'อาทิตย์'].map((day) => {
                            const isSelected = bookingForm.selectedDays.includes(day);
                            return (
                              <button
                                key={day}
                                type="button"
                                onClick={() => toggleDay(day)}
                                className={`px-4 py-2 rounded-xl text-sm font-black border-2 transition-all ${isSelected
                                  ? 'bg-pink-500 text-white border-pink-500 shadow-md scale-105'
                                  : 'bg-white text-gray-400 border-gray-100 hover:border-pink-200'
                                  }`}
                              >
                                {day}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Time & Duration for selected days */}
                    {bookingForm.selectedDays.length > 0 && (
                      <div className="mt-8 space-y-4 pt-6 border-t border-pink-100 relative z-10">
                        <p className="text-xs font-black text-pink-500 uppercase tracking-widest pl-1">ระบุรายละเอียดเวลาเรียนตามวัน</p>
                        <div className="grid grid-cols-1 gap-3">
                          {bookingForm.selectedDays.map((day) => (
                            <div key={day} className="flex flex-col md:flex-row items-center gap-3 bg-white p-3 rounded-2Xl border border-pink-50 shadow-sm animate-slide-up">
                              <span className="w-24 text-sm font-black text-pink-700">{day}</span>
                              <div className="flex-1 flex items-center gap-2 w-full">
                                <input
                                  type="time"
                                  className="flex-1 p-3 rounded-xl border border-pink-100 bg-pink-50/30 text-sm font-bold focus:outline-none focus:border-pink-400"
                                  value={bookingForm.dayTimes[day] || ''}
                                  onChange={(e) => setTimeForDay(day, e.target.value)}
                                />
                                <div className="h-6 w-[2px] bg-pink-100"></div>
                                <select
                                  className="w-28 p-3 rounded-xl border border-pink-100 bg-pink-50/30 text-sm font-bold focus:outline-none focus:border-pink-400 cursor-pointer"
                                  value={bookingForm.dayDurations[day] || '1 ชม.'}
                                  onChange={(e) => setDurationForDay(day, e.target.value)}
                                >
                                  {["1", "1.5", "2", "2.5", "3"].map(h => (
                                    <option key={h} value={`${h} ชม.`}>{h} ชม.</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Sidebar: Prediction & Cart */}
                <div className="space-y-6">
                  {/* Predicted Schedule Card */}
                  <div className="bg-white rounded-3xl border-2 border-pink-100 shadow-sm overflow-hidden">
                    <div className="bg-pink-500 p-4 text-white">
                      <h3 className="font-black flex items-center gap-2 text-sm uppercase tracking-wider text-white">
                        <LuCalendar className="w-5 h-5 text-white" />
                        ตารางเรียนคาดการณ์
                      </h3>
                    </div>

                    <div className="p-4 bg-white min-h-[150px]">
                      {projectedSchedule.length > 0 ? (
                        <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                          {projectedSchedule.map((line, idx) => (
                            <div key={idx} className="flex gap-3 animate-fade-in hover:bg-pink-50 p-2 rounded-xl transition-colors">
                              <div className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">
                                {idx + 1}
                              </div>
                              <p className="text-xs font-bold text-gray-700 leading-relaxed">{line}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="h-40 flex flex-col items-center justify-center text-center p-6 space-y-3 grayscale opacity-40">
                          <LuCalendar className="w-12 h-12 text-pink-300" />
                          <p className="text-xs font-black text-pink-900 leading-relaxed">เลือกวัน/เวลาด้านซ้าย<br />เพื่อดูตารางเรียนคาดการณ์ที่นี่</p>
                        </div>
                      )}
                    </div>

                    {/* Quick Price Badge */}
                    <div className="p-4 bg-pink-50 border-t border-pink-100 flex items-center justify-between">
                      <span className="text-xs font-black text-pink-800">ค่าเรียนวิชานี้ที่แสดง</span>
                      <span className="text-lg font-black text-pink-600">
                        {calculateProjectedPrice() > 0 ? `${calculateProjectedPrice().toLocaleString()}.-` : 'รอครบ'}
                      </span>
                    </div>

                    {/* Add to List Button */}
                    <div className="p-4">
                      <button
                        type="button"
                        onClick={addSubjectToCart}
                        disabled={!bookingForm.subject_name || !bookingForm.startDate || bookingForm.selectedDays.length === 0}
                        className="w-full py-4 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-400 text-white font-black text-lg shadow-lg shadow-pink-200 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-40 disabled:grayscale disabled:scale-100 disabled:shadow-none"
                      >
                        เพิ่มวิชานี้ลงในรายการ ➕
                      </button>
                    </div>
                  </div>

                  {/* Added Subjects List */}
                  {addedSubjects.length > 0 && (
                    <div className="bg-white rounded-3xl border-2 border-pink-100 shadow-sm overflow-hidden">
                      <div className="bg-pink-50 p-4 border-b border-pink-100">
                        <h3 className="font-black flex items-center gap-2 text-sm uppercase tracking-wider text-pink-800">
                          <LuList className="w-5 h-5" />
                          รายการที่เลือก ({addedSubjects.length})
                        </h3>
                      </div>
                      <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto">
                        {addedSubjects.map((subj, idx) => (
                          <div key={idx} className="p-4 bg-pink-50/50 rounded-2xl border border-pink-100 relative group animate-slide-left">
                            <button
                              type="button"
                              onClick={() => removeSubjectFromCart(idx)}
                              className="absolute -top-2 -right-2 w-8 h-8 bg-white text-rose-500 rounded-full shadow-md border border-rose-100 flex items-center justify-center text-lg hover:bg-rose-50 transition-colors z-20"
                            >
                              ×
                            </button>
                            <div className="flex items-center gap-3 mb-2">
                              <div className="p-2 bg-white rounded-xl shadow-sm">
                                <LuBookOpen className="w-5 h-5 text-pink-500" />
                              </div>
                              <div>
                                <p className="text-sm font-black text-pink-900">{subj.subject_name}</p>
                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-tighter">เรียนกับ พี่{subj.tutor_name}</p>
                              </div>
                            </div>
                            <div className="flex justify-between items-end mt-2">
                              <div>
                                <p className="text-[10px] font-black text-pink-400">{subj.continuity || 'คอร์สสั้น'}</p>
                                <p className="text-xs font-black text-gray-700">{subj.price.toLocaleString()} บาท</p>
                              </div>
                              <span className="text-[10px] p-1.5 px-3 bg-white rounded-lg border border-pink-100 font-bold text-pink-600 shadow-sm">{subj.course_type}</span>
                            </div>
                          </div>
                        ))}

                        {/* Grand Total */}
                        <div className="pt-4 border-t-2 border-dashed border-pink-200">
                          <div className="flex justify-between items-center px-2">
                            <span className="text-sm font-black text-pink-900">ยอดรวมทั้งหมด</span>
                            <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-rose-500">
                              {addedSubjects.reduce((sum, s) => sum + s.price, 0).toLocaleString()}.-
                            </span>
                          </div>
                        </div>

                        {/* Final Confirmation Button */}
                        <button
                          type="button"
                          onClick={() => handleSubmit()}
                          className="w-full mt-4 py-4 rounded-3xl bg-pink-600 text-white font-black text-xl shadow-2xl shadow-pink-200 hover:bg-pink-700 transition animate-pulse"
                        >
                          ยืนยันการจองทั้งหมด ✅
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* แบบสอบถาม */}
            <div className="pt-6 border-t border-gray-200">
              <h2 className="text-2xl font-bold text-pink-600 mb-6 flex items-center gap-2">
                📋 แบบสอบถาม
              </h2>

              {/* รู้จักติวเตอร์จากช่องทางใด */}
              <div className="mb-6">
                <Select
                  label="รู้จักติวเตอร์พี่สาวคนสวยจากช่องทางใด"
                  name="channel"
                  value={form.channel || ""}
                  onChange={handleChange}
                  options={[
                    "Facebook",
                    "Instagram",
                    "TikTok",
                    "เพื่อนแนะนำ",
                    "อื่นๆ",
                  ]}
                />
              </div>

              {/* เหตุผลที่เลือกเรียน */}
              <div className="mb-6">
                <p className="font-medium mb-3 text-gray-800">
                  ทำไมถึงตัดสินใจเรียนวิชานี้กับติวเตอร์พี่สาวคนสวย{" "}
                  <span className="text-gray-500">(เลือกได้มากกว่า 1)</span>
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { name: "reason1", label: "สอนเข้าใจง่าย" },
                    { name: "reason2", label: "ติวเตอร์ดูเป็นกันเอง" },
                    { name: "reason3", label: "คนรู้จักบอกว่าดี" },
                    { name: "reason4", label: "เห็นรีวิว/ผลลัพธ์น่าเชื่อถือ" },
                    { name: "reason5", label: "ราคาคุ้มค่า" },
                    { name: "reason6", label: "เป็นผู้ติดตามอยู่แล้ว" },
                  ].map((item) => (
                    <label
                      key={item.name}
                      className="flex items-center space-x-2 bg-white border rounded-lg px-3 py-2 hover:bg-green-100 transition"
                    >
                      <input
                        type="checkbox"
                        name={item.name}
                        // @ts-ignore
                        checked={form[item.name]}
                        onChange={handleChange}
                        className="h-4 w-4 text-green-600"
                      />
                      <span className="text-gray-700">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* ข้อเสนอแนะเพิ่มเติม */}
              <div>
                <label className="block font-medium text-gray-700 mb-2">
                  ข้อเสนอแนะเพิ่มเติม
                </label>
                <textarea
                  name="comment"
                  value={form.comment || ""}
                  onChange={handleChange}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-pink-300 focus:outline-none"
                  placeholder="ข้อเสนอแนะอื่นๆ..."
                  rows={4}
                ></textarea>
              </div>
            </div>

            {/* ข้อปฏิบัติและกติกา */}
            <div className="pt-6 border-t border-gray-200">
              <h2 className="text-2xl font-bold text-pink-600 mb-6 flex items-center gap-2">
                📜 ข้อปฏิบัติและกติกา
              </h2>

              <div className="space-y-2 text-gray-700">
                <label>
                  <input
                    type="checkbox"
                    name="agree1"
                    checked={form.agree1}
                    onChange={handleChange}
                  />{" "}
                  ข้าพเจ้าขอรับรองว่า ข้อความข้างต้นเป็นความจริงทุกประการ หากปรากฏเป็นความเท็จข้าพเจ้าขอรับผิดตามกฎหมาย โดยให้ถือคำให้การนี้เป็นหลักฐานในชั้นศาลได้
                </label>
                <br />
                <label>
                  <input
                    type="checkbox"
                    name="agree2"
                    checked={form.agree2}
                    onChange={handleChange}
                  />{" "}
                  ข้าพเจ้า เจ้าของข้อมูลส่วนบุคคล หรือผู้ปกครอง/ผู้ใช้อำนาจปกครองที่มีอำนาจกระทำการแทน ให้ความยินยอมแก่สถาบันในการเก็บรวบรวมข้อมูลส่วนบุคคลของผู้สมัครเรียน
                </label>
                <br />
                <label>
                  <input
                    type="checkbox"
                    name="agree3"
                    checked={form.agree3}
                    onChange={handleChange}
                  />{" "}
                  ในการสมัครเรียน นักเรียนได้แจ้งให้ผู้ปกครองรับทราบก่อนตกลงค่าเรียนเรียบร้อยแล้ว หากตกลงค่าเรียนแล้วไม่มีการเปลี่ยนแปลงภายหลัง และยินยอมให้เจ้าหน้าที่แอดมินติดต่อผู้ปกครองตามข้อมูลที่ให้ไว้
                </label>
                <br />
                <label>
                  <input
                    type="checkbox"
                    name="agree4"
                    checked={form.agree4}
                    onChange={handleChange}
                  />{" "}
                  ในการชำระค่าเรียน ให้ชำระก่อนวันเรียนจริงอย่างน้อย 24 ชั่วโมงเพื่อเป็นการคอนเฟิร์มตารางเรียน เช่น หากมีตารางเรียนวันอังคารให้ชำระตั้งแต่วันจันทร์ หรือตามที่มีการตกลงไว้ หากไม่ทำการคอนเฟิร์มไว้ จะถือว่าวันนั้นหยุดเรียน
                </label>
                <br />
                <label>
                  <input
                    type="checkbox"
                    name="agree5"
                    checked={form.agree5}
                    onChange={handleChange}
                  />{" "}
                  กรณีลาเรียน-ติดธุระ ไม่ว่าเหตุผลใดก็ตาม ให้แจ้งก่อนถึงเวลาเรียนอย่างน้อย 1 วัน หรือเร็วที่สุดที่จะแจ้งได้
                </label>
                <br />
                <label>
                  <input
                    type="checkbox"
                    name="agree6"
                    checked={form.agree6}
                    onChange={handleChange}
                  />{" "}
                  กรณีต้องการยกเลิกการติว (ไม่เรียนต่อแล้ว) ไม่ว่าเหตุผลใดก็ตาม ให้แจ้งก่อนถึงวันเรียนครั้งถัดไปอย่างน้อย 7 วัน
                </label>
                <br />
                <label>
                  <input
                    type="checkbox"
                    name="agree7"
                    checked={form.agree7}
                    onChange={handleChange}
                  />{" "}
                  การขาดการชำระค่าเรียนหรือขาดเรียนเกิน 2 ครั้งติดต่อกัน เจ้าหน้าที่แอดมินขออนุญาตโทรติดต่อกับผู้ปกครอง และหากไม่ได้รับความร่วมมือใดๆจะทำการยกเลิกการติวโดยทันที และจะอนุญาตให้เรียนต่อเมื่อได้รับการติดต่อที่ชัดเจนจากผู้ปกครองเท่านั้น
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-8 text-center space-x-3">
              <button
                type="submit"
                disabled={!isAllAgreed}
                className={`px-8 py-3 rounded-lg font-semibold ${isAllAgreed
                  ? "bg-pink-600 hover:bg-pink-700 text-white"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
              >
                💾 บันทึกข้อมูลการสมัครเรียน
              </button>
              <button
                type="reset"
                onClick={() => window.location.reload()}
                className="bg-gray-300 text-black px-4 py-2 rounded-lg hover:bg-gray-400 transition"
                // เพิ่มการตรวจสอบให้ปุ่ม reset ทำงานได้หากมีข้อมูลถูกกรอก
                disabled={!Object.values(form).some(value => value !== "" && value !== false)}
              >
                ❌ ยกเลิก
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

// ------------------------------------------------------------
// 4. คอมโพเนนต์ใหม่สำหรับเลือกตารางเรียน (ScheduleSelect) 
// ------------------------------------------------------------

function ScheduleSelect({
  label,
  name,
  selectedDays,
  onChange,
}: {
  label: string;
  name: string;
  selectedDays: string[];
  onChange: (days: string[]) => void;
}) {
  const daysOfWeek = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];

  const handleDayChange = (day: string, isChecked: boolean) => {
    let newSelectedDays;
    if (isChecked) {
      newSelectedDays = [...selectedDays, day];
    } else {
      newSelectedDays = selectedDays.filter((d) => d !== day);
    }
    onChange(newSelectedDays);
  };

  // แสดงผลลัพธ์ที่ถูกเลือกสำหรับผู้ใช้
  const displayValue = selectedDays.length > 0 ? selectedDays.join(', ') : 'ยังไม่เลือกวัน';

  return (
    <div>
      <label className="block text-gray-700 font-medium mb-1">{label}</label>
      <div className="border rounded-lg p-3 bg-white">
        <div className="mb-2 text-sm text-gray-600">
          **วันที่เลือก:** {displayValue}
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-1">
          {daysOfWeek.map((day) => (
            <label
              key={day}
              className={`flex items-center justify-center p-1 rounded-md text-sm cursor-pointer transition ${selectedDays.includes(day)
                ? "bg-pink-500 text-white shadow-md"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
            >
              <input
                type="checkbox"
                name={name}
                value={day}
                checked={selectedDays.includes(day)}
                onChange={(e) => handleDayChange(day, e.target.checked)}
                className="sr-only"
              />
              {day.substring(0, 1)}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}


/* Components ย่อย */
function Input({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder = "",
  disabled = false,
}: {
  label: string;
  name: string;
  value: any;
  onChange: any;
  type?: string;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="block text-gray-700 font-medium mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        name={name}
        type={type}
        value={value || ""}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={`w-full border rounded-lg px-3 py-2 ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
      />
    </div>
  );
}

function Select({
  label,
  name,
  value,
  onChange,
  options = [],
}: {
  label: string;
  name: string;
  value: any;
  onChange: any;
  options?: string[];
}) {
  return (
    <div>
      <label className="block text-gray-700 font-medium mb-1">{label}</label>
      <select
        name={name}
        value={value || ""}
        onChange={onChange}
        className="w-full border rounded-lg px-3 py-2"
      >
        <option value="">เลือก{label}</option>
        {options.map((opt, i) => (
          <option key={i} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
}
