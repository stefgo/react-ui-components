<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

### Dialogs keep the focus and what was typed

- After a click beside the fields of a dialog, Shift+Tab led out of it, onto the page behind. Tab now
  goes to its first element and Shift+Tab to its last.
- Pressing the mouse on the backdrop and letting go inside the dialog closed it. It now closes only
  when both happen on the backdrop.
