import Image from "next/image";
import Footer from "./components/footer";
import Navbar from "./components/navbar";
import HeroSection from './components/HeroSection';
import ReviewSection from './components/ReviewSection';
import BigSisValuesSection from './components/BigSisValuesSection';
import StepsSection from './components/StepsSection';

export default function HomePage() {
  return (
    <main className="bg-white min-h-screen">
      <Navbar />
      <HeroSection />
      <ReviewSection />
      <BigSisValuesSection />
      <StepsSection />
      <Footer />
    </main>
  )
}
