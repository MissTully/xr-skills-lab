import { useState, useCallback, useRef, useEffect } from "react";
import {
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  Loader2,
  AlertCircle,
} from "lucide-react";
import AudioVisualizer from "./AudioVisualizer";
import TranscriptPanel from "./TranscriptPanel";
import VideoPlaceholder from "./VideoPlaceholder";
import { scenarioBrief, agentSystemPrompt, agentFirstMessage } from "../data/margaretEllis";

/**
 * Core call simulation screen.
 * Connects to ElevenLabs Conversational AI via the @elevenlabs/react SDK.
 *
 * If the SDK isn't available (no API keys), falls back to a text-based mock mode.
 */
export default function CallSimulation({ onEndCall }) {
  const [status, setStatus] = useState("connecting"); // connecting | connected | error | ending
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState([]);
  const [callDuration, setCallDuration] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const [useTextMode, setUseTextMode] = useState(false);
  const [textInput, setTextInput] = useState("");

  const conversationRef = useRef(null);
  const timerRef = useRef(null);

  // Call duration timer
  useEffect(() => {
    if (status === "connected") {
      timerRef.current = setInterval(() => {
        setCallDuration((d) => d + 1);
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [status]);

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  // Initialize ElevenLabs connection
  useEffect(() => {
    let cancelled = false;

    async function initConversation() {
      try {
        // Dynamically import the SDK (graceful fail if not installed)
        const { Conversation } = await import("@elevenlabs/client");

        // Get signed URL from our backend
        const res = await fetch("/api/signed-url", { method: "POST" });
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.detail || "Failed to get signed URL");
        }
        const { signed_url } = await res.json();

        if (cancelled) return;

        // Start the conversation
        const conversation = await Conversation.startSession({
          signedUrl: signed_url,
          overrides: {
            agent: {
              prompt: {
                prompt: agentSystemPrompt,
              },
              firstMessage: agentFirstMessage,
            },
          },
          onConnect: () => {
            if (!cancelled) setStatus("connected");
          },
          onDisconnect: () => {
            if (!cancelled && status !== "ending") {
              setStatus("error");
              setErrorMsg("Connection lost");
            }
          },
          onMessage: (message) => {
            if (cancelled) return;
            // Handle different message types
            if (message.source === "ai" && message.message) {
              setTranscript((prev) => [
                ...prev,
                { role: "patient", text: message.message },
              ]);
              setIsSpeaking(true);
              setTimeout(() => setIsSpeaking(false), 2000);
            } else if (message.source === "user" && message.message) {
              setTranscript((prev) => [
                ...prev,
                { role: "ma", text: message.message },
              ]);
            }
          },
          onError: (error) => {
            if (!cancelled) {
              setStatus("error");
              setErrorMsg(error.message || "Connection error");
            }
          },
        });

        if (!cancelled) {
          conversationRef.current = conversation;
        }
      } catch (err) {
        if (cancelled) return;
        console.warn("ElevenLabs connection failed, entering text mode:", err.message);
        setUseTextMode(true);
        setStatus("connected");
        // Add Margaret's opening line in text mode
        setTranscript([
          { role: "patient", text: agentFirstMessage },
        ]);
      }
    }

    initConversation();

    return () => {
      cancelled = true;
      if (conversationRef.current) {
        conversationRef.current.endSession();
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // End the call and go to scoring
  const handleEndCall = useCallback(async () => {
    setStatus("ending");
    clearInterval(timerRef.current);

    if (conversationRef.current) {
      await conversationRef.current.endSession();
    }

    // Score the transcript
    let scores = null;
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenario_id: "margaret-ellis-telehealth",
          transcript: transcript,
        }),
      });
      if (res.ok) {
        scores = await res.json();
      }
    } catch (e) {
      console.warn("Scoring failed:", e);
    }

    onEndCall(transcript, scores);
  }, [transcript, onEndCall]);

  // Text mode: send a message via the backend (or just add to transcript)
  const handleSendText = useCallback(
    async (e) => {
      e.preventDefault();
      if (!textInput.trim()) return;

      const userMsg = textInput.trim();
      setTextInput("");
      setTranscript((prev) => [...prev, { role: "ma", text: userMsg }]);

      // If we have a real connection, send as user message
      if (conversationRef.current) {
        try {
          await conversationRef.current.sendUserMessage(userMsg);
        } catch (err) {
          console.warn("Failed to send message:", err);
        }
      } else {
        // Pure text fallback: simulate a response
        setIsSpeaking(true);
        setTimeout(() => {
          setTranscript((prev) => [
            ...prev,
            {
              role: "patient",
              text: getSimulatedResponse(userMsg, prev.length),
            },
          ]);
          setIsSpeaking(false);
        }, 1500 + Math.random() * 1500);
      }
    },
    [textInput]
  );

  // Toggle mute
  const toggleMute = useCallback(() => {
    setIsMuted((m) => !m);
    if (conversationRef.current) {
      // The SDK handles muting via the audio stream
    }
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {/* Call Status Bar */}
      <div
        className={`rounded-xl p-4 flex items-center justify-between ${
          status === "connected"
            ? "bg-green-50 border border-green-200"
            : status === "connecting"
            ? "bg-blue-50 border border-blue-200"
            : status === "ending"
            ? "bg-gray-50 border border-gray-200"
            : "bg-red-50 border border-red-200"
        }`}
      >
        <div className="flex items-center gap-3">
          {status === "connecting" && (
            <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
          )}
          {status === "connected" && (
            <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
          )}
          {status === "error" && (
            <AlertCircle className="w-5 h-5 text-red-500" />
          )}
          <div>
            <p className="font-medium text-gray-900">
              {status === "connecting" && "Connecting to patient..."}
              {status === "connected" &&
                `Active Call — ${scenarioBrief.patient.name}`}
              {status === "ending" && "Ending call..."}
              {status === "error" && "Connection Error"}
            </p>
            {status === "error" && (
              <p className="text-sm text-red-600">{errorMsg}</p>
            )}
            {useTextMode && status === "connected" && (
              <p className="text-xs text-amber-600">
                Text mode — type your responses below
              </p>
            )}
          </div>
        </div>

        {status === "connected" && (
          <div className="flex items-center gap-4">
            <span className="text-sm font-mono text-gray-600">
              {formatDuration(callDuration)}
            </span>
          </div>
        )}
      </div>

      {/* Main Call Area */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4" style={{ minHeight: "480px" }}>
        {/* Call Controls (left) */}
        <div className="lg:col-span-2 card flex flex-col items-center justify-between py-8">
          {/* Patient Video Feed & Visualizer */}
          <div className="text-center space-y-4 w-full px-4">
            <VideoPlaceholder
              sublabel={
                status === "connected" ? "Patient video feed" : "Waiting to connect..."
              }
              isSpeaking={status === "connected" && isSpeaking}
              className="w-full aspect-video"
            >
              <div className="relative mx-auto w-24 h-24">
                <div className="w-24 h-24 bg-medical-100 rounded-full flex items-center justify-center">
                  <span className="text-4xl">👩‍🦳</span>
                </div>
                {status === "connected" && isSpeaking && (
                  <div className="absolute inset-0 rounded-full border-4 border-green-400 animate-ripple" />
                )}
              </div>
            </VideoPlaceholder>

            {/* MA self-view */}
            <VideoPlaceholder
              label="You"
              compact
              className="w-32 aspect-video mx-auto"
            />

            <div>
              <p className="font-semibold text-gray-900">
                {scenarioBrief.patient.name}
              </p>
              <p className="text-sm text-gray-500">
                {scenarioBrief.visit.reason}
              </p>
            </div>
            <AudioVisualizer
              isActive={status === "connected"}
              isSpeaking={isSpeaking}
            />
          </div>

          {/* Call Buttons */}
          <div className="flex items-center gap-4 mt-6">
            {!useTextMode && (
              <button
                onClick={toggleMute}
                disabled={status !== "connected"}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                  isMuted
                    ? "bg-red-100 text-red-600 hover:bg-red-200"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                } disabled:opacity-50`}
                title={isMuted ? "Unmute" : "Mute"}
              >
                {isMuted ? (
                  <MicOff className="w-6 h-6" />
                ) : (
                  <Mic className="w-6 h-6" />
                )}
              </button>
            )}
            <button
              onClick={handleEndCall}
              disabled={status === "connecting" || status === "ending"}
              className="w-16 h-16 bg-red-600 hover:bg-red-700 active:bg-red-800
                         text-white rounded-full flex items-center justify-center
                         transition-colors shadow-lg shadow-red-200
                         disabled:opacity-50"
              title="End Call"
            >
              <PhoneOff className="w-7 h-7" />
            </button>
            {!useTextMode && (
              <button
                onClick={() => setUseTextMode(true)}
                className="w-14 h-14 rounded-full bg-gray-100 text-gray-600
                           hover:bg-gray-200 flex items-center justify-center"
                title="Switch to text mode"
              >
                <Volume2 className="w-6 h-6" />
              </button>
            )}
          </div>
        </div>

        {/* Transcript (right) */}
        <div className="lg:col-span-3 card flex flex-col">
          <h3 className="text-sm font-medium text-gray-500 mb-3">
            Live Transcript
          </h3>
          <div className="flex-1 min-h-0">
            <TranscriptPanel messages={transcript} />
          </div>

          {/* Text input (always show in text mode, also available in voice mode) */}
          {status === "connected" && (
            <form
              onSubmit={handleSendText}
              className="mt-3 pt-3 border-t border-gray-100 flex gap-2"
            >
              <input
                type="text"
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder={
                  useTextMode
                    ? "Type your response to Mrs. Ellis..."
                    : "Or type a message..."
                }
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm
                           focus:outline-none focus:ring-2 focus:ring-medical-500 focus:border-transparent"
              />
              <button
                type="submit"
                disabled={!textInput.trim()}
                className="px-4 py-2.5 bg-medical-600 text-white rounded-lg text-sm font-medium
                           hover:bg-medical-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Send
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Simulated responses for text-only fallback mode (no API keys needed).
 * These follow Margaret's emotional arc from the scenario.
 */
function getSimulatedResponse(userMessage, turnCount) {
  const lower = userMessage.toLowerCase();

  // Early turns: frustrated about the wait
  if (turnCount <= 3) {
    if (lower.includes("sorry") || lower.includes("apologize") || lower.includes("wait")) {
      return "Oh, thank you, dear. I know you must be busy. It's just... I was starting to worry I'd done something wrong with the phone, you know? I'm not very good with all this technology.";
    }
    return "Well, I've been sitting here with the phone for quite a while now. My cat Biscuit has been keeping me company, at least. I have my appointment with Dr. Patel this afternoon — a telehealth visit?";
  }

  // Mid turns: tech anxiety, medication
  if (lower.includes("telehealth") || lower.includes("video") || lower.includes("tablet") || lower.includes("tech")) {
    return "Oh my, yes — my daughter Sarah set up the tablet for me, but I'm not entirely sure I remember which button to press. She showed me once but... could you walk me through it? I just don't want to mess anything up and miss my appointment with Dr. Patel.";
  }

  if (lower.includes("medic") || lower.includes("lisinopril") || lower.includes("pill") || lower.includes("prescription")) {
    if (lower.includes("miss") || lower.includes("forget") || lower.includes("every")) {
      return "Well... I'll be honest with you, dear. Most mornings I'm good — I take it right with my breakfast tea. But in the evenings... since Richard passed, some nights I just fall asleep in my chair reading. I know I shouldn't miss doses, but the evenings are harder.";
    }
    return "Oh yes, I take my Lisinopril every morning with breakfast. Dr. Patel has been very good about explaining everything to me. Though I have to admit... well, I'm not always as consistent as I should be.";
  }

  if (lower.includes("blood pressure") || lower.includes("bp") || lower.includes("reading")) {
    return "I've been using that little machine Sarah got me — the one that goes around my arm? The numbers have been a bit up and down, but I wrote them all down in my notebook like Dr. Patel asked. I'll have that ready for the appointment.";
  }

  if (lower.includes("appointment") || lower.includes("confirm") || lower.includes("2:30") || lower.includes("schedule")) {
    return "Yes, 2:30 this afternoon with Dr. Patel. That works perfectly — it gives me time to have lunch and get settled. Will she be able to see my blood pressure readings through the tablet, or should I just read them out to her?";
  }

  if (lower.includes("anything else") || lower.includes("help") || lower.includes("question")) {
    return "I think that covers everything, dear. You've been so patient with me — I know I can be a bit of a worrier about these things. It's just that since Richard passed, I've had to figure out a lot of things on my own, and the medical stuff can feel quite overwhelming sometimes.";
  }

  if (lower.includes("thank") || lower.includes("bye") || lower.includes("good") || lower.includes("take care")) {
    return "Thank you so much, dear. You've been absolutely lovely — much better than that hold music, I can tell you that! I'll make sure to have my tablet charged and my notebook ready for Dr. Patel. You have a wonderful afternoon.";
  }

  // Default — general conversational
  return "That's very kind of you to explain. I appreciate your patience with me — I know I can be a bit slow with some of these things. My late husband Richard always used to handle the medical paperwork, so I'm still getting used to managing it all myself.";
}
