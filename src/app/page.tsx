import Image from "next/image";
import Footer from "./components/footer";
import Navbar from "./components/navbar";
import TeamSection from './components/TeamSection';
export default function HomePage() {
  return (
    <div>
      <Navbar/>
         <TeamSection />
      <Footer/>   
    </div>
  )
}

