import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "white" | "black" | "blue" | "ghost";
  block?: boolean;
};

export function Button({ variant = "white", block, className = "", ...rest }: Props) {
  return (
    <button
      className={`btn btn--${variant}${block ? " btn--block" : ""} ${className}`}
      {...rest}
    />
  );
}
