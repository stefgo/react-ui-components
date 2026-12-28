import { useCallback, useEffect, useRef, useState, RefObject } from 'react';
import { FOCUSABLE_SELECTOR } from './focusable';

const activeElement = (): HTMLElement | null =>
    typeof document === 'undefined' ? null : (document.activeElement as HTMLElement | null);

/**
 * Every open menu and dialog, in the order they opened. Escape belongs to the last
 * one alone: a confirmation over a dialog, or a menu inside one, closes by itself and
 * leaves the surface behind it open.
 *
 * Module state, because the listeners all sit on `document`, and `stopPropagation`
 * does not stop a second listener on the same node -- every open surface used to see
 * the same Escape and close at once.
 */
const openStack: object[] = [];

/**
 * How many open surfaces keep the page from scrolling, and what the page had before the
 * first of them. Counted, because surfaces do not close in the reverse order they opened:
 * two that close at once would each restore what they found, and the one on top found the
 * lock of the one below -- the page stayed locked for good.
 */
let scrollLocks = 0;
let unlockedOverflow = '';

const lockPageScroll = (): (() => void) => {
    if (scrollLocks++ === 0) {
        unlockedOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
    }
    return () => {
        if (--scrollLocks === 0) document.body.style.overflow = unlockedOverflow;
    };
};

export type MenuBehaviorMode = 'menu' | 'dialog';

export interface UseMenuBehaviorOptions {
    isOpen: boolean;
    onClose: () => void;
    /**
     * `menu` – arrow keys move between items, Tab closes (WAI-ARIA menu pattern).
     * `dialog` – Tab is trapped inside, arrow keys are left to the content.
     */
    mode?: MenuBehaviorMode;
    /** Focus returns here on close. Defaults to whatever had focus when the menu opened. */
    triggerRef?: RefObject<HTMLElement | null>;
    /** Close on scroll/resize – for menus anchored to a fixed viewport position. */
    closeOnViewportChange?: boolean;
    /** Prevent the page behind a dialog from scrolling. */
    lockScroll?: boolean;
    /**
     * Escape closes. On by default, and for a menu it stays on — WAI-ARIA
     * requires it. Turn it off only for a dialog whose dismissal is itself the
     * decision: content shown once and never again, where a reflexive keystroke
     * would destroy something the operator has not read yet. Such a dialog must
     * still offer a visible way out.
     */
    closeOnEscape?: boolean;
    /**
     * A press outside the container closes. Turn it off for a surface with a backdrop of
     * its own, which then decides alone: this listener knows neither the backdrop's rule
     * nor that a press may have landed in a dialog lying on top.
     */
    closeOnOutsidePress?: boolean;
    /**
     * Where focus goes on opening, in place of the first item. Return nothing to fall
     * back to the first item. Read once, when the menu opens.
     */
    initialFocus?: () => HTMLElement | null | undefined;
}

/**
 * Shared open-menu behaviour: outside click, Escape, focus movement and focus
 * restoration. Used by ActionMenu, UserMenu and MobileMoreSheet so the three do
 * not drift apart again.
 */
export const useMenuBehavior = <T extends HTMLElement = HTMLDivElement>({
    isOpen,
    onClose,
    mode = 'menu',
    triggerRef,
    closeOnViewportChange = false,
    lockScroll = false,
    closeOnEscape = true,
    closeOnOutsidePress = true,
    initialFocus
}: UseMenuBehaviorOptions) => {
    const containerRef = useRef<T>(null);
    const hasBeenOpen = useRef(false);
    const stackEntry = useRef({});

    // Read on opening only; kept current so an inline function does not re-run the
    // effect that moves focus, which would pull it back on every render.
    const initialFocusRef = useRef(initialFocus);
    useEffect(() => {
        initialFocusRef.current = initialFocus;
    });

    // The element focus returns to. Taken while rendering, not in an effect: a child's
    // `autoFocus` runs before any effect of this hook, and by then the element that had
    // focus when the menu opened is no longer the one that has it.
    const [opener, setOpener] = useState(() => ({ isOpen, element: isOpen ? activeElement() : null }));
    if (opener.isOpen !== isOpen) {
        setOpener({ isOpen, element: isOpen ? activeElement() : opener.element });
    }

    const getItems = useCallback((): HTMLElement[] => {
        const container = containerRef.current;
        if (!container) return [];

        const explicit = container.querySelectorAll<HTMLElement>('[role="menuitem"]');
        const nodes = explicit.length > 0
            ? explicit
            : container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);

        return Array.from(nodes).filter(el => !el.hasAttribute('disabled'));
    }, []);

    // Move focus into the menu -- unless a child has taken it already through
    // `autoFocus`, which named the field the content wants to start in.
    useEffect(() => {
        if (!isOpen) return;

        const container = containerRef.current;
        const focused = activeElement();
        if (container && focused && focused !== container && container.contains(focused)) return;

        (initialFocusRef.current?.() ?? getItems()[0] ?? container)?.focus();
    }, [isOpen, getItems]);

    // Its place among the open surfaces. Bound to `isOpen` alone: an effect that also
    // depended on `onClose` would leave and re-enter the stack on every render with a
    // new callback, and the surface behind would end up on top.
    useEffect(() => {
        if (!isOpen) return;

        const entry = stackEntry.current;
        openStack.push(entry);
        return () => {
            const index = openStack.lastIndexOf(entry);
            if (index !== -1) openStack.splice(index, 1);
        };
    }, [isOpen]);

    // Restore focus when the menu closes, but never steal it back on unmount of
    // a component that was already gone from the page.
    useEffect(() => {
        if (isOpen) {
            hasBeenOpen.current = true;
            return;
        }
        // A closed menu is also the state every trigger mounts in, and this
        // effect runs on mount like any other. Without the flag it would focus
        // the trigger of a menu that was never opened — programmatic focus with
        // no preceding pointer interaction, which browsers match as
        // :focus-visible, so the trigger comes up wearing a focus ring.
        if (!hasBeenOpen.current) return;
        hasBeenOpen.current = false;

        const target = triggerRef?.current ?? opener.element;
        if (target?.isConnected) target.focus();
        // Only react to the open→closed transition.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    // Outside click – registered only while open, so a closed menu costs nothing.
    useEffect(() => {
        if (!isOpen || !closeOnOutsidePress) return;

        const handlePointerDown = (event: MouseEvent | TouchEvent) => {
            const target = event.target as Node;
            if (containerRef.current?.contains(target)) return;
            if (triggerRef?.current?.contains(target)) return;
            onClose();
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('touchstart', handlePointerDown);
        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('touchstart', handlePointerDown);
        };
    }, [isOpen, onClose, triggerRef, closeOnOutsidePress]);

    // Keyboard handling.
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                // Only the surface on top answers; the one it was opened over waits.
                if (openStack[openStack.length - 1] !== stackEntry.current) return;
                // Swallowed either way: a dialog that ignores Escape must not let it
                // through to whatever opened it, or the surface behind closes instead.
                event.stopPropagation();
                if (closeOnEscape) onClose();
                return;
            }

            const items = getItems();
            if (items.length === 0) return;

            const currentIndex = items.indexOf(document.activeElement as HTMLElement);

            const focusAt = (index: number) => {
                event.preventDefault();
                items[(index + items.length) % items.length].focus();
            };

            if (mode === 'menu') {
                switch (event.key) {
                    case 'ArrowDown': return focusAt(currentIndex + 1);
                    case 'ArrowUp': return focusAt(currentIndex - 1);
                    case 'Home': return focusAt(0);
                    case 'End': return focusAt(items.length - 1);
                    case 'Tab': return onClose();
                }
                return;
            }

            if (event.key === 'Tab') {
                // Dialog: keep focus inside.
                const first = items[0];
                const last = items[items.length - 1];
                const active = document.activeElement;
                // A click on plain text leaves the focus on the dialog itself, one beside it on
                // the page. Tab would go on from there, past the dialog. Only the surface on top
                // fetches it back; the one behind has its focus elsewhere on purpose.
                const onTop = openStack[openStack.length - 1] === stackEntry.current;
                const container = containerRef.current;
                if (onTop && (active === container || !container?.contains(active))) {
                    event.preventDefault();
                    (event.shiftKey ? last : first).focus();
                    return;
                }
                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, mode, getItems, closeOnEscape]);

    // A menu anchored to a viewport coordinate goes stale once the page moves.
    useEffect(() => {
        if (!isOpen || !closeOnViewportChange) return;

        const handle = () => onClose();
        window.addEventListener('scroll', handle, true);
        window.addEventListener('resize', handle);
        return () => {
            window.removeEventListener('scroll', handle, true);
            window.removeEventListener('resize', handle);
        };
    }, [isOpen, closeOnViewportChange, onClose]);

    useEffect(() => {
        if (!isOpen || !lockScroll) return;

        return lockPageScroll();
    }, [isOpen, lockScroll]);

    return { containerRef };
};
