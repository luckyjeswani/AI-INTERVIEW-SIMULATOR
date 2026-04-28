import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Loader2 } from "lucide-react";

/**
 * Self-contained webcam preview using the browser's MediaDevices API.
 * Renders a live <video> tile with a simple on/off toggle. No extra deps.
 *
 * Props:
 *   - autoStart (bool): start the camera immediately on mount (default true)
 *   - className (string): wrapper classes for layout/sizing
 */
export default function Webcam({ autoStart = true, className = "" }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [on, setOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const stop = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    setOn(false);
  };

  const start = async () => {
    setError("");
    setLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setOn(true);
    } catch (e) {
      setError(
        e?.name === "NotAllowedError"
          ? "Camera permission denied. Allow access in your browser."
          : "Could not access the camera.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (autoStart) start();
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`nb-card overflow-hidden bg-[#1E1E24] text-white ${className}`}
      data-testid="webcam-tile"
    >
      <div className="px-3 py-2 border-b-2 border-[#1E1E24] bg-[#FEE440] text-[#1E1E24] flex items-center justify-between">
        <div className="font-display font-bold text-sm flex items-center gap-2">
          <Camera className="w-4 h-4" strokeWidth={3} /> Webcam
        </div>
        <button
          onClick={on ? stop : start}
          disabled={loading}
          data-testid="webcam-toggle-btn"
          className="text-xs font-bold uppercase tracking-[0.15em] inline-flex items-center gap-1 underline disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : on ? (
            <CameraOff className="w-3 h-3" />
          ) : (
            <Camera className="w-3 h-3" />
          )}
          {on ? "Stop" : "Start"}
        </button>
      </div>

      <div className="relative aspect-video bg-black flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`w-full h-full object-cover ${on ? "block" : "hidden"}`}
        />
        {!on && !loading && (
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-white/70 px-4 text-center">
            {error || "Camera off"}
          </div>
        )}
        {loading && <Loader2 className="w-6 h-6 animate-spin text-white/80" />}
        {on && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] bg-[#F72585] text-white border-2 border-white rounded-full px-2 py-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Live
          </span>
        )}
      </div>
    </div>
  );
}
