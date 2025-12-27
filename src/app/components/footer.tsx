"use client";
import React from 'react';
import { FaFacebook, FaLine, FaPhoneAlt } from 'react-icons/fa';
import Image from 'next/image';

const Footer: React.FC = () => {
    return (
        <footer className="relative bg-[#A5D7F8] pt-20 pb-10 mt-20">

            {/* Top Curve - Simplified with CSS */}
            <div className="absolute -top-16 left-0 w-full h-16 bg-[#A5D7F8] rounded-t-[50%] z-0 transform scale-x-150"></div>
            {/* Alternatively, just use the main bg with a spacer above, but let's try a simpler approach overlaying white */}
            <div className="absolute -top-24 left-0 w-full h-24 bg-white rounded-b-[100%] z-10"></div>


            <div className="container mx-auto px-4 flex flex-col md:flex-row justify-center items-center gap-10 text-gray-800 relative z-20">

                {/* Left Info */}
                <div className="text-center md:text-left">
                    <p className="font-bold mb-2">เคมี ฟิสิกส์ ชีวะ วิทย์ คณิต แคลคูลัส อังกฤษ จีน ไทย สังคม</p>
                    <p className="font-bold mb-6 text-xl">มาครบจบที่เดียว</p>

                    <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-700 to-gray-900 mb-4">
                        ติดต่อสอบถามเพิ่มเติม
                    </h3>

                    <div className="flex flex-col gap-3 font-medium text-gray-700">
                        <div className="flex items-center gap-2 justify-center md:justify-start hover:text-blue-600 transition-colors cursor-pointer">
                            <FaFacebook className="text-blue-600 text-xl" />
                            <span>Facebook : ติวเตอร์พี่สาวคนสวย</span>
                        </div>
                        <div className="flex items-center gap-2 justify-center md:justify-start hover:text-green-600 transition-colors cursor-pointer">
                            <FaLine className="text-green-500 text-xl" />
                            <span>Line official : @bigsis_tutor</span>
                        </div>
                        <div className="flex items-center gap-2 justify-center md:justify-start">
                            <FaPhoneAlt className="text-gray-600 text-xl" />
                            <span>Tel : 087-555-7771</span>
                        </div>
                    </div>
                </div>

                {/* Right QR Code (Placeholder) */}
                <div className="bg-white p-3 rounded-xl shadow-lg transform rotate-3 hover:rotate-0 transition-transform duration-300">
                    {/* Using a placeholder QR code image */}
                    <Image
                        src="https://placehold.co/150x150?text=QR+Code"
                        alt="Line QR Code"
                        width={150}
                        height={150}
                        className="rounded-lg"
                    />
                </div>

            </div>
        </footer>
    );
};

export default Footer;
