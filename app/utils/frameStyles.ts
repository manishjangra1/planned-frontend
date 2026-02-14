import type { ImageFrameType } from '@/app/components/obituary/templates/booklet/EditableBookletTemplate';

/**
 * Returns CSS styles for the given frame shape.
 *
 * Extracted from identical implementations in:
 * - EditableBookletTemplate.tsx (lines 120-195)
 * - BookletView.tsx (lines 61-119)
 */
export function getFrameStyles(frameShape?: ImageFrameType | string): React.CSSProperties {
  switch (frameShape) {
    case 'square':
      return { borderRadius: '0', clipPath: 'none' };

    case 'rounded':
      return { borderRadius: '12px', clipPath: 'none' };

    case 'oval':
      return { borderRadius: '50%', clipPath: 'none' };

    case 'circle':
      return {
        borderRadius: '50%',
        clipPath: 'circle(50% at 50% 50%)',
        WebkitClipPath: 'circle(50% at 50% 50%)',
      } as React.CSSProperties;

    case 'roundedRectangle':
      return {
        borderRadius: '24px',
        clipPath: 'none',
      };

    case 'vignette':
      return {
        borderRadius: '8px',
        maskImage:
          'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 80% 80% at center, black 40%, transparent 100%)',
      } as React.CSSProperties;

    case 'featheredEdge':
      return {
        borderRadius: '16px',
        maskImage:
          'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 90% 90% at center, black 50%, transparent 100%)',
        boxShadow: 'inset 0 0 40px rgba(0, 0, 0, 0.1)',
      } as React.CSSProperties;

    case 'cathedral':
      return {
        clipPath:
          'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
        WebkitClipPath:
          'polygon(50% 0%, 80% 10%, 95% 30%, 100% 50%, 100% 100%, 0% 100%, 0% 50%, 5% 30%, 20% 10%)',
      } as React.CSSProperties;

    case 'cross':
      return {
        clipPath:
          'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
        WebkitClipPath:
          'polygon(40% 0%, 60% 0%, 60% 35%, 100% 35%, 100% 65%, 60% 65%, 60% 100%, 40% 100%, 40% 65%, 0% 65%, 0% 35%, 40% 35%)',
      } as React.CSSProperties;

    case 'halo':
      return {
        borderRadius: '50%',
        boxShadow:
          '0 0 30px 10px rgba(255, 255, 255, 0.6), 0 0 60px 20px rgba(255, 223, 186, 0.4), inset 0 0 40px rgba(255, 255, 255, 0.3)',
        border: '2px solid rgba(255, 255, 255, 0.8)',
      };

    case 'arched':
      return {
        borderRadius: '50% 50% 8px 8px',
        clipPath: 'none',
      };

    case 'none':
    default:
      return { borderRadius: '8px', clipPath: 'none' };
  }
}

/**
 * Frame options for UI selectors.
 * Used in BookletFloatingToolbar (lines 634-647).
 */
export const FRAME_OPTIONS: Array<{
  value: ImageFrameType;
  label: string;
}> = [
  { value: 'none', label: 'Default' },
  { value: 'square', label: 'Square' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'roundedRectangle', label: 'Soft Rounded' },
  { value: 'oval', label: 'Oval' },
  { value: 'circle', label: 'Circle' },
  { value: 'vignette', label: 'Vignette' },
  { value: 'featheredEdge', label: 'Feathered' },
  { value: 'cathedral', label: 'Cathedral' },
  { value: 'cross', label: 'Cross' },
  { value: 'halo', label: 'Halo' },
  { value: 'arched', label: 'Arched' },
];
