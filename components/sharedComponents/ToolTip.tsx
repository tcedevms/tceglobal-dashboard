// components/Tooltip.tsx

import React from "react";

interface TooltipProps {
  text: string;
  children: React.ReactNode;
}

const Tooltip: React.FC<TooltipProps> = ({ text, children }) => {
  return (
    <div className="relative group inline-block w-full">
      {/* Trigger */}
      <div className="truncate">{children}</div>

      {/* Tooltip */}
      <div
        className="pointer-events-none absolute left-0 top-full mt-2 z-50 
                      opacity-0 group-hover:opacity-100 transition-opacity duration-200
                      w-max max-w-[400px] whitespace-normal break-words
                      bg-gray-900 text-white text-xs px-3 py-2 rounded shadow-lg"
      >
        {text}
      </div>
    </div>
  );
};

export default Tooltip;
