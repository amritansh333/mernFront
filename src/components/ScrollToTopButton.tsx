import { useEffect, useLayoutEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

const ScrollToTopButton: React.FC = () => {
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [visible, setVisible] = useState<boolean>(false);
  const [productActionsBottomOffset, setProductActionsBottomOffset] = useState<
    number | null
  >(null);

  useEffect(() => {
    const handleScroll = (): void => {
      const scrollTop = window.scrollY;

      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

      setScrollProgress(progress);
      setVisible(scrollTop > 300);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useLayoutEffect(() => {
    let rafId = 0;
    let observedActions: HTMLElement | null = null;
    const resizeObserver = new ResizeObserver(scheduleUpdate);

    const updatePosition = () => {
      const actions = document.querySelector<HTMLElement>(
        '[aria-label="Product actions"]',
      );

      if (actions !== observedActions) {
        resizeObserver.disconnect();
        observedActions = actions;
        if (actions) resizeObserver.observe(actions);
      }

      if (!actions) {
        setProductActionsBottomOffset(null);
        return;
      }

      const actionsRect = actions.getBoundingClientRect();
      const gap = 14;
      const bottomOffset = Math.max(
        24,
        window.innerHeight - actionsRect.top + gap,
      );
      setProductActionsBottomOffset(bottomOffset);
    };

    function scheduleUpdate() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updatePosition);
    }

    updatePosition();

    const mutationObserver = new MutationObserver(scheduleUpdate);
    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("orientationchange", scheduleUpdate);

    return () => {
      cancelAnimationFrame(rafId);
      mutationObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("orientationchange", scheduleUpdate);
    };
  }, []);

  const scrollToTop = (): void => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (scrollProgress / 100) * circumference;
  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      className={`
        fixed bottom-6 right-6 z-[50]
        w-14 h-14 rounded-full
        flex items-center justify-center
        bg-primary text-white
        shadow-lg border border-white/20
        transition-all duration-300
        hover:scale-110 hover:shadow-xl
        ${visible ? "opacity-100" : "opacity-0 pointer-events-none"}
      `}
      style={
        productActionsBottomOffset === null
          ? undefined
          : { bottom: `${productActionsBottomOffset}px`, right: "1.5rem" }
      }
    >
      {/* SVG Progress Ring */}
      <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 56 56">
        <circle
          cx="28"
          cy="28"
          r={radius}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="3"
          fill="transparent"
        />

        <circle
          cx="28"
          cy="28"
          r={radius}
          stroke="white"
          strokeWidth="3"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: "stroke-dashoffset 0.2s linear",
          }}
        />
      </svg>

      <ArrowUp size={20} className="relative z-10" />
    </button>
  );
};

export default ScrollToTopButton;
