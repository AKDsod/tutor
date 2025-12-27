"use client"
import Link from 'next/link'
import React from 'react'
import LoginModal from './LoginModal'
import { FaTiktok, FaInstagram, FaFacebookF, FaYoutube, FaLine } from 'react-icons/fa';

const Navbar: React.FC = () => {
  const [isLoginModalOpen, setIsLoginModalOpen] = React.useState(false);

  return (
    <>
      <nav className="flex justify-between items-center px-4 md:px-10 py-3 bg-white shadow-sm sticky top-0 z-50 font-sans">

        {/* Left: Logo (Placeholder text/image) */}
        <div className="flex items-center">
          {/* <Image src="/logo.png" width={50} height={50} alt="Logo" /> */}
          <div className="font-bold text-pink-500 text-xl tracking-tighter flex flex-col items-center">
            <span>BIG SIS</span>
            <span className="text-[10px] text-gray-500 font-normal">TUTOR</span>
          </div>
        </div>

        {/* Center: Menu & Socials */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-gray-700 hover:text-pink-500 font-medium">หน้าแรก</Link>

          <div className="flex items-center gap-3 text-xl">
            <a href="#" className="text-black hover:text-pink-500 transition-colors"><FaTiktok /></a>
            <a href="#" className="text-pink-600 hover:text-pink-400 transition-colors"><FaInstagram /></a>
            <a href="#" className="text-blue-600 hover:text-blue-400 transition-colors"><FaFacebookF /></a>
            <a href="#" className="text-red-600 hover:text-red-400 transition-colors"><FaYoutube /></a>
            <a href="#" className="text-green-500 hover:text-green-400 transition-colors"><FaLine /></a>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsLoginModalOpen(true)}
            className="border-2 border-pink-400 text-pink-500 px-4 py-1.5 rounded-full hover:bg-pink-50 transition-colors text-sm font-bold"
          >
            เข้าสู่ระบบ
          </button>
          <Link
            href="/student/apply"
            className="bg-[#5AB2E8] text-white px-4 py-1.5 rounded-full hover:bg-[#4ea2d8] transition-colors text-sm font-bold shadow-md"
          >
            ลงทะเบียน
          </Link>
        </div>

      </nav>

      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </>
  )
}

export default Navbar