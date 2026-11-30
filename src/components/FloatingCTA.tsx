import { useState, useEffect } from "react";
import PillButton from "@/components/PillButton";
import { trackCTAClick, trackZakazatZvonok } from "@/utils/analytics";
import { openCallbackModal } from "@/components/CallbackModal";

const FloatingCTA = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isStartSectionVisible, setIsStartSectionVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsVisible(window.scrollY > 300);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const startSection = document.getElementById("home-start");
    if (!startSection) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsStartSectionVisible(entry.isIntersecting);
    });
    observer.observe(startSection);
    return () => observer.disconnect();
  }, []);

  const handleClick = () => {
    trackCTAClick({ location: 'floating_cta' });
    trackZakazatZvonok();
    openCallbackModal();
  };

  return (
    <div
      className={`bt-global-ui fixed bottom-6 right-6 z-40 transition-all duration-300 ${isStartSectionVisible ? "hidden md:block" : ""} ${
        isVisible ? "opacity-100 translate-y-0" : "invisible opacity-0 translate-y-16 pointer-events-none"
      }`}
    >
      <PillButton variant="dark" size="md"
        className="justify-between"
        onClick={handleClick}
      >
        Заказать звонок
      </PillButton>
    </div>
  );
};

export default FloatingCTA;
