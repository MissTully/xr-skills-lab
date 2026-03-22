import { useEffect, useRef } from "react";

/**
 * Live transcript display with auto-scroll.
 * Shows speaker-labeled messages in a scrollable panel.
 */
export default function TranscriptPanel({ messages }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400 text-sm">
        Transcript will appear here as you talk...
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto space-y-3 pr-2">
      {messages.map((msg, i) => {
        const isMA = msg.role === "ma";
        return (
          <div
            key={i}
            className={`flex ${isMA ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                isMA
                  ? "bg-medical-600 text-white rounded-br-md"
                  : "bg-gray-100 text-gray-800 rounded-bl-md"
              }`}
            >
              <div
                className={`text-xs font-medium mb-1 ${
                  isMA ? "text-medical-200" : "text-gray-500"
                }`}
              >
                {isMA ? "You (MA)" : "Mrs. Ellis"}
              </div>
              {msg.text}
            </div>
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}
