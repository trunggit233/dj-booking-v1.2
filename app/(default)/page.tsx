import HeroSection from "@/components/pages/home/hero-section";
import SocialProofBar from "@/components/pages/home/SocialProofBar";
import VideoHighlight from "@/components/pages/home/VideoHighlight";
import Schedule from "@/components/pages/home/Schedule";
import PriceSection from "@/components/pages/home/price";
import ContactSection from "@/components/pages/home/Contact";

export default function Home() {
  return (
    <>
      <HeroSection />
      <SocialProofBar />
      <VideoHighlight />
      <Schedule />
      <PriceSection />
      <ContactSection />
    </>
  );}
