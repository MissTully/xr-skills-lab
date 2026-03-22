import { useState, useCallback } from "react";
import PreCallBrief from "./components/PreCallBrief";
import CallSimulation from "./components/CallSimulation";
import CoachingDashboard from "./components/CoachingDashboard";

/**
 * App states flow:  brief → call → coaching → (back to brief)
 */
const SCREENS = {
  BRIEF: "brief",
  CALL: "call",
  COACHING: "coaching",
};

export default function App() {
  const [screen, setScreen] = useState(SCREENS.BRIEF);
  const [transcript, setTranscript] = useState([]);
  const [scores, setScores] = useState(null);

  const handleStartCall = useCallback(() => {
    setTranscript([]);
    setScores(null);
    setScreen(SCREENS.CALL);
  }, []);

  const handleEndCall = useCallback((callTranscript, callScores) => {
    setTranscript(callTranscript);
    setScores(callScores);
    setScreen(SCREENS.COACHING);
  }, []);

  const handleRetry = useCallback(() => {
    setTranscript([]);
    setScores(null);
    setScreen(SCREENS.BRIEF);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-medical-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-cookie-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900 leading-tight">
                COOKIE
              </h1>
              <p className="text-xs text-gray-500 leading-tight">
                Virtual Call Simulation
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                screen === SCREENS.CALL ? "bg-green-500 animate-pulse" : "bg-gray-300"
              }`}
            />
            {screen === SCREENS.BRIEF && "Ready"}
            {screen === SCREENS.CALL && "In Call"}
            {screen === SCREENS.COACHING && "Review"}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        {screen === SCREENS.BRIEF && (
          <PreCallBrief onStartCall={handleStartCall} />
        )}
        {screen === SCREENS.CALL && (
          <CallSimulation onEndCall={handleEndCall} />
        )}
        {screen === SCREENS.COACHING && (
          <CoachingDashboard
            transcript={transcript}
            scores={scores}
            onRetry={handleRetry}
          />
        )}
      </main>
    </div>
  );
}
