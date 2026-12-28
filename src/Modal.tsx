import { KeyboardEvent, ReactNode, RefObject, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useMenuBehavior } from './hooks/useMenuBehavior';
import { firstFocusable } from './hooks/focusable';
import { ICON_SIZE } from './types';
import { cn } from './utils';
import { FOCUS_RING, FOCUS_RING_NONE } from './focus';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface ModalClassNames {
    overlay?: string;
    dialog?: string;
    header?: string;
    title?: string;
    description?: string;
    close?: string;
    body?: string;
    footer?: string;
}

export interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    /** Names the dialog for assistive technology. Required — a dialog without a name is unusable. */
    title: ReactNode;
    /** Optional supporting text, wired to `aria-describedby`. */
    description?: ReactNode;
    children?: ReactNode;
    /** Actions, pinned below the body. Usually cancel plus the primary action. */
    footer?: ReactNode;
    size?: ModalSize;
    /**
     * Clicking the backdrop closes the dialog. Turn it off for a form with
     * unsaved input, where a stray click should not discard work.
     */
    closeOnOverlayClick?: boolean;
    /**
     * Escape closes the dialog. Turn it off only where dismissing is the decision
     * itself — a token shown once, a warning that must be acknowledged — and keep a
     * visible way out, because Escape is no longer one.
     */
    closeOnEscape?: boolean;
    /** Hides the × button. Escape still closes it unless `closeOnEscape` is off; leave it on unless the dialog is truly modal. */
    hideCloseButton?: boolean;
    /**
     * The element that takes focus on opening. Without it a field with `autoFocus`
     * keeps the focus it took, and otherwise the first control of the body takes it,
     * then the first of the footer, and the × button only when there is nothing else
     * -- Return on it would close the dialog the moment it opened.
     */
    initialFocus?: RefObject<HTMLElement | null>;
    /**
     * Return anywhere in the dialog runs the primary action. For a dialog that is no
     * `<form>`: a choice, a picker. A form submits on Return by itself; leave this out there.
     *
     * Not on a button or a link, which act on Return themselves, nor in a textarea, nor
     * when a control inside has used the key already (`preventDefault`), nor with a
     * modifier held or while an input method is composing. Check what the primary
     * button checks before acting: a disabled button is no reason Return cannot fire.
     */
    onEnter?: () => void;
    closeLabel?: string;
    className?: string;
    classNames?: ModalClassNames;
}

const SIZES: Record<ModalSize, string> = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    full: 'max-w-[calc(100vw-2rem)]'
};

/** Elements Return already means something on, so `onEnter` leaves them alone. */
const ACTS_ON_ENTER = 'button, a[href], textarea, [role="button"], [role="link"]';

/**
 * A modal dialog: focus is trapped inside, Escape closes it, the page behind it
 * does not scroll, and focus returns to whatever opened it.
 *
 * Escape belongs to the dialog on top: a confirmation opened over this one closes
 * by itself.
 *
 * All of that already lived in `useMenuBehavior`, which `MobileMoreSheet` uses
 * for the same purpose. What is new here is the portal, the size scale and the
 * footer slot.
 */
export const Modal = ({
    isOpen,
    onClose,
    title,
    description,
    children,
    footer,
    size = 'md',
    closeOnOverlayClick = true,
    closeOnEscape = true,
    hideCloseButton = false,
    initialFocus,
    onEnter,
    closeLabel = 'Close dialog',
    className = '',
    classNames
}: ModalProps) => {
    const titleId = useId();
    const descriptionId = useId();
    const bodyRef = useRef<HTMLDivElement>(null);
    const footerRef = useRef<HTMLDivElement>(null);
    // Whether the press began on the backdrop. Selecting text in a field and letting go
    // beside the dialog ends in a click on the backdrop as well.
    const pressedBackdrop = useRef(false);

    const { containerRef } = useMenuBehavior<HTMLDivElement>({
        isOpen,
        onClose,
        mode: 'dialog',
        lockScroll: true,
        closeOnEscape,
        // The backdrop below decides, and only it knows `closeOnOverlayClick`.
        closeOnOutsidePress: false,
        // Nothing returned leaves it to the first item, which is the × button.
        initialFocus: () =>
            initialFocus?.current ?? firstFocusable(bodyRef.current) ?? firstFocusable(footerRef.current)
    });

    if (!isOpen) return null;

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (!onEnter || event.key !== 'Enter' || event.defaultPrevented) return;
        if (event.nativeEvent.isComposing || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;

        const target = event.target as HTMLElement;
        // React bubbles through portals: a dialog rendered inside this one's tree is
        // not part of it, and its Return is its own.
        if (!containerRef.current?.contains(target)) return;
        if (target.isContentEditable || target.closest(ACTS_ON_ENTER)) return;

        event.preventDefault();
        onEnter();
    };

    return createPortal(
        <div
            className={cn(
                "fixed inset-0 z-modal bg-overlay backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in",
                classNames?.overlay
            )}
            // conventions: mouse-only — the backdrop is a shortcut for the ×
            // button, and useMenuBehavior closes the dialog on Escape.
            onMouseDown={(e) => { pressedBackdrop.current = e.target === e.currentTarget; }}
            // Released inside, the browser still reports a click on the backdrop.
            onMouseUp={(e) => { if (e.target !== e.currentTarget) pressedBackdrop.current = false; }}
            onClick={(e) => {
                if (closeOnOverlayClick && pressedBackdrop.current && e.target === e.currentTarget) onClose();
            }}
        >
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={description ? descriptionId : undefined}
                tabIndex={-1}
                // The backdrop closes the dialog; clicks inside it must not bubble there.
                onClick={(e) => e.stopPropagation()}
                onKeyDown={handleKeyDown}
                className={cn(
                    "w-full bg-card rounded-lg border border-border shadow-2xl",
                    "flex flex-col max-h-[calc(100vh-2rem)]",
                    FOCUS_RING_NONE,
                    SIZES[size],
                    className,
                    classNames?.dialog
                )}
            >
                <div className={cn("flex items-start justify-between gap-4 px-6 pt-6 pb-4", classNames?.header)}>
                    <div className="min-w-0">
                        <h2 id={titleId} className={cn("text-lg font-semibold text-text-primary", classNames?.title)}>
                            {title}
                        </h2>
                        {description && (
                            <p id={descriptionId} className={cn("mt-1 text-sm text-text-muted", classNames?.description)}>
                                {description}
                            </p>
                        )}
                    </div>
                    {!hideCloseButton && (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label={closeLabel}
                            className={cn(
                                "shrink-0 p-1.5 rounded-full text-text-muted hover:bg-hover hover:text-text-primary transition-colors",
                                FOCUS_RING,
                                classNames?.close
                            )}
                        >
                            <X size={ICON_SIZE.lg} aria-hidden />
                        </button>
                    )}
                </div>

                {children !== undefined && (
                    <div ref={bodyRef} className={cn("px-6 pb-6 overflow-y-auto flex-1 min-h-0 text-text-secondary", classNames?.body)}>
                        {children}
                    </div>
                )}

                {footer && (
                    <div ref={footerRef} className={cn(
                        "flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-card-header rounded-b-lg",
                        classNames?.footer
                    )}>
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};
