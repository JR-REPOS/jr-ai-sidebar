import React, { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

interface ScrollToTopProps {
  containerRef?: React.RefObject<HTMLElement | null>;
}

export const ScrollToTopButton: React.FC<ScrollToTopProps> = ({ containerRef }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const target = containerRef?.current;

    const handleScroll = () => {
      if (target) {
        setIsVisible(target.scrollTop > 180);
      } else {
        setIsVisible(window.scrollY > 180);
      }
    };

    if (target) {
      target.addEventListener("scroll", handleScroll);
      return () => target.removeEventListener("scroll", handleScroll);
    } else {
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, [containerRef]);

  const scrollToTop = () => {
    if (containerRef?.current) {
      containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      title="Scroll back to top"
      className="fixed bottom-24 right-6 z-50 p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl border-2 border-zinc-950 shadow-tactile transition-all hover:scale-105 active:scale-95 animate-message-appear cursor-pointer flex items-center justify-center"
    >
      <ArrowUp className="w-4 h-4 stroke-[2.5]" />
    </button>
  );
};
