/**
 * Verifica de forma segura (navegador, SSR y jsdom) si el usuario prefiere reducir animaciones.
 */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
