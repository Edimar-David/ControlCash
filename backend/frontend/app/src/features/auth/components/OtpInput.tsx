import { useRef } from "react";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

/** Seis caixas do código, com avanço automático e colar código inteiro. */
export function OtpInput({ value, onChange }: Props) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = value.padEnd(6, " ").slice(0, 6).split("");

  function setDigit(index: number, digit: string) {
    const next = digits.map((d, i) => (i === index ? digit : d.trim()));
    onChange(next.join("").replace(/\s/g, ""));
    if (digit && index < 5) refs.current[index + 1]?.focus();
  }

  return (
    <div className="otp">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={digit.trim()}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          aria-label={`Dígito ${i + 1} do código`}
          onChange={(e) => {
            const raw = e.target.value.replace(/\D/g, "");
            if (raw.length > 1) {
              onChange(raw.slice(0, 6));
              refs.current[Math.min(raw.length, 5)]?.focus();
            } else {
              setDigit(i, raw);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !digits[i].trim() && i > 0) {
              refs.current[i - 1]?.focus();
            }
          }}
        />
      ))}
    </div>
  );
}
