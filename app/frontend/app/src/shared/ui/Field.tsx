import { useState, type InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

/** Campo padrão do design system, com olho para senha. */
export function Field({ label, error, type, ...rest }: Props) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  return (
    <label className="field">
      <span>{label}</span>
      {isPassword ? (
        <span className="field__wrap">
          <input type={visible ? "text" : "password"} {...rest} />
          <button
            type="button"
            className="field__eye"
            aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
            onClick={() => setVisible((v) => !v)}
          >
            👁
          </button>
        </span>
      ) : (
        <input type={type} {...rest} />
      )}
      {error && <small className="field__error">{error}</small>}
    </label>
  );
}
