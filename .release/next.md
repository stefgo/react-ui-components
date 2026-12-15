<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

### Dependency updates

- Locked dependencies refreshed to the newest versions their ranges allow
- `tailwind-merge` 3.7.1 → 3.7.3

### Dialogs answer to Return, and Escape closes only the one on top

- **Focus no longer starts on the × button.** A dialog opens in a field with `autoFocus`,
  otherwise in the first control of its body, then of its footer. Before, every dialog
  focused its × button, so a Return right after opening closed it — and an `autoFocus` in
  the content was taken over by the × before anyone could type.
- **`ConfirmDialog` and `useConfirm()` answer to Return.** A `primary` question focuses
  Confirm, so Return confirms. A `danger` one focuses Cancel: Return cancels, and confirming
  takes Tab first. A notice (`alert()`) focuses its one button.
- **Escape belongs to the surface on top.** A confirmation opened over a dialog, or a menu
  opened inside one, closes by itself; the dialog behind stays. Before, both closed.
- **`ConfirmDialog` ignores Escape while `isConfirming`**, like the backdrop.
- New `Modal` props: `initialFocus` (a ref to the element that starts with focus) and
  `onEnter` (Return runs the primary action, for a dialog that is no `<form>`).

Nothing to change in a consumer. Check dialogs that relied on focus starting on the ×,
and any `danger` confirmation a test answers with Return.
