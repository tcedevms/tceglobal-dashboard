import { useEffect, useRef } from "react";

const INACTIVITY_TIME = 30 * 60 * 1000; // 30 minutes en ms

export function useAutoLogout(logoutCallback: () => void) {
  const timer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const resetTimer = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        logoutCallback();
      }, INACTIVITY_TIME);
    };

    const events = ["mousemove", "mousedown", "keypress", "touchstart", "scroll"];
    events.forEach(event =>
      window.addEventListener(event, resetTimer)
    );

    resetTimer();

    return () => {
      if (timer.current) clearTimeout(timer.current);
      events.forEach(event =>
        window.removeEventListener(event, resetTimer)
      );
    };
  }, [logoutCallback]);
}
