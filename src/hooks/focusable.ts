/**
 * What takes focus by Tab. Internal: `useMenuBehavior` walks it for the focus trap,
 * `Modal` for where focus starts. Kept out of `useMenuBehavior.ts`, whose exports
 * all reach the package's public API.
 */
export const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
].join(', ');

/** The first element inside `root` that takes focus by Tab, if any. */
export const firstFocusable = (root: HTMLElement | null | undefined): HTMLElement | null =>
    root?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR) ?? null;
