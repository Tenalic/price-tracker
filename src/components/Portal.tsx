import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface PortalProps {
  children: ReactNode;
  /** Appelé quand l'utilisateur appuie sur Échap */
  onEscapeKey?: () => void;
}

/**
 * Rend ses enfants dans document.body via createPortal.
 * - Verrouille le scroll du body quand monté
 * - Piège le focus à l'intérieur (focus trap)
 * - Ferme sur Échap si onEscapeKey fourni
 */
export const Portal: React.FC<PortalProps> = ({ children, onEscapeKey }) => {
  const portalRef = useRef<HTMLDivElement | null>(null);
  const previousActiveElement = useRef<Element | null>(null);

  // Crée le conteneur du portail une seule fois
  if (!portalRef.current) {
    portalRef.current = document.createElement('div');
    portalRef.current.setAttribute('data-portal', 'true');
  }

  useEffect(() => {
    const el = portalRef.current!;
    document.body.appendChild(el);

    // Sauvegarde l'élément actif pour restaurer le focus après fermeture
    previousActiveElement.current = document.activeElement;

    // Verrouille le scroll du body
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.removeChild(el);

      // Restaure le focus
      if (previousActiveElement.current instanceof HTMLElement) {
        previousActiveElement.current.focus();
      }
    };
  }, []);

  // Piège le focus + Échap
  useEffect(() => {
    const el = portalRef.current!;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onEscapeKey) {
        e.stopPropagation();
        onEscapeKey();
        return;
      }

      if (e.key === 'Tab') {
        const focusable = el.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    // Auto-focus le premier élément focusable
    requestAnimationFrame(() => {
      const firstFocusable = el.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    });

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onEscapeKey]);

  return createPortal(children, portalRef.current!);
};

export default Portal;
