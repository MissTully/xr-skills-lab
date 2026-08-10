import { useState, useEffect } from "react";
import {
  Phone,
  AlertTriangle,
  Clock,
  User,
  Stethoscope,
  FileText,
  ChevronRight,
} from "lucide-react";
import { scenarioBrief } from "../data/margaretEllis";
import VideoPlaceholder from "./VideoPlaceholder";

export default function PreCallBrief({ onStartCall }) {
  const [holdTime, setHoldTime] = useState(12 * 60); // 12 minutes in seconds

  // Hold timer ticks up in real time to build urgency
  useEffect(() => {
    const interval = setInterval(() => {
      setHoldTime((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const { patient, visit, alerts, notes } = scenarioBrief;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-900">Incoming Call</h2>
        <p className="text-gray-600">
          Review the patient brief, then pick up the call.
        </p>
      </div>

      {/* Scenario Briefing Video */}
      <VideoPlaceholder
        variant="playback"
        label="Scenario Briefing Video"
        sublabel="A short intro to this scenario will play here"
        className="w-full aspect-video"
      />

      {/* Hold Timer — urgent */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-4">
        <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
          <Clock className="w-6 h-6 text-amber-600" />
        </div>
        <div className="flex-1">
          <p className="font-medium text-amber-800">Patient on hold</p>
          <p className="text-sm text-amber-600">
            Mrs. Ellis has been waiting for{" "}
            <span className="font-mono font-bold text-amber-800">
              {formatTime(holdTime)}
            </span>
          </p>
        </div>
        <div className="text-2xl font-mono font-bold text-amber-700">
          {formatTime(holdTime)}
        </div>
      </div>

      {/* Patient Info Card */}
      <div className="card space-y-5">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 bg-medical-100 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="w-7 h-7 text-medical-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900">
              {patient.name}
            </h3>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
              <span>DOB: {patient.dob}</span>
              <span>Age: {patient.age}</span>
              <span>MRN: {patient.mrn}</span>
            </div>
          </div>
        </div>

        {/* Visit Details */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Stethoscope className="w-4 h-4" />
            Visit Details
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-500">Type:</span>{" "}
              <span className="font-medium">{visit.type}</span>
            </div>
            <div>
              <span className="text-gray-500">Provider:</span>{" "}
              <span className="font-medium">{visit.provider}</span>
            </div>
            <div>
              <span className="text-gray-500">Time:</span>{" "}
              <span className="font-medium">{visit.scheduledTime}</span>
            </div>
            <div>
              <span className="text-gray-500">Department:</span>{" "}
              <span className="font-medium">{visit.department}</span>
            </div>
          </div>
          <div className="text-sm pt-1">
            <span className="text-gray-500">Reason:</span>{" "}
            <span className="font-medium">{visit.reason}</span>
          </div>
        </div>

        {/* Alerts */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Alerts & Notes
          </div>
          <ul className="space-y-1.5">
            {alerts.map((alert, i) => (
              <li
                key={i}
                className="flex items-start gap-2 text-sm text-gray-700 bg-amber-50 rounded-lg px-3 py-2"
              >
                <span className="text-amber-500 mt-0.5">•</span>
                {alert}
              </li>
            ))}
          </ul>
        </div>

        {/* Chart Notes */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <FileText className="w-4 h-4" />
            Chart Notes
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">{notes}</p>
        </div>
      </div>

      {/* Start Call Button */}
      <button
        onClick={onStartCall}
        className="w-full btn-primary flex items-center justify-center gap-3 py-4 text-lg
                   bg-green-600 hover:bg-green-700 active:bg-green-800
                   focus:ring-green-500 shadow-lg shadow-green-200"
      >
        <Phone className="w-5 h-5" />
        Pick Up Call
        <ChevronRight className="w-5 h-5" />
      </button>

      <p className="text-center text-xs text-gray-400">
        Your microphone will be requested when the call starts.
      </p>
    </div>
  );
}
