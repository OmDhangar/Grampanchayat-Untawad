import { useEffect, useState } from "react";

type Options = {
  speed?: number; // ms per character
  delay?: number; // start delay in ms
  loop?: boolean; // restart after finishing
};

const useTypewriter = (text: string, options: Options = {}) => {
  const { speed = 60, delay = 0, loop = false } = options;
  const [display, setDisplay] = useState("");

  useEffect(() => {
    if (!text) {
      setDisplay("");
      return;
    }

    let mounted = true;
    let idx = 0;
    let typingTimer: ReturnType<typeof setTimeout> | null = null;
    let startTimer: ReturnType<typeof setTimeout> | null = null;

    const type = () => {
      if (!mounted) return;
      setDisplay(text.slice(0, idx + 1));
      idx += 1;
      if (idx < text.length) {
        typingTimer = setTimeout(type, speed);
      } else if (loop) {
        typingTimer = setTimeout(() => {
          if (!mounted) return;
          setDisplay("");
          idx = 0;
          typingTimer = setTimeout(type, speed);
        }, 1400);
      }
    };

    startTimer = setTimeout(type, delay);

    return () => {
      mounted = false;
      if (typingTimer) clearTimeout(typingTimer);
      if (startTimer) clearTimeout(startTimer);
    };
  }, [text, speed, delay, loop]);

  return display;
};

export default useTypewriter;
