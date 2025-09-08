import React, { useState } from "react"
export default function ToggleSwitch({ onToggle, initial = false }) {
  const [enabled, setEnabled] = useState(initial);

  const handleClick = () => {
    const newState = !enabled;
    setEnabled(newState);
    if (onToggle) onToggle(newState); // 🔑 notify parent
  };

  return (
    <div className="top-4 right-4 z-50">
      <div
        onClick={handleClick}
        className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
          enabled ? "bg-green-500" : "bg-gray-400"
        }`}
      >
        <div
          className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
            enabled ? "translate-x-6" : "translate-x-0"
          }`}
        />
      </div>
    </div>
  );
}