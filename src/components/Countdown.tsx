import { useEffect, useState } from "react";
import { formatCountdown } from "../data/schedule";

export default function Countdown({ minutes }: { minutes: number | null }) {
  const [seconds, setSeconds] = useState((minutes ?? 0) * 60);
  useEffect(() => {
    setSeconds((minutes ?? 0) * 60);
    if (minutes === null) return;
    const id = window.setInterval(() => setSeconds(s => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [minutes]);
  if (minutes === null) return null;
  return <div className="countdown"><span>PRÓXIMA MISSÃO EM</span><strong>{formatCountdown(seconds)}</strong></div>;
}
