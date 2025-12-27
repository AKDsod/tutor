"use client";
import React from 'react';
import Link from 'next/link';
import { FaClipboardList, FaComments } from 'react-icons/fa';

export default function HeroSection() {
    return (
        <section className="relative w-full bg-white pb-10">

            {/* Blue Curved Background */}
            <div className="w-full bg-[#A5D7F8] pt-24 pb-32 rounded-b-[50%] md:rounded-b-[40%] text-center px-4 relative z-0">
                <h1 className="text-3xl md:text-5xl font-extrabold text-white drop-shadow-md mb-2">
                    หาติวเตอร์ที่ตรงใจ สไตล์ที่ชอบ
                </h1>
                <h2 className="text-xl md:text-2xl font-bold text-gray-700">
                    ไว้ใจ... ติวเตอร์พี่สาวคนสวย
                </h2>

                <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-30">
                    {/* Decorative Bubble/Cloud Patterns could go here */}
                </div>
            </div>

            {/* Cards Container - Overlapping the curved background */}
            <div className="container mx-auto px-4 -mt-20 relative z-10">
                <div className="flex flex-col md:flex-row justify-center gap-6 md:gap-10">

                    {/* Card 1: สมัครเรียน */}
                    <div className="bg-white rounded-3xl p-6 shadow-xl w-full md:w-80 flex flex-col items-center text-center border-4 border-white transform hover:scale-105 transition-transform duration-300">
                        <div className="text-5xl text-gray-400 mb-4">
                            <FaClipboardList />
                        </div>
                        <h3 className="text-xl font-bold text-pink-500 mb-2">สมัครเรียน</h3>
                        <p className="text-xs text-gray-500 mb-4">
                            กรอกข้อมูลรายละเอียดที่ต้องการเรียน<br />
                            แบบตัวต่อตัว แบบกลุ่ม<br />
                            จัดตารางเรียนเองได้
                        </p>
                        <Link href="/student/apply" className="bg-pink-400 hover:bg-pink-500 text-white font-bold py-2 px-8 rounded-full shadow-md transition-colors">
                            คลิกที่นี่
                        </Link>
                    </div>

                    {/* Card 2: ปรึกษาแผนการเรียน */}
                    <div className="bg-white rounded-3xl p-6 shadow-xl w-full md:w-80 flex flex-col items-center text-center border-4 border-white transform hover:scale-105 transition-transform duration-300">
                        <div className="text-5xl text-gray-400 mb-4">
                            <FaComments />
                        </div>
                        <h3 className="text-xl font-bold text-[#4ECDC4] mb-2">ปรึกษาวางแผนการเรียน</h3>
                        <p className="text-xs text-gray-500 mb-4">
                            ยังไม่รู้ว่าต้องการเรียนแบบไหน<br />
                            มีเวลาในการเรียนจำกัด<br />
                            หรือต้องการปรึกษาให้ช่วยวางแผน
                        </p>
                        <button className="bg-[#4ECDC4] hover:bg-[#3dbdb5] text-white font-bold py-2 px-8 rounded-full shadow-md transition-colors">
                            คลิกที่นี่
                        </button>
                    </div>

                </div>
            </div>

            {/* Subject List */}
            <div className="text-center mt-12 px-4">
                <p className="text-lg md:text-xl font-bold text-gray-800 tracking-wide">
                    เคมี ฟิสิกส์ ชีวะ วิทย์ คณิต แคลคูลัส อังกฤษ จีน ไทย สังคม
                </p>
                <p className="text-lg md:text-xl font-bold text-gray-800 mt-2">
                    มาครบจบที่เดียว
                </p>
            </div>

        </section>
    );
}
