"use client";
import React from 'react';
import { FaCheckCircle, FaMobileAlt, FaBookOpen } from 'react-icons/fa';

export default function StepsSection() {
    const steps = [
        {
            num: '1',
            title: 'แจ้งข้อมูลส่วนตัว\nและคอร์สที่ต้องการเรียน',
            desc: 'สามารถสอบถามรายละเอียด\nคอร์สเรียนทั้งแบบเดี่ยว และแบบกลุ่ม\nออนไลน์ หรือตัวต่อตัวได้เลยค่ะ',
            action: true
        },
        {
            num: '2',
            title: 'ได้รับการยืนยัน\nจากระบบรวดเร็ว',
            desc: 'รอรับการยืนยันและตรวจสอบ\nความถูกต้อง\nใช้เวลาเพียงไม่นานค่ะ',
            icon: <FaCheckCircle className="text-4xl text-black" />
        },
        {
            num: '3',
            title: 'ชำระค่าเรียน\nแนบหลักฐานการโอนเงิน',
            desc: 'ชำระค่าเรียนผ่านช่องทางที่สะดวก\nพร้อมแนบหลักฐานการโอน\nเพื่อยืนยันสิทธิ์',
            icon: <FaMobileAlt className="text-4xl text-black" />
        },
        {
            num: '4',
            title: 'เตรียมตัวรอเวลา\nเข้าเรียนได้เลย',
            desc: 'รอรับลิงก์การเรียนหรือตารางนัดหมาย\nเข้าสู่ระบบเพื่อเริ่มเรียน\nได้เลยทันทีค่ะ',
            icon: <FaBookOpen className="text-4xl text-black" />
        }
    ];

    return (
        <section className="py-20 bg-white relative overflow-hidden">

            <div className="text-center mb-16">
                <h2 className="text-3xl font-extrabold text-black">
                    ขั้นตอนการสมัครเรียน
                </h2>
                <p className="text-gray-500 text-sm mt-2">
                    กรุณาทำความเข้าใจขั้นตอน รวมถึงตรวจสอบรายวิชาอย่างถี่ถ้วนก่อนยืนยันการจอง
                </p>
            </div>

            {/* Timeline Background Arrow */}
            <div className="absolute top-1/2 left-0 w-full h-32 md:h-40 bg-[#B2EBF2] -translate-y-1/2 z-0 hidden md:flex items-center">
                <div className="w-full h-full relative">
                    {/* Arrow head effect could be CSS or SVG, simplifying as a bar for now */}
                    <div className="absolute right-0 top-0 h-full w-20 bg-white transform skew-x-[-30deg] origin-top-right"></div>
                    <div className="absolute right-0 bottom-0 h-full w-20 bg-white transform skew-x-[30deg] origin-bottom-right"></div>
                </div>
            </div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {steps.map((step, index) => (
                        <div key={index} className="bg-white rounded-xl shadow-lg p-6 flex flex-col items-center text-center h-full border border-gray-100 min-h-[300px] justify-between">
                            <div>
                                <div className="text-5xl font-extrabold text-black mb-4">{step.num}</div>
                                <h3 className="font-bold text-gray-900 mb-2 whitespace-pre-line leading-tight">{step.title}</h3>
                                <p className="text-xs text-gray-500 whitespace-pre-line mb-4">{step.desc}</p>
                            </div>

                            <div className="mt-auto pt-4">
                                {step.action ? (
                                    <div className="flex flex-col gap-2 w-full">
                                        <button className="bg-pink-300 text-white text-xs py-1.5 px-4 rounded-full font-bold hover:bg-pink-400 transition-colors shadow-sm">
                                            สมัครเรียนคลิกด่วน
                                        </button>
                                        <button className="bg-[#4ECDC4] text-white text-xs py-1.5 px-4 rounded-full font-bold hover:bg-[#3dbdb5] transition-colors shadow-sm">
                                            ปรึกษาพี่แอดมิน
                                        </button>
                                    </div>
                                ) : (
                                    <div className="mb-2">
                                        {step.icon}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </section>
    );
}
