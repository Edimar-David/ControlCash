import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";

const ITEMS = [
  { to: "/dashboard", icon: "⌂", label: "Início" },
  { to: "/parcelas", icon: "▦", label: "Parcelas" },
  { to: "/simulador", icon: "◐", label: "Simulador" },
  { to: "/investir", icon: "↗", label: "Investir" },
  { to: "/analise", icon: "◔", label: "Análise" },
];

/**
 * Casca do app logado.
 * Barra completa por padrão; rolar para baixo reduz para só ícones,
 * rolar para cima (ou voltar ao topo) restaura os nomes.
 */
export function AppLayout() {
  const [compact, setCompact] = useState(false);
  const lastY = useRef(0);
  const accumulated = useRef(0);

  useEffect(() => {
    function onScroll() {
      const y = window.scrollY;
      const delta = y - lastY.current;
      lastY.current = y;
      if (y < 24) {
        setCompact(false);
        accumulated.current = 0;
        return;
      }
      // Histerese: só troca depois de rolar ~48px na mesma direção.
      accumulated.current =
        Math.sign(delta) === Math.sign(accumulated.current)
          ? accumulated.current + delta
          : delta;
      if (accumulated.current > 48) setCompact(true);
      if (accumulated.current < -48) setCompact(false);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="phone">
      <Outlet />
      <nav className={`bottom-nav${compact ? " bottom-nav--compact" : ""}`}>
        {ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to}>
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
