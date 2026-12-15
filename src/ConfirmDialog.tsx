import { ReactNode, useRef } from 'react';
import { Button } from './Button';
import { Modal, type ModalClassNames, type ModalSize } from './Modal';

export interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: ReactNode;
    /** What is about to happen. Name the consequence, not the button. */
    description?: ReactNode;
    children?: ReactNode;
    confirmLabel?: string;
    /**
     * `null` drops the Cancel button, for a notice that has nothing to decide: its
     * one button acknowledges it. Escape, × and the backdrop still call `onClose`.
     */
    cancelLabel?: string | null;
    /** `danger` for anything that destroys data. */
    variant?: 'primary' | 'danger';
    /** Shows a spinner on the confirm button and blocks both buttons. */
    isConfirming?: boolean;
    size?: ModalSize;
    className?: string;
    classNames?: ModalClassNames;
}

/**
 * A `Modal` with the two buttons every confirmation needs.
 *
 * It exists because consumers kept rebuilding exactly this — and their versions
 * had no `role="dialog"`, no focus trap and no Escape handling. The narrow API
 * is the point: there is nothing here to get wrong.
 *
 * Return answers through the button that has focus on opening. For `primary`
 * that is Confirm: the question is a formality, and Return is the quick yes. For
 * `danger` it is Cancel, so a reflexive Return destroys nothing — confirming takes
 * Tab first, or the mouse. A notice without Cancel focuses its one button.
 */
export const ConfirmDialog = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    description,
    children,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    variant = 'primary',
    isConfirming = false,
    size = 'sm',
    className,
    classNames
}: ConfirmDialogProps) => {
    const cancelRef = useRef<HTMLButtonElement>(null);
    const confirmRef = useRef<HTMLButtonElement>(null);
    const hasCancel = cancelLabel !== null;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={title}
            description={description}
            size={size}
            // A confirmation is a question. Dismissing it by clicking beside it is
            // the same answer as Cancel, so there is nothing to protect here --
            // except while the answer is already being carried out.
            closeOnOverlayClick={!isConfirming}
            closeOnEscape={!isConfirming}
            initialFocus={variant === 'danger' && hasCancel ? cancelRef : confirmRef}
            className={className}
            classNames={classNames}
            footer={
                <>
                    {hasCancel && (
                        <Button ref={cancelRef} variant="secondary" onClick={onClose} disabled={isConfirming}>
                            {cancelLabel}
                        </Button>
                    )}
                    <Button
                        ref={confirmRef}
                        variant={variant === 'danger' ? 'danger' : 'primary'}
                        onClick={onConfirm}
                        isLoading={isConfirming}
                    >
                        {confirmLabel}
                    </Button>
                </>
            }
        >
            {children}
        </Modal>
    );
};
