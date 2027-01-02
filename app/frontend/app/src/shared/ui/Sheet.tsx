import type { ReactNode } from "react";

type Props = {
  open: boolean;
  tone?: "dark" | "light";
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
};

/** Folha que sobe sobre o hero (bottom sheet do fluxo de login). */
export function Sheet({ open, tone = "light", title, subtitle, onClose, children }: Props) {
  return (
    <section className={`sheet sheet--${tone}${open ? " open" : ""}`} aria-hidden={!open}>
      <div className="sheet__grabber" />
      <button className="sheet__back" onClick={onClose} aria-label="Voltar">
        ←
      </button>
      <h2 className="sheet__title">{title}</h2>
      {subtitle && <p className="sheet__sub">{subtitle}</p>}
      {children}
    </section>
  );
}
