import { useLayoutEffect, useState } from "react";

interface FooterAwareStickyState {
  visible: boolean;
}

const useFooterAwareSticky = (): FooterAwareStickyState => {
  const [visible, setVisible] = useState(true);

  useLayoutEffect(() => {
    let rafId = 0;

    const updateVisibility = () => {
      const footer = document.querySelector<HTMLElement>("footer");

      if (!footer) {
        setVisible(true);
        return;
      }

      const footerRect = footer.getBoundingClientRect();
      const footerIntersectsViewport =
        footerRect.bottom > 0 && footerRect.top < window.innerHeight;

      setVisible((current) =>
        current === !footerIntersectsViewport
          ? current
          : !footerIntersectsViewport,
      );
    };

    const scheduleUpdate = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateVisibility);
    };

    updateVisibility();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("orientationchange", scheduleUpdate);

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(document.documentElement);
    resizeObserver.observe(document.body);

    const footer = document.querySelector<HTMLElement>("footer");
    if (footer) resizeObserver.observe(footer);

    void document.fonts?.ready.then(scheduleUpdate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("orientationchange", scheduleUpdate);
      resizeObserver.disconnect();
    };
  }, []);

  return { visible };
};

export default useFooterAwareSticky;
