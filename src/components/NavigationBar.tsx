"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * NavigationBar — barra de progresso fina no topo da página que aparece
 * automaticamente sempre que ocorre uma navegação (troca de rota).
 * Não requer nenhuma configuração externa. Basta importar e renderizar no layout.
 */
export function NavigationBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [width, setWidth] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Ao mudar de rota o componente re-renderiza: disparamos a animação de conclusão
  useEffect(() => {
    // Complete: avança rápido até 100% e some
    const t = setTimeout(() => {
      setWidth(100);
    }, 0);
    const done = setTimeout(() => {
      setVisible(false);
      setWidth(0);
    }, 400);
    return () => {
      clearTimeout(t);
      clearTimeout(done);
    };
  }, [pathname, searchParams]);

  // Listener de clique em links — dispara a barra de progresso
  useEffect(() => {
    const handleLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;

      const href = target.getAttribute("href");
      // Só navegar internamente (não ancoras, não externas)
      if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto")) return;

      // Evita duplicar se já estiver visível
      if (timerRef.current) return;

      setVisible(true);
      setWidth(15);

      let current = 15;
      intervalRef.current = setInterval(() => {
        // Simula progresso acelerado até ~85%
        const increment = current < 40 ? 8 : current < 70 ? 3 : 1;
        current = Math.min(current + increment, 85);
        setWidth(current);
        if (current >= 85) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
        }
      }, 150);

      // Limpar timer anterior
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
      }, 5000);
    };

    document.addEventListener("click", handleLinkClick);
    return () => {
      document.removeEventListener("click", handleLinkClick);
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (!visible && width === 0) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 9999,
        width: `${width}%`,
        height: "2px",
        background: "linear-gradient(90deg, #ef4444, #ffffff)",
        boxShadow: "0 0 8px rgba(239,68,68,0.7)",
        transition: width === 100 ? "width 0.3s ease-out" : "width 0.15s ease",
        pointerEvents: "none",
      }}
    />
  );
}
