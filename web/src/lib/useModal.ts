import { useEffect, type RefObject } from "react";

/**
 * Focus for a sheet or dialog: it moves to the first `first` inside, stays in, and goes back to
 * where it was on closing. Everything outside `layer` is inert meanwhile, so Tab can't reach a
 * control hidden behind it.
 */
export function useModal(layer: RefObject<HTMLElement | null>, first: string): void {
  useEffect(() => {
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const outside: Element[] = [];
    for (let inside: Element | null = layer.current; inside?.parentElement; inside = inside.parentElement) {
      if (inside === document.body) break;
      for (const other of inside.parentElement.children) {
        if (other === inside || other.hasAttribute("inert")) continue;
        other.setAttribute("inert", "");
        outside.push(other);
      }
    }
    layer.current?.querySelector<HTMLElement>(first)?.focus();
    return () => {
      for (const other of outside) other.removeAttribute("inert");
      before?.focus();
    };
  }, [layer, first]);
}
