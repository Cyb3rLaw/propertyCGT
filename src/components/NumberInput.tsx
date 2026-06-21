import { useEffect, useState } from "react";

interface Props {
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  placeholder?: string;
  min?: number;
  className?: string;
  id?: string;
}

export default function NumberInput({
  value,
  onChange,
  prefix = "£",
  placeholder = "0",
  min,
  className = "",
  id,
}: Props) {
  const [text, setText] = useState<string>(value ? String(value) : "");

  // Sync external value changes (e.g. reset)
  useEffect(() => {
    const parsed = parseFloat(text.replace(/,/g, "")) || 0;
    if (parsed !== value) {
      setText(value ? String(value) : "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div
      className={`group relative flex items-center rounded-xl border border-slate-200 bg-white shadow-sm transition focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 ${className}`}
    >
      {prefix && (
        <span className="select-none pl-3 pr-1 text-sm font-medium text-slate-400">
          {prefix}
        </span>
      )}
      <input
        id={id}
        inputMode="decimal"
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          const v = e.target.value.replace(/[^0-9.]/g, "");
          setText(v);
          const num = parseFloat(v);
          onChange(isNaN(num) ? 0 : num);
        }}
        onBlur={() => {
          const num = parseFloat(text);
          if (!isNaN(num)) setText(String(num));
        }}
        min={min}
        className="w-full bg-transparent py-2.5 pr-3 text-right text-sm font-medium tabular-nums text-slate-900 placeholder:text-slate-300 focus:outline-none"
      />
    </div>
  );
}
