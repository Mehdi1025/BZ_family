/** Transition d'entrée de page légère (CSS pur, sans bloquer le rendu). */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="motion-safe:animate-[page-in_0.8s_cubic-bezier(0.16,1,0.3,1)_both]">{children}</div>;
}
