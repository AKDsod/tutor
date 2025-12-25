"use client"
// components/TeamSection.js
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react'

// ข้อมูลสมาชิกในทีม
const teamMembers = [
  {
    name: 'Matheus Ferrero',
    role: 'Product Manager',
    imageUrl: '/images/1.jpg', // ต้องเปลี่ยนเป็น path รูปจริง
  },
  {
    name: 'Eva Hudson',
    role: 'Product Designer',
    imageUrl: '/images/3.jpg', // ต้องเปลี่ยนเป็น path รูปจริง
  },
  {
    name: 'Jackie Sanders',
    role: 'Web Designer',
    imageUrl: '/images/4.jpg', // ต้องเปลี่ยนเป็น path รูปจริง
  },
];

// คอมโพเนนต์สำหรับแสดงข้อมูลสมาชิกแต่ละคน
const TeamMemberCard = ({ name, role, imageUrl }: any) => (
  <div className="flex flex-col items-center p-4 h-full">
    {/* ส่วนรูปภาพ - ใช้ Next/Image เพื่อประสิทธิภาพ */}
    <div className="relative w-full aspect-[4/5] rounded-lg overflow-hidden shadow-xl transform transition-transform duration-300 hover:scale-[1.02]">
      <Image
        src={imageUrl}
        alt={name}
        fill
        className="rounded-lg object-cover"
      />
    </div>

    {/* ส่วนข้อความ */}
    <div className="mt-4 text-center">
      <h3 className="text-xl font-bold text-gray-800">{name}</h3>
      <p className="text-sm text-gray-500">{role}</p>
    </div>
  </div>
);

export default function TeamSection() {
  const [emblaRef] = useEmblaCarousel({ loop: true, align: 'start' })

  return (
    <section className="py-16 md:py-24 bg-gray-50 relative overflow-hidden">

      {/* องค์ประกอบตกแต่ง (วงกลมสีฟ้าและสามเหลี่ยมสีชมพู) */}
      <div className="absolute top-10 left-10 w-8 h-8 rounded-full border-4 border-blue-500 opacity-60"></div>
      <div className="absolute top-0 right-0 w-20 h-20 bg-pink-500 transform rotate-45"></div>

      <div className="container mx-auto px-4 max-w-7xl">

        {/* ส่วนหัวข้อ */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
            ISRS – Individual Student Record System

          </h2>
          <p>สถาบันกวดวิชาออนไลน์ติวเตอร์พี่สาวคนสวย</p>
          <p className="mt-4 max-w-2xl mx-auto text-gray-600">
            อยากติวหนังสือ... ติวเตอร์พี่สาวคนสวยช่วยได้นะคะ
          </p>
        </div>

        {/* ส่วนแสดงสมาชิกในทีม (Carousel) */}
        {/* <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex -ml-4 touch-pan-y">
            {teamMembers.map((member) => (
              <div
                className="pl-4 min-w-[85%] sm:min-w-[50%] lg:min-w-[33.33%] flex-none"
                key={member.name}
              >
                <TeamMemberCard
                  name={member.name}
                  role={member.role}
                  imageUrl={member.imageUrl}
                />
              </div>
            ))}
          </div>
        </div> */}
      </div>
    </section>
  );
}