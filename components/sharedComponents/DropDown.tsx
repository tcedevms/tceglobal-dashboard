"use client";

import React from "react";

export type DropdownOption<T extends string | number> = {
  label: string | number;
  value: T;
    disabled?: boolean; 

};

type DropdownProps<T extends string | number> = {
  value: T;
  options: readonly DropdownOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  variant?: "dark" | "light";
};

const Dropdown = <T extends string | number>({
  value,
  options,
  onChange,
  placeholder,
  className = "",
  disabled = false,
  variant = "dark",
  
}: DropdownProps<T>) => {
  const baseClass =
    variant === "light"
      ? "text-gray-800 bg-white/80 border border-gray-200 focus:ring-primary/30 hover:bg-white"
      : "text-white bg-white/10 border border-white/30 focus:ring-white/40 hover:bg-white/20";

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      disabled={disabled}
      aria-disabled={disabled}
      className={`
        appearance-none
        rounded-md
        px-4 py-2
        text-sm
        backdrop-blur-md
        shadow-sm
        focus:outline-none
        focus:ring-2
        transition
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
        ${baseClass}
        ${className}
      `}
    >
      {placeholder && (
        <option value="" disabled className="text-gray-500 bg-white">
          {placeholder}
        </option>
      )}

   {options.map((option) => (
  <option
    key={option.value}
    value={option.value}
    disabled={option.disabled}
    className={`bg-white ${option.disabled ? "text-gray-400" : "text-gray-900"}`}
  >
    {option.label}
  </option>
))}
    </select>
  );
};

export default Dropdown;
