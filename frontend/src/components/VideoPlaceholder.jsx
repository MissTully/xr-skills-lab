import { VideoOff, Play } from "lucide-react";

/**
 * Placeholder tile shown wherever real video will eventually render
 * (patient feed, self-view camera, briefing videos, call recordings).
 * Swap the inner content for a <video> element or WebRTC stream later.
 *
 * variant:
 *  - "live"     dark tile styled like a video-call feed (default)
 *  - "playback" media-player look with a play button overlay
 *
 * compact: strips the badge and icon for small tiles (e.g. self-view).
 */
export default function VideoPlaceholder({
  label,
  sublabel,
  variant = "live",
  isSpeaking = false,
  compact = false,
  className = "",
  children,
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-gray-900 flex items-center justify-center ${
        isSpeaking ? "ring-4 ring-green-400" : ""
      } ${className}`}
    >
      {/* Subtle diagonal stripes so the tile reads as a placeholder, not a broken feed */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 1px, transparent 12px)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-2 text-center px-4">
        {children ? (
          children
        ) : compact ? null : variant === "playback" ? (
          <span className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center">
            <Play className="w-7 h-7 text-white/80 ml-0.5" />
          </span>
        ) : (
          <VideoOff className="w-8 h-8 text-gray-500" />
        )}
        {label && (
          <p className="text-sm font-medium text-gray-300">{label}</p>
        )}
        {sublabel && <p className="text-xs text-gray-500">{sublabel}</p>}
      </div>

      {!compact && (
        <span className="absolute top-2 right-2 z-10 text-[10px] uppercase tracking-wider font-semibold text-gray-400 bg-black/40 rounded px-1.5 py-0.5">
          Video placeholder
        </span>
      )}
    </div>
  );
}
