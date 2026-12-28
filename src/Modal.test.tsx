import { afterEach, describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState, type ReactNode } from 'react';
import { Modal } from './Modal';
import { ConfirmDialog } from './ConfirmDialog';

const Harness = ({ ...props }: Partial<Parameters<typeof Modal>[0]>) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>Open</button>
            <Modal isOpen={open} onClose={() => setOpen(false)} title="Delete client" {...props}>
                <button type="button">Inside</button>
            </Modal>
        </>
    );
};

describe('Modal', () => {
    it('is a named modal dialog', () => {
        render(<Modal isOpen onClose={() => {}} title="Delete client" />);

        const dialog = screen.getByRole('dialog', { name: 'Delete client' });
        expect(dialog).toHaveAttribute('aria-modal', 'true');
    });

    it('describes itself when a description is given', () => {
        render(<Modal isOpen onClose={() => {}} title="Delete client" description="This cannot be undone." />);
        expect(screen.getByRole('dialog')).toHaveAccessibleDescription('This cannot be undone.');
    });

    it('renders nothing while closed', () => {
        render(<Modal isOpen={false} onClose={() => {}} title="Delete client" />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('closes on Escape', async () => {
        const onClose = vi.fn();
        render(<Modal isOpen onClose={onClose} title="Delete client" />);

        await userEvent.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalled();
    });

    it('ignores Escape when closing on it is turned off', async () => {
        const onClose = vi.fn();
        render(<Modal isOpen onClose={onClose} title="Registration token" closeOnEscape={false} />);

        await userEvent.keyboard('{Escape}');
        expect(onClose).not.toHaveBeenCalled();
        expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('closes through the close button', async () => {
        const onClose = vi.fn();
        render(<Modal isOpen onClose={onClose} title="Delete client" />);

        await userEvent.click(screen.getByRole('button', { name: /close dialog/i }));
        expect(onClose).toHaveBeenCalled();
    });

    describe('Tab with the focus on none of its elements', () => {
        const open = () => render(
            <>
                <button type="button">Page</button>
                <Modal isOpen onClose={() => {}} title="Edit user" footer={<button type="button">Save</button>}>
                    <p>Some text</p>
                </Modal>
            </>
        );
        const leave = () => act(() => (document.activeElement as HTMLElement).blur());

        it('enters the dialog at its start, and backwards at its end', async () => {
            open();
            leave();
            await userEvent.tab();
            expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus();
            leave();
            await userEvent.tab({ shift: true });
            expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus();
        });

        it('stays inside after a click on its text', async () => {
            open();
            await userEvent.click(screen.getByText('Some text'));
            expect(screen.getByRole('dialog')).toHaveFocus();
            await userEvent.tab({ shift: true });
            expect(screen.getByRole('button', { name: 'Save' })).toHaveFocus();
        });

        it('leaves the focus to the dialog on top', async () => {
            render(
                <>
                    <Modal isOpen onClose={() => {}} title="Below"><button type="button">Below</button></Modal>
                    <Modal isOpen onClose={() => {}} title="Above" hideCloseButton>
                        <button type="button">First</button>
                        <button type="button">Second</button>
                    </Modal>
                </>
            );
            expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
            await userEvent.tab();
            expect(screen.getByRole('button', { name: 'Second' })).toHaveFocus();
        });
    });

    describe('the backdrop', () => {
        const backdrop = () => screen.getAllByRole('dialog')[0].parentElement!;

        it('closes the dialog, once per click', async () => {
            const onClose = vi.fn();
            render(<Modal isOpen onClose={onClose} title="Delete client" />);

            await userEvent.click(backdrop());
            expect(onClose).toHaveBeenCalledTimes(1);
        });

        it('leaves the dialog open when closing on it is turned off', async () => {
            const onClose = vi.fn();
            render(<Modal isOpen onClose={onClose} title="New user" closeOnOverlayClick={false} />);

            await userEvent.click(backdrop());
            expect(onClose).not.toHaveBeenCalled();
        });

        it('does not take a press that began inside for a click on it', () => {
            const onClose = vi.fn();
            render(
                <Modal isOpen onClose={onClose} title="Pick">
                    <input aria-label="Search" />
                </Modal>
            );

            // What a browser sends when text is selected past the edge of the dialog.
            fireEvent.mouseDown(screen.getByRole('textbox', { name: 'Search' }));
            fireEvent.mouseUp(backdrop());
            fireEvent.click(backdrop());
            expect(onClose).not.toHaveBeenCalled();
        });

        it('does not take a press that ended inside for a click on it', () => {
            const onClose = vi.fn();
            render(<Modal isOpen onClose={onClose} title="Pick" />);

            // A browser reports the click where the press and the release have an element in common.
            fireEvent.mouseDown(backdrop());
            fireEvent.mouseUp(screen.getByRole('dialog'));
            fireEvent.click(backdrop());
            expect(onClose).not.toHaveBeenCalled();
        });

        it('keeps the dialog below open while one on top is answered', async () => {
            const closeOuter = vi.fn();
            const onConfirm = vi.fn();
            const Harness = () => {
                const [asking, setAsking] = useState(true);
                return (
                    <>
                        <Modal isOpen onClose={closeOuter} title="Edit user" />
                        <ConfirmDialog
                            isOpen={asking}
                            onClose={() => setAsking(false)}
                            onConfirm={() => { onConfirm(); setAsking(false); }}
                            title="Discard?"
                        />
                    </>
                );
            };
            render(<Harness />);

            await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
            expect(onConfirm).toHaveBeenCalledTimes(1);
            expect(closeOuter).not.toHaveBeenCalled();
        });

        it('leaves a confirmation alone while its answer is carried out', async () => {
            const onClose = vi.fn();
            render(<ConfirmDialog isOpen isConfirming onClose={onClose} onConfirm={() => {}} title="Delete?" />);

            await userEvent.click(backdrop());
            expect(onClose).not.toHaveBeenCalled();
        });

        it('leaves the dialog open on a press elsewhere, such as on a toast', async () => {
            const onClose = vi.fn();
            render(
                <>
                    <Modal isOpen onClose={onClose} title="Edit user" />
                    <button type="button">Dismiss message</button>
                </>
            );

            await userEvent.click(screen.getByRole('button', { name: 'Dismiss message', hidden: true }));
            expect(onClose).not.toHaveBeenCalled();
        });
    });

    it('leaves out the close button when asked', () => {
        render(<Modal isOpen onClose={() => {}} title="Delete client" hideCloseButton />);
        expect(screen.queryByRole('button', { name: /close dialog/i })).not.toBeInTheDocument();
    });

    it('moves focus inside on open and back to the trigger on close', async () => {
        render(<Harness />);

        const trigger = screen.getByRole('button', { name: 'Open' });
        await userEvent.click(trigger);
        // The first focusable thing in the dialog takes focus, so the keyboard
        // is already inside rather than still behind the overlay.
        expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true);

        await userEvent.keyboard('{Escape}');
        expect(trigger).toHaveFocus();
    });

    it('locks the page behind it', () => {
        const { unmount } = render(<Modal isOpen onClose={() => {}} title="Delete client" />);
        expect(document.body.style.overflow).toBe('hidden');

        unmount();
        expect(document.body.style.overflow).not.toBe('hidden');
    });

    describe('the page behind two dialogs', () => {
        const Harness = ({ outer, inner }: { outer: boolean; inner: boolean }) => (
            <>
                <Modal isOpen={outer} onClose={() => {}} title="Edit user" />
                <Modal isOpen={inner} onClose={() => {}} title="Discard your changes?" />
            </>
        );

        afterEach(() => { document.body.style.overflow = ''; });

        it('scrolls again when both close at once', () => {
            document.body.style.overflow = 'scroll';
            const { rerender } = render(<Harness outer inner={false} />);
            rerender(<Harness outer inner />);
            rerender(<Harness outer={false} inner={false} />);
            expect(document.body.style.overflow).toBe('scroll');
        });

        it.each([
            ['the one on top', { outer: true, inner: false }],
            ['the one below', { outer: false, inner: true }]
        ])('stays locked while only %s has closed', (_name, left) => {
            const { rerender } = render(<Harness outer inner={false} />);
            rerender(<Harness outer inner />);
            rerender(<Harness {...left} />);
            expect(document.body.style.overflow).toBe('hidden');
            rerender(<Harness outer={false} inner={false} />);
            expect(document.body.style.overflow).toBe('');
        });
    });

    describe('focus on opening', () => {
        // Opened by a click, like in an app: the trigger holds focus while the dialog renders.
        const openWith = async (dialog: (isOpen: boolean) => ReactNode) => {
            const Opener = () => {
                const [open, setOpen] = useState(false);
                return (
                    <>
                        <button type="button" onClick={() => setOpen(true)}>Open</button>
                        {dialog(open)}
                    </>
                );
            };
            render(<Opener />);
            await userEvent.click(screen.getByRole('button', { name: 'Open' }));
        };

        it('starts in the first control of the body, not on the close button', async () => {
            await openWith((open) => (
                <Modal isOpen={open} onClose={() => {}} title="New user">
                    <input aria-label="Username" />
                </Modal>
            ));
            expect(screen.getByRole('textbox', { name: 'Username' })).toHaveFocus();
        });

        it('keeps the field that took focus itself, and still returns focus to the trigger', async () => {
            const Harness = () => {
                const [open, setOpen] = useState(false);
                return (
                    <>
                        <button type="button" onClick={() => setOpen(true)}>Open</button>
                        <Modal isOpen={open} onClose={() => setOpen(false)} title="New user">
                            <input aria-label="First name" />
                            <input aria-label="Username" autoFocus />
                        </Modal>
                    </>
                );
            };
            render(<Harness />);
            const trigger = screen.getByRole('button', { name: 'Open' });
            await userEvent.click(trigger);
            expect(screen.getByRole('textbox', { name: 'Username' })).toHaveFocus();

            await userEvent.keyboard('{Escape}');
            expect(trigger).toHaveFocus();
        });

        it('starts in the footer when the body has no control', async () => {
            await openWith((open) => (
                <Modal isOpen={open} onClose={() => {}} title="Saved" footer={<button type="button">Done</button>}>
                    <p>All changes are stored.</p>
                </Modal>
            ));
            expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus();
        });

        it('falls back to the close button when there is nothing else', async () => {
            await openWith((open) => <Modal isOpen={open} onClose={() => {}} title="Saved" />);
            expect(screen.getByRole('button', { name: /close dialog/i })).toHaveFocus();
        });

        it('starts where initialFocus points', async () => {
            const Harness = ({ isOpen }: { isOpen: boolean }) => {
                const ref = useRef<HTMLButtonElement>(null);
                return (
                    <Modal
                        isOpen={isOpen}
                        onClose={() => {}}
                        title="Adopt"
                        initialFocus={ref}
                        footer={<button type="button" ref={ref}>Adopt</button>}
                    >
                        <input aria-label="Site" />
                    </Modal>
                );
            };
            await openWith((open) => <Harness isOpen={open} />);
            expect(screen.getByRole('button', { name: 'Adopt' })).toHaveFocus();
        });
    });

    it('leaves Escape to the dialog on top', async () => {
        const closeOuter = vi.fn();
        const closeInner = vi.fn();
        const Harness = () => {
            const [asking, setAsking] = useState(false);
            return (
                <>
                    <Modal isOpen onClose={closeOuter} title="Edit user">
                        <button type="button" onClick={() => setAsking(true)}>Ask</button>
                    </Modal>
                    <Modal isOpen={asking} onClose={closeInner} title="Discard your changes?" />
                </>
            );
        };
        render(<Harness />);
        await userEvent.click(screen.getByRole('button', { name: 'Ask' }));

        await userEvent.keyboard('{Escape}');
        expect(closeInner).toHaveBeenCalledTimes(1);
        expect(closeOuter).not.toHaveBeenCalled();
    });

    it('hands Escape back to the dialog below once the one on top is gone', async () => {
        const closeOuter = vi.fn();
        const Harness = () => {
            const [asking, setAsking] = useState(true);
            return (
                <>
                    <Modal isOpen onClose={closeOuter} title="Edit user" />
                    <Modal isOpen={asking} onClose={() => setAsking(false)} title="Discard your changes?" />
                </>
            );
        };
        render(<Harness />);

        await userEvent.keyboard('{Escape}');
        expect(closeOuter).not.toHaveBeenCalled();
        await userEvent.keyboard('{Escape}');
        expect(closeOuter).toHaveBeenCalledTimes(1);
    });

    describe('onEnter', () => {
        it('runs on Return in a field', async () => {
            const onEnter = vi.fn();
            render(
                <Modal isOpen onClose={() => {}} title="Pick" onEnter={onEnter}>
                    <input aria-label="Search" />
                </Modal>
            );
            await userEvent.keyboard('{Enter}');
            expect(onEnter).toHaveBeenCalledTimes(1);
        });

        it('leaves Return on a button to the button', async () => {
            const onEnter = vi.fn();
            const onCancel = vi.fn();
            render(
                <Modal isOpen onClose={() => {}} title="Pick" onEnter={onEnter}>
                    <button type="button" onClick={onCancel}>Cancel</button>
                </Modal>
            );
            await userEvent.keyboard('{Enter}');
            expect(onCancel).toHaveBeenCalledTimes(1);
            expect(onEnter).not.toHaveBeenCalled();
        });

        it('leaves Return to a control that used it', async () => {
            const onEnter = vi.fn();
            render(
                <Modal isOpen onClose={() => {}} title="Pick" onEnter={onEnter}>
                    <input aria-label="Search" onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
                </Modal>
            );
            await userEvent.keyboard('{Enter}');
            expect(onEnter).not.toHaveBeenCalled();
        });

        it('ignores Return with a modifier and in a textarea', async () => {
            const onEnter = vi.fn();
            render(
                <Modal isOpen onClose={() => {}} title="Pick" onEnter={onEnter}>
                    <input aria-label="Search" />
                    <textarea aria-label="Note" />
                </Modal>
            );
            await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
            await userEvent.click(screen.getByRole('textbox', { name: 'Note' }));
            await userEvent.keyboard('{Enter}');
            expect(onEnter).not.toHaveBeenCalled();
        });
    });
});

describe('ConfirmDialog', () => {
    const openConfirm = async (props: Partial<Parameters<typeof ConfirmDialog>[0]>) => {
        const onConfirm = vi.fn();
        const onClose = vi.fn();
        const Opener = () => {
            const [open, setOpen] = useState(false);
            return (
                <>
                    <button type="button" onClick={() => setOpen(true)}>Open</button>
                    <ConfirmDialog
                        isOpen={open}
                        onClose={onClose}
                        onConfirm={onConfirm}
                        title="Question"
                        confirmLabel="Go"
                        {...props}
                    />
                </>
            );
        };
        render(<Opener />);
        await userEvent.click(screen.getByRole('button', { name: 'Open' }));
        return { onConfirm, onClose };
    };

    it('confirms on Return when the action is harmless', async () => {
        const { onConfirm, onClose } = await openConfirm({ variant: 'primary' });
        expect(screen.getByRole('button', { name: 'Go' })).toHaveFocus();

        await userEvent.keyboard('{Enter}');
        expect(onConfirm).toHaveBeenCalledTimes(1);
        expect(onClose).not.toHaveBeenCalled();
    });

    it('cancels on Return when the action is dangerous', async () => {
        const { onConfirm, onClose } = await openConfirm({ variant: 'danger' });
        expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();

        await userEvent.keyboard('{Enter}');
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(onConfirm).not.toHaveBeenCalled();
    });

    it('focuses the one button of a notice', async () => {
        const { onConfirm } = await openConfirm({ variant: 'danger', cancelLabel: null, confirmLabel: 'OK' });
        expect(screen.getByRole('button', { name: 'OK' })).toHaveFocus();

        await userEvent.keyboard('{Enter}');
        expect(onConfirm).toHaveBeenCalledTimes(1);
    });

    it('ignores Escape while the answer is being carried out', async () => {
        const onClose = vi.fn();
        render(
            <ConfirmDialog isOpen onClose={onClose} onConfirm={() => {}} title="Delete client?" isConfirming />
        );
        await userEvent.keyboard('{Escape}');
        expect(onClose).not.toHaveBeenCalled();
    });

    it('offers exactly cancel and confirm', () => {
        render(
            <ConfirmDialog isOpen onClose={() => {}} onConfirm={() => {}} title="Delete client?" />
        );

        expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
    });

    it('reports the two answers separately', async () => {
        const onConfirm = vi.fn();
        const onClose = vi.fn();
        render(
            <ConfirmDialog isOpen onClose={onClose} onConfirm={onConfirm} title="Delete client?" />
        );

        await userEvent.click(screen.getByRole('button', { name: 'Confirm' }));
        expect(onConfirm).toHaveBeenCalledTimes(1);
        expect(onClose).not.toHaveBeenCalled();
    });

    it('blocks both buttons while confirming', () => {
        render(
            <ConfirmDialog
                isOpen
                onClose={() => {}}
                onConfirm={() => {}}
                title="Delete client?"
                confirmLabel="Delete"
                isConfirming
            />
        );

        expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
        expect(screen.getByRole('button', { name: /delete/i })).toBeDisabled();
    });
});
