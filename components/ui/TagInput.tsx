"use client";

import { useState, KeyboardEvent } from "react";

interface TagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  tagColor?: "green" | "red";
}

export default function TagInput({
  tags,
  onChange,
  placeholder = "Napiš a stiskni Enter...",
  tagColor = "green",
}: TagInputProps) {
  const [input, setInput] = useState("");

  const addTag = () => {
    const val = input.trim().replace(/,$/, "");
    if (val && !tags.includes(val)) {
      onChange([...tags, val]);
    }
    setInput("");
  };

  const removeTag = (i: number) => {
    onChange(tags.filter((_, idx) => idx !== i));
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
    if (e.key === "Backspace" && !input && tags.length) {
      removeTag(tags.length - 1);
    }
  };

  const tagStyle =
    tagColor === "green"
      ? "bg-[#E1F5EE] text-[#0F6E56]"
      : "bg-red-50 text-red-700";

  const btnStyle = tagColor === "green" ? "text-[#0F6E56]" : "text-red-700";

  return (
    <div
      className="min-h-[52px] border border-gray-200 rounded-xl px-3 py-2 flex flex-wrap gap-2 items-center bg-white cursor-text focus-within:border-[#1D9E75] focus-within:ring-1 focus-within:ring-[#1D9E75]/20 transition-all"
      onClick={() =>
        (
          document.querySelector(
            `input[data-tag-input="${placeholder}"]`
          ) as HTMLInputElement
        )?.focus()
      }
    >
      {tags.map((tag, i) => (
        <span key={i} className={`tag ${tagStyle}`}>
          {tag}
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeTag(i);
            }}
            className={btnStyle}
            aria-label={`Odebrat ${tag}`}
          >
            ×
          </button>
        </span>
      ))}
      <input
        data-tag-input={placeholder}
        className="border-none outline-none text-sm bg-transparent text-gray-800 min-w-[140px] flex-1"
        placeholder={tags.length === 0 ? placeholder : ""}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKey}
        onBlur={addTag}
      />
    </div>
  );
}
