// components/ChartModal.tsx
import React from "react";
import { X } from "lucide-react";

type ChartModalProps = {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
};

export const ChartModal = ({ isOpen, onClose, children }: ChartModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div
        className="
          relative 
          w-full 
          max-w-4xl 
          h-[620px]
          shadow-xl 
          overflow-hidden
          flex 
          flex-col
        "
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full p-4 hover:bg-gray-100"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Chart container */}
        <div className="flex-1 p-4 overflow-hidden">
          <div className="h-full w-full">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
