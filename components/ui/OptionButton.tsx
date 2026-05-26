"use client";

interface OptionButtonProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

export default function OptionButton({ label, selected, onClick }: OptionButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-2.5 text-sm rounded-xl border transition-all text-center ${
        selected
          ? "border-[#1D9E75] bg-[#E1F5EE] text-[#0F6E56] font-medium"
          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );
}
