"use client";
import React from 'react';
import Image from 'next/image';

export default function ReviewSection() {
    // Mock data for reviews (placeholder images)
    const reviews = Array(8).fill(null).map((_, i) => ({
        id: i,
        // Using a solid color placeholder for now as requested by user logic (implied) or generic assets
        // In a real scenario, these would be paths to the uploaded images
        src: `https://placehold.co/300x200/EEE/31343C?text=Review+Chat+${i + 1}`
    }));

    return (
        <section className="relative w-full pb-20 overflow-hidden">

            {/* Yellow Curved Background Top */}
            <div className="absolute top-0 left-0 w-full h-[80%] bg-[#FCEEB5] -z-10 transform -skew-y-2 origin-top-left md:-skew-y-1"></div>
            <div className="absolute top-0 left-0 w-full h-full bg-transparent -z-20"></div> {/* Spacer */}


            <div className="container mx-auto px-4 pt-16 relative">
                <div className="text-center mb-10">
                    <h2 className="text-2xl md:text-3xl font-extrabold text-black uppercase tracking-wider">
                        Review จากน้องๆที่น่ารักของพี่ติวเตอร์
                    </h2>
                </div>

                {/* Grid Layout */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                    {reviews.map((review) => (
                        <div key={review.id} className="relative group rounded-xl overflow-hidden shadow-md border-2 border-white bg-white aspect-[4/3] hover:shadow-xl transition-shadow duration-300">
                            <Image
                                src={review.src}
                                alt={`Review ${review.id}`}
                                fill
                                className="object-cover transform group-hover:scale-105 transition-transform duration-500"
                            />
                            {/* Placeholder content mimics chat bubbles */}
                            <div className="absolute inset-0 flex flex-col justify-center items-center opacity-50 p-2">
                                <div className="w-3/4 h-2 bg-gray-200 rounded mb-1 self-start"></div>
                                <div className="w-1/2 h-2 bg-green-200 rounded mb-1 self-end"></div>
                                <div className="w-2/3 h-2 bg-gray-200 rounded self-start"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom Curve Divider if needed */}
            {/* <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-none rotate-180">
            <svg className="relative block w-full h-12 md:h-24" data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" className="fill-[#FCEEB5]"></path>
            </svg>
        </div> */}

        </section>
    );
}
