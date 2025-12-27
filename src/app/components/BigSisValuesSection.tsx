"use client";
import React from 'react';

export default function BigSisValuesSection() {
    const values = [
        { letter: 'B', title: 'BALANCE', desc: 'สมดุลการใช้ชีวิต\nเรียนให้มีความสุข\nผ่านการจัดสรรเวลา', color: 'text-pink-500' },
        { letter: 'I', title: 'INTEGRATION', desc: 'บูรณาการความรู้\nให้เข้ากับยุคสมัย\nและตัวผู้เรียน', color: 'text-yellow-500' },
        { letter: 'G', title: 'GROWTH', desc: 'เติบโตอย่างมั่นคง\nก้าวหน้าอย่างต่อเนื่อง', color: 'text-green-500' },
        { letter: 'S', title: 'SUCCESS', desc: 'เป้าหมายความสำเร็จ\nที่เป็นจริงและจับต้องได้', color: 'text-blue-400' },
        { letter: 'I', title: 'INTEGRITY', desc: 'มั่นคงในความถูกต้อง\nความซื่อสัตย์\nในวิชาชีพ', color: 'text-cyan-600' },
        { letter: 'S', title: 'SERVICE', desc: 'มอบการบริการที่ดีสุด\nเปรียบเสมือนพี่สาว\nที่ดูแลน้องๆ\nด้วยใจ', color: 'text-indigo-600' },
    ];

    return (
        <section className="py-20 bg-white">
            <div className="container mx-auto px-4 text-center">

                <h2 className="text-2xl font-bold text-gray-800 mb-10">
                    เพราะว่าเราเป็น BIGSIS...
                </h2>

                {/* Letters Row */}
                <div className="flex flex-wrap justify-center gap-8 md:gap-12 mb-8">
                    {values.map((item, index) => (
                        <div key={index} className="flex flex-col items-center max-w-[120px]">
                            <span className={`text-6xl md:text-7xl font-serif font-bold ${item.color} drop-shadow-sm`}>
                                {item.letter}
                            </span>
                            <h3 className="text-sm font-bold text-gray-700 mt-2 mb-1 tracking-wider">
                                {item.title}
                            </h3>
                            <p className="text-xs text-gray-500 leading-tight whitespace-pre-line">
                                {item.desc}
                            </p>
                        </div>
                    ))}
                </div>

                <h3 className="text-xl md:text-2xl font-bold text-gray-800 mt-16">
                    ...เลยตั้งใจดูแลนักเรียนเหมือนเป็น <span className="text-gray-900">“น้องของเรา”</span>
                </h3>

            </div>
        </section>
    );
}
