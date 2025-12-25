import Link from 'next/link'
import React from 'react'

const Navbar: React.FC = () => {
  return (
    <nav
      style={{
        padding: '10px',
        background: '#222',
        color: 'white',
        // --- Added for Right Alignment (Flexbox) ---
        display: 'flex',          // Enable flex container
        justifyContent: 'flex-end', // Aligns items to the end (right)
        gap: '15px'               // Add some space between links
      }}
    >
      <Link href="/">Home</Link>
      <Link href="/student">นักเรียน</Link>
      <Link href="/tutor">ติวเตอร์</Link>
      <Link href="/admin">แอดมิน</Link>
      {/* <Link href="/test">ทดสอบหน้า</Link> */}


    </nav>
  )
}

export default Navbar