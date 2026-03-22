import { useEffect, useState } from "react";

/**
 * Animated audio visualizer that shows during active calls.
 * Uses CSS animations for a pulsing waveform effect.
 */
export default function AudioVisualizer({ isActive, isSpeaking }) {
  const [bars, setBars] = useState(Array(5).fill(8));

  useEffect(() => {
    if (!isActive) {
      setBars(Array(5).fill(8));
      return;
    }

    const interval = setInterval(() => {
      if (isSpeaking) {
        setBars(Array(5).fill(0).map(() => Math.random() * 28 + 8));
      } else {
        setBars(Array(5).fill(0).map(() => Math.random() * 6 + 4));
      }
    }, 120);

    return () => clearInterval(interval);
  }, [isActive, isSpeaking]);

  return (
    <div className="flex items-center justify-center gap-1 h-10">
      {bars.map((height, i) => (
        <div
          key={i}
          className={`w-1.5 rounded-full transition-all duration-100 ${
            isSpeaking
              ? "bg-green-500"
              : isActive
              ? "bg-medical-400"
              : "bg-gray-300"
          }`}
          style={{ height: `${height}px` }}
        />
      ))}
    </div>
  );
}
