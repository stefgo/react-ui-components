## [4.13.1](https://github.com/stefgo/react-ui-components/compare/v4.13.0...v4.13.1) (2026-12-27)

### Dialogs keep what was typed

- `closeOnOverlayClick={false}` had no effect: a click beside the dialog closed it all the same,
  and unsaved input was gone.
- A click in a confirmation also closed the dialog it was opened over.
- Selecting text in a field and letting go of the mouse beside the dialog closed it.
- When a confirmation and the dialog below it closed at the same moment, the page behind could no
  longer be scrolled until it was reloaded.

`useMenuBehavior` has a new option `closeOnOutsidePress` (default `true`) for surfaces whose own
backdrop decides about closing.

### Bug Fixes

* Let only the backdrop close a dialog ([fa41413](https://github.com/stefgo/react-ui-components/commit/fa4141312be8b0761d6c297d60e58ade0c19d0c9))
* Unlock the page when two dialogs close at once ([20ade1b](https://github.com/stefgo/react-ui-components/commit/20ade1b82d4faf28f89d61bad85fe19fa651dda7))

## [4.13.0](https://github.com/stefgo/react-ui-components/compare/v4.12.1...v4.13.0) (2026-12-15)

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

### Features

* Let dialogs answer to Return and give Escape to the one on top ([216ea5c](https://github.com/stefgo/react-ui-components/commit/216ea5c31e357c40b7830f02fabdafd77b8b4d66))

### Bug Fixes

* **deps:** lock file maintenance ([#15](https://github.com/stefgo/react-ui-components/issues/15)) ([89977da](https://github.com/stefgo/react-ui-components/commit/89977da1dffa8a8019c1bdc396f5d6e2ebef84a4))
* **deps:** update dependency tailwind-merge to v3.7.3 ([#17](https://github.com/stefgo/react-ui-components/issues/17)) ([ecf68d8](https://github.com/stefgo/react-ui-components/commit/ecf68d8a1f30cc05f4e273f5fbdd9d9b4e9163f3))

## [4.12.1](https://github.com/stefgo/react-ui-components/compare/v4.12.0...v4.12.1) (2026-11-29)

### Dependency updates

- Locked dependencies refreshed to the newest versions their ranges allow

## [4.12.0](https://github.com/stefgo/react-ui-components/compare/v4.11.0...v4.12.0) (2026-10-25)

### StatCardGrid: a row of stat cards that fits its space

`StatCardGrid` lays out a row of `StatCard`s in as many columns as the row has room for,
measured on its own width rather than the window's -- so an open sidebar is taken into
account. Five cards beside an open sidebar in a 1280px window used to be too narrow for a
value like "Degraded", which pushed the icon out of the card; they now go 3 + 2, and
five across once there is room. A card never stands alone on the last row.

To use it, replace the `<div className="grid grid-cols-… gap-4">` around a row of cards
with `<StatCardGrid>`. The widths come from the Tailwind preset, so the preset has to be
in use, as it is for every other component.

### Features

* **StatCardGrid:** Lay out a row of stat cards by the room it has ([1bde2c1](https://github.com/stefgo/react-ui-components/commit/1bde2c1f607ee5af8c20332702bc8a75304dda03))

## [4.11.0](https://github.com/stefgo/react-ui-components/compare/v4.10.0...v4.11.0) (2026-10-19)

### A toast can report on a job while it runs

`useToast` has an `update(id, options)` that changes a toast in place, and a
toast can carry `progress: { value, max }`, drawn as a bar under its text. A
job that reaches many items can now report through one toast: raise it with
`duration: 0`, move it on as items finish, and turn it into the outcome at the
end. Giving it a duration then starts a full countdown. `update` answers
`false` once the toast is gone -- dismissed, or pushed out by `limit` -- so the
outcome can still be raised as a new toast.

A screen reader hears the job start and end; the count is not read out at
every step, but the bar can be asked for it.

### A data view's actions follow the selection

`DataMultiView` has one place for actions again: the card's header. The bar
between the search and the rows that 4.10.0 introduced for `selectionActions` is
gone. Instead, `extraActions` can be a function that is handed the picked keys
-- the empty set while nothing is picked -- so that one button acts on all rows
without a pick and on the picked rows with one, and says which in its label. A
button that only makes sense for picked rows stays in the header, disabled until
something is picked.

The pick is counted in brackets behind the title again, now for every view with
a `selection`: `selection.label`, or "3 selected".

With every button in the header, they may not fit beside the title on a narrow
screen. They now move below it, at the right edge, and wrap there; before, they
kept to one line and ran out of the card.

### Upgrading

- Move what `selectionActions` rendered into `extraActions`, written as
  `(selected) => …`. A pair of buttons that did the same for the shown and for
  the picked rows can become one.
- `selection.hint` and the slots `selectionBar` and `selectionActionsWrapper`
  are removed; there is no bar left for them.
- `extraActions` given as a node keeps working unchanged.

### Features

* **data-multi-view:** Hand the selection to the header's actions ([97bd7e0](https://github.com/stefgo/react-ui-components/commit/97bd7e0ca4846f1509c3d7adb648599636d3fdcf))
* **toast:** Update a toast in place and show its progress ([590f903](https://github.com/stefgo/react-ui-components/commit/590f9036a28e308b6ebec1cdc33c8e15395f2c25))

## [4.10.0](https://github.com/stefgo/react-ui-components/compare/v4.9.1...v4.10.0) (2026-10-18)

### A data view's actions say what they act on

`DataMultiView` now has two places for actions, and where a button stands says
whether it acts on what the list shows or on what is picked.

- **`extraActions`** sit in the header, as before, and are now meant for what
  does not depend on the selection: creating something, or acting on the rows
  the search and the filters leave. The slot `extraActionsWrapper` wraps the
  view toggle and the actions together and lets them wrap.
- **`selectionActions`** now have a bar of their own between the search and the
  rows. The bar is there before the first pick, so a pick no longer pushes the
  rows down. While nothing is picked it can show a hint (`selection.hint`); once
  something is, it counts the picks. The count no longer follows the title,
  except for a view that has `selection.label` but no `selectionActions`.
- The header's actions, the search's and the selection bar's now end at one
  right edge; the search's used to stand 4px further right.

### A click beside a row's checkbox no longer opens the row

In a clickable table, a click that missed the small checkbox but landed in its
column, or in the gap up to the first column, used to open the row. That space
now belongs to the selection column and is left out of the row's click: what
lands there neither opens the row nor picks it. The list view does the same with
the row's margin around the checkbox. Both look as before.

### A list's labels line up and wrap

In the list view, every value of a row now starts at one edge. The labels take
as much room as the longest of them needs, up to 40% of the row; a longer label
wraps instead of pushing its value aside, and a value that does not fit wraps
too. Before, a label wider than 100px moved its own value to the right, and a
label never wrapped, so on a narrow screen it ran out of the row.

### Upgrading

No call site has to change. Buttons in `extraActions` that act on the picked
rows are better moved into `selectionActions`, disabled while the set they are
called with is empty. The list view's slots `itemWrapper` and `labelWrapper` have
no element left to style and are gone; a `labelClassName` that only gave the
labels a minimum width can go too.

### ⚠ BREAKING CHANGES

* **data-list:** The slots itemWrapper and labelWrapper of DataList are
removed; there is no element left for them.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
* **data-multi-view:** extraActions is now globalActions, and the slot
extraActionsWrapper is now globalActionsWrapper. selectionActions no longer
join the header but stand in the selection bar, and the count of the picks
moved from behind the title into that bar.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>

### Features

* **data-list:** Line up a row's labels and let them wrap ([16f0d13](https://github.com/stefgo/react-ui-components/commit/16f0d13721db14c2804f34b0641746f1bda4739d))
* **data-multi-view:** Give the selection's actions a bar of their own ([bcc8790](https://github.com/stefgo/react-ui-components/commit/bcc8790ed59b1b1e4ae60936c2e69c6442c4a6e8))

### Bug Fixes

* **data-list:** Keep a click beside a row's checkbox from opening the row ([985468f](https://github.com/stefgo/react-ui-components/commit/985468f074c762228d5e4776e5c3807998313c1d))
* **data-list:** Keep a row that cannot be picked in line with the others ([da85c69](https://github.com/stefgo/react-ui-components/commit/da85c699c37a06e93cc9a76a6ae65852163a259e))
* **data-multi-view:** Even out the selection bar without a search and align the right edges ([3fc482e](https://github.com/stefgo/react-ui-components/commit/3fc482eef85c045239e98ec051be552e7b42d201))
* **data-multi-view:** Join the search and the selection bar and even out their gaps ([177d16f](https://github.com/stefgo/react-ui-components/commit/177d16f4e617fc73b3fb10fd5558d22bffcf438c))
* **data-multi-view:** Keep a click beside a row's checkbox from opening the row ([a2778e1](https://github.com/stefgo/react-ui-components/commit/a2778e13ccc8ba2d73a3e4e3efaf1bbb36850e45))

## [4.9.1](https://github.com/stefgo/react-ui-components/compare/v4.9.0...v4.9.1) (2026-10-14)

### Wrapped text in a table sits 20px apart

A cell of `DataTable` and `DataTreeTable` now has the small text size (`text-sm`) as its
own. Text that wraps inside a cell used to take the cell's inherited line height of 24px,
even where the column set `text-sm` on an inline element; two lines now sit 20px apart,
the line height of `text-sm`.

Two things change with it:

- A row whose cells hold inline text is 4px lower than before: the cell's own line height
  set its height, not the text's.
- Text in a cell that sets no size of its own is 14px instead of 16px. A column that wants
  another size keeps setting it through `cellClassName`; it replaces the cell's.

An upgrade needs nothing. A `text-sm` passed to a column's `cellClassName` only to get this
size can stay; it changes nothing.

### Bug Fixes

* **data-table:** Give table cells the small text size so wrapped lines sit 20px apart ([f9587bc](https://github.com/stefgo/react-ui-components/commit/f9587bcc50cbccc42d8a76661d082d025831c0f3))

## [4.9.0](https://github.com/stefgo/react-ui-components/compare/v4.8.0...v4.9.0) (2026-10-11)

### Stat cards line up across a row

In a row of `StatCard`s the label, the value and the line below it now sit at the same
height in every card. A label that wraps moves the values of the whole row down instead of
only its own, and a card without a `sub` keeps the line free. Nothing has a fixed height:
each line is as tall as the tallest one in the row.

This works when the cards are direct children of a grid, which is how they are normally
laid out, and needs no change there. Two things to check on an upgrade:

- A card now takes three rows of that grid. Anything that is not a `StatCard` in the same
  grid needs `row-span-3` to stay as tall as the cards.
- `classNames.labelWrapper` is gone, together with the element it styled. Remove it where
  it is passed.

A row in which no card has a `sub` is a little lower than before: most of the space that
was kept below the value for a line that was not there is no longer kept.

### Filters in the search bar match the search

A `Select` passed to `DataMultiView` as `searchActions` now has the shape of the search
next to it: the same height, rounding, border and background. Until now it arrived as a
form field, and each list restyled it by hand or left the two looking unrelated.

The page size below a list has the same shape, so the controls above and below the rows
read as one set. It also has the library's own arrow now instead of the browser's.

The same look is available anywhere as `<Select variant="pill">`, for a row of filters
outside a list. In the search bar, `variant="field"` gives the form field back.

An upgrade needs nothing. Classes that were passed to a select in the search bar to make
it a pill can be removed; left in place they change nothing.

### A card's actions stay at the top of its header

The action of a `Card` -- and with it the view toggle and the `extraActions` of a
`DataMultiView` -- is now aligned with the top of the header. Next to a title of several
lines it used to sit at the title's middle. A title of one line still sits level with a
button beside it, so the usual header looks as it did.

A long title no longer pushes the action out of the card: it takes the room that is left,
with a gap to the action, and can be cut short with `truncate`.

An upgrade needs nothing. Classes that were passed as `classNames.header` to get this
(`items-start`, a gap, `min-w-0` on the title) can be removed.

### A badge stays on one line

The text of a `Badge` no longer wraps. In a narrow table column a label of two words used
to break into two lines and turn the pill into a block; now the badge keeps its shape and
the column makes room for it.

An upgrade needs nothing. A badge that is meant to wrap takes `className="whitespace-normal"`.

### A status dot tells a warning from an error

A `StatusDot` with the tone `warning` is now amber, yellow in the dark theme. It used the
orange of a warning's text, which at the size of a dot could not be told from the red of an
error. The tone `unknown` is a filled grey dot now, no longer an empty circle.

An upgrade needs nothing; a dot that was set to `warning` or `unknown` looks different.

### Releases

Releases are now produced by the release workflow all stefgo projects share. A version can
be tried as a beta before it is released, and every release is described here by hand, above
the list of commits.

### Features

* **Select:** Add a pill variant and use it around the data views ([81d8510](https://github.com/stefgo/react-ui-components/commit/81d85107ccd29c69cc9af3ac4f96a07cd2ff489e))
* **StatCard:** Line up label, value and sub across a row of cards ([d597b7d](https://github.com/stefgo/react-ui-components/commit/d597b7dd222795f04d233c248881025b463c3875))

### Bug Fixes

* **Badge:** Keep the text on one line ([38e5dc2](https://github.com/stefgo/react-ui-components/commit/38e5dc25d641e190fbd4b54c2090399a187f8ff5))
* **Card:** Keep the action at the top of the header ([2cb19ca](https://github.com/stefgo/react-ui-components/commit/2cb19ca506a3d7be4898b109d5d070d049545799))
* **StatusDot:** Tell a warning from an error ([1823653](https://github.com/stefgo/react-ui-components/commit/1823653edd48d804833f58136c709f57eaf87393))

# [4.8.0](https://github.com/stefgo/react-ui-components/compare/v4.7.0...v4.8.0) (2026-10-05)


### Features

* Add isRowClickable to limit onRowClick to some rows ([e414eec](https://github.com/stefgo/react-ui-components/commit/e414eecd7eb027e7cb4e7b9d06017ea40dec57db))

# [4.7.0](https://github.com/stefgo/react-ui-components/compare/v4.6.0...v4.7.0) (2026-10-05)


### Features

* Move "select all" into the column header and the selection actions into the card header ([8343f84](https://github.com/stefgo/react-ui-components/commit/8343f8472efeb4d5b8232835df6b96fd9f0d6269))

# [4.6.0](https://github.com/stefgo/react-ui-components/compare/v4.5.0...v4.6.0) (2026-10-04)


### Features

* Add Alert, with a background token for success and info ([5ec35b8](https://github.com/stefgo/react-ui-components/commit/5ec35b886068d42d53387b7f0b20be1f29224910))
* Add CopyField and useCopyToClipboard ([ae7bf2d](https://github.com/stefgo/react-ui-components/commit/ae7bf2dc554fc8f360ff0f9b6a21419f2bca2ad5))
* Add the layout every list of an app shares ([8bcf546](https://github.com/stefgo/react-ui-components/commit/8bcf546e3120200c1647b1f738730768d385cfb8))
* Add the pieces a settings page is made of ([b4ce844](https://github.com/stefgo/react-ui-components/commit/b4ce844e5cb36acb643b4b1d1c81af4006a0aaac))
* Add ThemeProvider and useTheme ([e2018ee](https://github.com/stefgo/react-ui-components/commit/e2018eefda8dced86bdd32cc433cbf6330915495))
* Give the entity header's badges a line of their own on a narrow screen ([089da3b](https://github.com/stefgo/react-ui-components/commit/089da3b9481cf23fba9ba4a7c7261faa95d18526))
* Keep a tree's children in the list view ([d5a0b5d](https://github.com/stefgo/react-ui-components/commit/d5a0b5daf9dc520c1f7c926a61eaef16e55cfeea))
* Let the rows of a data view be selected ([768046c](https://github.com/stefgo/react-ui-components/commit/768046cdea33eb52018da9198cfce9bb6eb5e54a))
* Name the search field of a data view as a searchbox ([1c6991b](https://github.com/stefgo/react-ui-components/commit/1c6991b25b4159c7f69ece352141a51d66bf4c28))
* Show labels under the icons of the bottom navigation ([e6a968b](https://github.com/stefgo/react-ui-components/commit/e6a968b1f017d1a48ace8954a6b8af48b781102e))

# [4.5.0](https://github.com/stefgo/react-ui-components/compare/v4.4.0...v4.5.0) (2026-10-03)


### Features

* Say a navigation badge in words with badgeLabel ([f209965](https://github.com/stefgo/react-ui-components/commit/f209965564ee5895777c1e8806ca3cadd9fe8896))

# [4.4.0](https://github.com/stefgo/react-ui-components/compare/v4.3.1...v4.4.0) (2026-10-03)


### Features

* Describe a DataMultiView column once for both views ([c304376](https://github.com/stefgo/react-ui-components/commit/c3043761dcfd973e3114c4d77c5a0259a77a1a1a))

## [4.3.1](https://github.com/stefgo/react-ui-components/compare/v4.3.0...v4.3.1) (2026-09-27)


### Bug Fixes

* Cache npm after pinning it in CI ([b56b0d2](https://github.com/stefgo/react-ui-components/commit/b56b0d2ff983d6bdbf8badaaefa1b714466d5eb5))
* Declare the npm requirement for development only ([5260779](https://github.com/stefgo/react-ui-components/commit/5260779781074e2c7e6138e6f7b32953cebd2b47))
* Turn off setup-node's automatic npm cache ([49597d0](https://github.com/stefgo/react-ui-components/commit/49597d08b21de5d92126d901a5e97cb62b08ffb8))

# [4.3.0](https://github.com/stefgo/react-ui-components/compare/v4.2.1...v4.3.0) (2026-09-26)


### Features

* Add MenuItem, StatusDot, LoadingIndicator, EmptyState, ConnectionBanner and ManualRun ([4de6e03](https://github.com/stefgo/react-ui-components/commit/4de6e03f760848706b148b46bed4028e0c7bb698))
* **StatusDot:** Add StatusDotProvider to stop the pulse while nothing is live ([54590fc](https://github.com/stefgo/react-ui-components/commit/54590fce35cdc6520ee9706983fc3781a4788ce4))

## [4.2.1](https://github.com/stefgo/react-ui-components/compare/v4.2.0...v4.2.1) (2026-09-25)


### Bug Fixes

* **ActionButton:** Give the orange hover the neutral surface ([4ac0078](https://github.com/stefgo/react-ui-components/commit/4ac007838236d97b924b0f5efc2a9381139a2578))

# [4.2.0](https://github.com/stefgo/react-ui-components/compare/v4.1.1...v4.2.0) (2026-09-25)


### Features

* **EntityHeader:** add support for detail groups in EntityHeader component ([04e7520](https://github.com/stefgo/react-ui-components/commit/04e752054f2b4774846e514ba7a10d9bdf75ea4c))

## [4.1.1](https://github.com/stefgo/react-ui-components/compare/v4.1.0...v4.1.1) (2026-09-24)


### Bug Fixes

* **badge:** Raise the contrast of the badge tones ([14a4515](https://github.com/stefgo/react-ui-components/commit/14a4515524cfdffde78a93205021e1a082ca3480))

# [4.1.0](https://github.com/stefgo/react-ui-components/compare/v4.0.0...v4.1.0) (2026-09-18)


### Bug Fixes

* Place the copy button right after the value in DescriptionList ([c615836](https://github.com/stefgo/react-ui-components/commit/c61583635af4cfcf104b25e0e4f532a0d3134fdc))


### Features

* Add ConfirmProvider with useConfirm and alert ([69f24a6](https://github.com/stefgo/react-ui-components/commit/69f24a60ea6a0091f82cf020cdf29d1b3a5cf3bf))
* Add DescriptionList ([4fafa47](https://github.com/stefgo/react-ui-components/commit/4fafa472d7c5a0e6b557f3503a78a1da529782bd))
* Add EntityHeader with always and expanded details ([4786646](https://github.com/stefgo/react-ui-components/commit/4786646835ca8e5198569882dc965b22bf47cc46))

# [4.0.0](https://github.com/stefgo/react-ui-components/compare/v3.2.0...v4.0.0) (2026-09-17)


### Features

* Add tabs, and one way to persist view state ([46ab5c9](https://github.com/stefgo/react-ui-components/commit/46ab5c9b619d5a336198508b889e28dc7d8578e8))


### BREAKING CHANGES

* `sort.storageKey` and `viewMode.storageKey` are replaced by
`persist: { key, scope }`, which has no default scope -- the old behaviour is
`scope: "local"`. `readStoredSort` is now `reviveSort`, and a rejected value
returns undefined rather than the fallback, so `defaultValue` decides.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>

# [3.2.0](https://github.com/stefgo/react-ui-components/compare/v3.1.0...v3.2.0) (2026-09-16)


### Features

* Make sidebar badge dots easier to see in both themes ([4d33232](https://github.com/stefgo/react-ui-components/commit/4d33232a95842b537864c05d6b5a74ca40e52e23))

# [3.1.0](https://github.com/stefgo/react-ui-components/compare/v3.0.1...v3.1.0) (2026-09-16)


### Features

* Add badgeTone to sidebar items ([61dc6cb](https://github.com/stefgo/react-ui-components/commit/61dc6cb591489039ab2cfddeedf6e07e852c8014))
* Add searchActions slot to the DataMultiView search bar ([b287d52](https://github.com/stefgo/react-ui-components/commit/b287d52ab5e17223f2689ed739fc899f38930324))

## [3.0.1](https://github.com/stefgo/react-ui-components/compare/v3.0.0...v3.0.1) (2026-09-10)


### Bug Fixes

* Accept lucide-react 1.x as a peer dependency ([1f6e2d0](https://github.com/stefgo/react-ui-components/commit/1f6e2d0bd58f18be17dd4ac7cea8a8090b065dc6))

# [3.0.0](https://github.com/stefgo/react-ui-components/compare/v2.16.1...v3.0.0) (2026-09-09)


* feat(dashboard)!: Routing an den Consumer zurueckgeben ([8a9918f](https://github.com/stefgo/react-ui-components/commit/8a9918f9f5c22a2b74569338b518455d585de685))
* feat(data-views)!: neue Pagination-API, Pipeline in useDataView ([1ecee8e](https://github.com/stefgo/react-ui-components/commit/1ecee8ec25cd16bb75da2144738261dff08aa0d5))
* feat(data)!: Datenschicht-Interna nicht mehr exportieren ([6a2ea8c](https://github.com/stefgo/react-ui-components/commit/6a2ea8cf008ff0f3a2f2677a163e42b95f9ca0e1))
* feat(hooks)!: usePagination liefert nur noch den Seitenzustand ([7a8b9e3](https://github.com/stefgo/react-ui-components/commit/7a8b9e384a3e3626b3977226ffe5c10b5617a7b2))
* feat(pagination)!: hideOnSinglePage, pageSizeOptions, unbekannte Gesamtzahl, a11y ([7e37f45](https://github.com/stefgo/react-ui-components/commit/7e37f45e282df4c29f8f2580baf6dcb8e237293c))
* fix(api)!: jede Props-Schnittstelle exportieren ([b2dd537](https://github.com/stefgo/react-ui-components/commit/b2dd537ca500752366f062d94dba31017cc3d178))
* refactor(api)!: Icons, Groessen und className auf je eine Konvention ([ac2dcf4](https://github.com/stefgo/react-ui-components/commit/ac2dcf450f07399113971f2e49552d53fe4c6ee5))
* refactor(data-views)!: AbstractDataView-Klasse entfernen ([ee5f11a](https://github.com/stefgo/react-ui-components/commit/ee5f11a85d0d0769c5f28fc0ba393e592a2e6e62))
* refactor(multi-view)!: Suchfilter an die View durchreichen ([5d49a5c](https://github.com/stefgo/react-ui-components/commit/5d49a5cfc22aafe692777d8c9ce46de5780c1d43))
* refactor(multi-view)!: totes listDef-Prop entfernen ([d2f231e](https://github.com/stefgo/react-ui-components/commit/d2f231e267ec7063e2b1b3ab04e265d3a75b73df))
* refactor(state)!: eine Konvention fuer kontrollierten und unkontrollierten Zustand ([2460722](https://github.com/stefgo/react-ui-components/commit/2460722ba1c357e136d328c177581f1af635dcbb))
* refactor(tokens)!: ein Token pro Rolle statt zwei, plus Radien- und Motion-Skala ([8f680c8](https://github.com/stefgo/react-ui-components/commit/8f680c8fb9f767b60985d1d63451fa17e720185c)), closes [#f9fafb](https://github.com/stefgo/react-ui-components/issues/f9fafb)


### Bug Fixes

* **a11y:** Fokusring der letzten Zeile nicht mehr an der Card-Rundung beschnitten ([7a5ea32](https://github.com/stefgo/react-ui-components/commit/7a5ea327ce0319e42b8c5c7e2055960a7be1665d))
* **a11y:** Prevent focus stealing from closed ActionMenu and Dashboard on mount ([06277e8](https://github.com/stefgo/react-ui-components/commit/06277e80211f14e0a0a033d7c6a0ef9d82e889d4))
* **build:** main und module auf die tatsaechlich gebauten Dateien zeigen ([7ee38b9](https://github.com/stefgo/react-ui-components/commit/7ee38b9e6158d413649c521f15cb5f01990a4128))
* **Button:** Correct focus outline for secondary variant ([7d24627](https://github.com/stefgo/react-ui-components/commit/7d246275ffb01ad6fa5287d055288574c4a6b945))
* **data-table:** Aktionsspalte fuer Screenreader benennen ([6b3782a](https://github.com/stefgo/react-ui-components/commit/6b3782ab5f11201f273343dab43490839d89305f))
* **data-views:** Datenansichten per Tastatur bedienbar machen ([5dcaddf](https://github.com/stefgo/react-ui-components/commit/5dcaddf6c7390b5b90393858c0255a2c606ea7ec))
* **DataMultiView:** Improve focus visibility for toggle button ([213f232](https://github.com/stefgo/react-ui-components/commit/213f232a9b6b6b5eb025faa76760854d9ef7bc16))
* **file-browser:** Effekt meldet den Pfad ohne veralteten Callback ([84d463e](https://github.com/stefgo/react-ui-components/commit/84d463e08b941a3f48657ce940b4ff35f087341b))
* pin npm version to ensure compatibility between CI workflows ([c7a25ce](https://github.com/stefgo/react-ui-components/commit/c7a25ced8e0a0a2662887b0f23e8cfc937e65bf3))
* **radio:** required-Zustand ARIA-konform auszeichnen ([5a13e99](https://github.com/stefgo/react-ui-components/commit/5a13e99d139213abcf2c879e7203653998ced7d3))
* **tokens:** Farbliterale aus Preset und BottomNav entfernen ([702396e](https://github.com/stefgo/react-ui-components/commit/702396ef03d7098f3f23277fe448085e78cf60cc))
* **tree:** defaultExpanded auch fuer nachgeladene Daten ([7d489fc](https://github.com/stefgo/react-ui-components/commit/7d489fcc4f2ceec3293588aaf66071ce13c4465a))


### Code Refactoring

* **forms:** Label-, Hint- und Fehlerlogik in FormField zusammenfuehren ([91f435d](https://github.com/stefgo/react-ui-components/commit/91f435d551c4f248998b2079d6531f7efb2cc6d2))


### Features

* **a11y:** Fokusring als Konstanten, Button um Outline-Varianten ergänzt ([6b54b1a](https://github.com/stefgo/react-ui-components/commit/6b54b1a75cc09ad9362248290b4149a03e145b14))
* **a11y:** Tastatur- und Screenreader-Unterstuetzung, Tokens aus einer Quelle ([0a68009](https://github.com/stefgo/react-ui-components/commit/0a6800989819f05944588f469e0a38a48bad92c1))
* **card:** Padding-Prop statt eigener DataCard-Komponente ([e2fc57a](https://github.com/stefgo/react-ui-components/commit/e2fc57a0ad57528afa1599494912731638331bab))
* **data:** Pipeline fuer Filter, Sortierung und Paging ([80fab1a](https://github.com/stefgo/react-ui-components/commit/80fab1a42571af926ab859638b50ceabc4b8fa74))
* Modal, Toast, Tooltip, Checkbox, Radio, Switch und Textarea ([9dfba0c](https://github.com/stefgo/react-ui-components/commit/9dfba0cb30e02c9640ad5821154c4a58d68a2d58))
* **Modal:** Escape abschaltbar machen ([dee15cd](https://github.com/stefgo/react-ui-components/commit/dee15cdc8a5ca590eb9727ef82ae2f55c238b59e))
* **release:** add workflow for publishing package with checks and builds ([0cdb8b6](https://github.com/stefgo/react-ui-components/commit/0cdb8b651af453120464cfa9e5ce08e24ebd1282))
* **Wizard:** Mehrschrittige Abläufe als Stepper und Wizard ([3561435](https://github.com/stefgo/react-ui-components/commit/3561435b3ce2475e0c2df2949942679f17d711d3))


### BREAKING CHANGES

* DataViewFrame, SortIcon, useDataView sowie die reinen
Pipeline-, Sortier- und Tree-Funktionen (runDataPipeline, buildComparator,
nextSortColumns, readStoredSort, isSortable, flattenTree,
collectExpandableKeys) sind nicht mehr Teil der öffentlichen API.
Öffentlich bleiben die Views und die Prop-Typen aus data/types sowie
SortOptions, TreeExpansionOptions und TreeKey.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* Nur additiv fuer Konsumenten, aber die Typen sind ab jetzt
Teil der oeffentlichen Oberflaeche und koennen nicht mehr unbemerkt geaendert
werden.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* ActionMenu nimmt `anchor` (ein Rechteck) statt `position`
({x, y, top}); useActionMenu liefert entsprechend `menuState.anchor`.
ActionButton setzt kein `title` mehr – der sichtbare Hinweis kommt aus
einem echten Tooltip, der zugaengliche Name weiterhin aus aria-label.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* Collapsible nutzt value/defaultValue/onChange statt
expanded/initiallyExpanded/onExpandedChange. DataMultiView nutzt
search={{...}} und viewMode={{..., storageKey}} statt defaultSearchValue,
onSearchChange und viewModeStorageKey; treeTableDefaultExpanded heisst
treeExpanded={{ all }}. DataTable und DataTreeTable nutzen sort={{
defaultValue, storageKey }} statt defaultSort und sortStorageKey;
DataTreeTable zusaetzlich expanded={{...}} statt defaultExpanded.
useSortColumns und useTreeExpansion nehmen ihre Optionen entsprechend.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* **forms:** `InputClassNames.inputWrapper` und
`SelectClassNames.selectWrapper` heissen einheitlich `control`.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* `icon` erwartet die Komponente statt des Elements
(`icon={Save}` statt `icon={<Save size={16} />}`) bei Button, Input,
Sidebar, BottomNav, StatCard, Dashboard.mobileMore und MobileMoreSheet.
`ActionButton.size` ist 'sm' | 'md' | 'lg' statt einer Zahl.
`classNames.root` und `containerClassName` entfallen zugunsten von
`className`. `ActionMenuClassNames` und `DataActionClassNames.menu`
entfallen. `BadgeClassNames` entfaellt, da `root` sein einziger Slot war.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* Die -dark-Tokens und -Klassen entfallen ersatzlos. Wer
--ruic-bg-card-dark gesetzt hat, setzt jetzt --ruic-bg-card im .dark-Block; wer
bg-card-dark als Klasse nutzt, nutzt bg-card. Das Preset setzt darkMode selbst
auf "class". Badge variant "gray" heisst "neutral". --ruic-info-light entfaellt
zugunsten des Dark-Werts von --ruic-info-hover. Die Radien-Stufen sm bis xl
haben andere Werte als Tailwinds Standard.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* DashboardPage.content entfaellt - Seiteninhalte gehoeren in
die Routen des Consumers und werden Dashboard als children uebergeben. Die
Legacy-Props mobileMoreMenu und mobileMenuOverlay entfallen ersatzlos; Titel
und Icon des Mobile-Sheets kommen ueber die neue Prop mobileMore, die
Einordnung ueber nav.placement: 'mobile-more'. Passt keine Seite auf den
aktuellen Pfad, wird nichts mehr hervorgehoben statt auf die erste Seite
zurueckzufallen - Consumer brauchen eine eigene Catch-all-Route.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* DataMultiViewProps.listDef entfaellt. Die Feldkonfiguration
der Listenansicht steht in listColumns; der Typ DataListDef bleibt
unveraendert exportiert.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* usePagination hat eine neue Signatur und Rueckgabe.
usePagination(items, size) wird zu usePagination({ pageSize: size }) ohne
das Datenargument; currentItems, totalPages, totalItems, goToPage, nextPage
und prevPage entfallen. Die Zeilen kommen nicht mehr aus dem Hook, sondern
bleiben vollstaendig bei der View.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* Die Props von PaginationControls heissen wie im Rest der
neuen API -- currentPage -> page, itemsPerPage -> pageSize,
onItemsPerPageChange -> onPageSizeChange. Die Komponente blendet sich nicht
mehr automatisch bei bis zu 10 Eintraegen aus; wer das will, setzt
hideOnSinglePage.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* searchFilter wird nicht mehr auf die Daten angewandt, bevor
sie an die View gehen. Wer sich darauf verlassen hat, dass data bereits
gefiltert ankommt -- etwa in einem eigenen rowClassName oder onRowClick --
bekommt jetzt die ungefilterte Menge zu sehen. Extern gefilterte Aufrufer
(onSearchChange) sind nicht betroffen.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* Die pagination-Prop hat eine neue Form. currentPage,
totalPages, itemsPerPage, totalItems, onPageChange, onItemsPerPageChange,
sliceInternally und renderControls entfallen ersatzlos. data ist im
Client-Modus immer die Gesamtmenge, nicht mehr die aktuelle Seite. Die
Umstellung ist nicht stillschweigend moeglich: die alte und die neue Form
haben kein gemeinsames Pflichtfeld, TypeScript meldet jede Aufrufstelle.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
* AbstractDataView wird nicht mehr exportiert. Wer davon
abgeleitet hat, baut die View als Funktionskomponente mit useDataView und
DataViewFrame. Die Typen BaseDataViewProps und DataViewClassNames bleiben
unter demselben Namen importierbar.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>

## [2.16.1](https://github.com/stefgo/react-ui-components/compare/v2.16.0...v2.16.1) (2026-08-30)


### Bug Fixes

* **data-views:** vor dem Paginieren sortieren statt danach ([87dbe55](https://github.com/stefgo/react-ui-components/commit/87dbe55c7b1cfe9dd43b4a1149b15b086bb84ac8))

# [2.16.0](https://github.com/stefgo/react-ui-components/compare/v2.15.0...v2.16.0) (2026-04-07)


### Features

* support object label in DataTableActionMenuEntry ([1e88b63](https://github.com/stefgo/react-ui-components/commit/1e88b6319273b59eda186646010fb82334eaea3c))

# [2.15.0](https://github.com/stefgo/react-ui-components/compare/v2.14.0...v2.15.0) (2026-04-05)


### Bug Fixes

* only force list view on mobile when listColumns is defined ([7fcaff4](https://github.com/stefgo/react-ui-components/commit/7fcaff4a960d7604a3eb3e0f1d6943f9a17bebb7))


### Features

* add DashboardNavGroup for explicit sidebar grouping with optional titles ([80c3b73](https://github.com/stefgo/react-ui-components/commit/80c3b7324792063689dbfaa73bc178dfd87ec579))

# [2.14.0](https://github.com/stefgo/react-ui-components/compare/v2.13.1...v2.14.0) (2026-04-03)


### Features

* render PaginationControls in DataMultiView when pagination prop is set ([93667d8](https://github.com/stefgo/react-ui-components/commit/93667d819c9535c371622801384a235d6558f116))

## [2.13.1](https://github.com/stefgo/react-ui-components/compare/v2.13.0...v2.13.1) (2026-04-03)


### Bug Fixes

* normalize red color to ghost style, add error color for permanent red tint ([0bf35e3](https://github.com/stefgo/react-ui-components/commit/0bf35e33a247d6977b2a0be4c45710232ac17709))

# [2.13.0](https://github.com/stefgo/react-ui-components/compare/v2.12.1...v2.13.0) (2026-04-02)


### Features

* add defaultSearchValue prop and clear button to DataMultiView search ([adf73e0](https://github.com/stefgo/react-ui-components/commit/adf73e0ff1965d1559d210ff695ad8dbc33ca2a9))

## [2.12.1](https://github.com/stefgo/react-ui-components/compare/v2.12.0...v2.12.1) (2026-04-02)


### Bug Fixes

* remove whitespace-nowrap from DataTable td to allow text wrapping ([c169aff](https://github.com/stefgo/react-ui-components/commit/c169aff63e99414e44615b318716c0602da55a71))

# [2.12.0](https://github.com/stefgo/react-ui-components/compare/v2.11.2...v2.12.0) (2026-03-31)


### Features

* add usePagination hook ([97e0dcd](https://github.com/stefgo/react-ui-components/commit/97e0dcdb48278aef24f202c7c0978df14e55a0f1))

## [2.11.2](https://github.com/stefgo/react-ui-components/compare/v2.11.1...v2.11.2) (2026-03-30)


### Bug Fixes

* prevent layout shift when scrollbar appears/disappears ([1f2866c](https://github.com/stefgo/react-ui-components/commit/1f2866c8b9d5c450c4a5ce51b713e9e48cfac27c))

## [2.11.1](https://github.com/stefgo/react-ui-components/compare/v2.11.0...v2.11.1) (2026-03-29)


### Bug Fixes

* adjust column layout for responsive design in DataList component ([1712e00](https://github.com/stefgo/react-ui-components/commit/1712e00b803c1e25ebd9257b5195de44f22c1d16))

# [2.11.0](https://github.com/stefgo/react-ui-components/compare/v2.10.0...v2.11.0) (2026-03-29)


### Features

* add grow property to DataListColumnDef for flexible column sizing ([9505965](https://github.com/stefgo/react-ui-components/commit/95059655ee09e355f9bcb2d35bd2d89a6fe01e1a))

# [2.10.0](https://github.com/stefgo/react-ui-components/compare/v2.9.0...v2.10.0) (2026-03-29)


### Features

* add defaultSort prop to DataTreeTable for customizable sorting ([e39d1de](https://github.com/stefgo/react-ui-components/commit/e39d1de478a91219adb2699f5aa866a9a87c160b))

# [2.9.0](https://github.com/stefgo/react-ui-components/compare/v2.8.0...v2.9.0) (2026-03-29)


### Features

* enhance header styling in DataMultiView component for improved search visibility ([be98543](https://github.com/stefgo/react-ui-components/commit/be98543facbf6ffdc8e70489579c148cdd78dbcc))
* improve search bar styling in DataMultiView component ([b170caa](https://github.com/stefgo/react-ui-components/commit/b170caa6ae05139da77bccb1d0a19fa2abf6f4c8))

# [2.8.0](https://github.com/stefgo/react-ui-components/compare/v2.7.2...v2.8.0) (2026-03-29)


### Features

* add defaultSort prop to DataMultiView and DataTable components for enhanced sorting functionality ([86cc664](https://github.com/stefgo/react-ui-components/commit/86cc6648354e93ea8ca96f2ab544ab61f62aaaf4))
* add search functionality to DataMultiView component with customizable filter and placeholder ([8f55307](https://github.com/stefgo/react-ui-components/commit/8f55307f4eee7062d93c0cc04c8da9b203ab01f0))
* add sortStorageKey to DataTable and DataMultiView for persistent sorting state ([3e65b09](https://github.com/stefgo/react-ui-components/commit/3e65b09f5e4e4a77003f1aa71f3d28972d251e89))

## [2.7.2](https://github.com/stefgo/react-ui-components/compare/v2.7.1...v2.7.2) (2026-03-28)


### Bug Fixes

* update layout styles for DashboardLayout and Sidebar components; add custom scrollbar utility ([e80b5f1](https://github.com/stefgo/react-ui-components/commit/e80b5f11629fc2f3d7ec0a01f1cc2195292db6c7))

## [2.7.1](https://github.com/stefgo/react-ui-components/compare/v2.7.0...v2.7.1) (2026-03-28)


### Bug Fixes

* adjust view toggle condition to require more than one visible button ([a0cf924](https://github.com/stefgo/react-ui-components/commit/a0cf9242b310b5df79f150ab3ef7cc9ce1af41cd))

# [2.7.0](https://github.com/stefgo/react-ui-components/compare/v2.6.0...v2.7.0) (2026-03-25)


### Features

* add sorting functionality to DataTreeTable and improve view handling ([c5ff0cb](https://github.com/stefgo/react-ui-components/commit/c5ff0cb5c66afe1ae62e3360d2fc9b31404f1d9c))

# [2.6.0](https://github.com/stefgo/react-ui-components/compare/v2.5.0...v2.6.0) (2026-03-25)


### Features

* update DataMultiView to use tableDef for tree view logic and adjust view toggle buttons ([0c8e369](https://github.com/stefgo/react-ui-components/commit/0c8e369704454f53a70744bcefdc0e9fd89ff74f))

# [2.5.0](https://github.com/stefgo/react-ui-components/compare/v2.4.0...v2.5.0) (2026-03-25)


### Features

* add DataTreeTable component and export it from index ([ac846e4](https://github.com/stefgo/react-ui-components/commit/ac846e4ff780c2fb984a88500c7c18c0ef2dacd2))
* enhance DataMultiView with tree table view support and related props ([309d106](https://github.com/stefgo/react-ui-components/commit/309d1064e68194c7f77fe92e8b15098905f0e1c6))
* remove DataExtendedTable export from index ([4b24e9c](https://github.com/stefgo/react-ui-components/commit/4b24e9cf80edb87f8b812583d96e3d6952289f9e))

# [2.4.0](https://github.com/stefgo/react-ui-components/compare/v2.3.0...v2.4.0) (2026-03-24)


### Features

* add path matching logic and currentPath prop to Dashboard component ([5f56e4b](https://github.com/stefgo/react-ui-components/commit/5f56e4bd55c6f4b6ea7c7fa267fc0187c8fa5d66))
* implement sorting functionality in DataTable component ([9bffe18](https://github.com/stefgo/react-ui-components/commit/9bffe182152b46ca05335a45875eba03542049ac))

# [2.3.0](https://github.com/stefgo/react-ui-components/compare/v2.2.0...v2.3.0) (2026-03-23)


### Bug Fixes

* update disabled state styles for ActionButton component ([c9b3f74](https://github.com/stefgo/react-ui-components/commit/c9b3f74c57ec7496a945cdf0d7cc31773fa55414))


### Features

* implement DataExtendedTable component with expandable rows and custom rendering ([e45de31](https://github.com/stefgo/react-ui-components/commit/e45de31405546605a73bfd7c5fc623cf77ab9bd4))

# [2.2.0](https://github.com/stefgo/react-ui-components/compare/v2.1.1...v2.2.0) (2026-03-20)


### Features

* add LoginPage component and export it from index ([56bf918](https://github.com/stefgo/react-ui-components/commit/56bf9185b733ed83f25efb592f0e55903fa9ceb1))

## [2.1.1](https://github.com/stefgo/react-ui-components/compare/v2.1.0...v2.1.1) (2026-03-20)


### Bug Fixes

* update color definitions in Tailwind preset for improved consistency ([5ae4b82](https://github.com/stefgo/react-ui-components/commit/5ae4b823ce85a1032c2e167bc45c9cffe663b32d))

# [2.1.0](https://github.com/stefgo/react-ui-components/compare/v2.0.0...v2.1.0) (2026-03-18)


### Features

* update styling and theming across components ([41a61a0](https://github.com/stefgo/react-ui-components/commit/41a61a073f0be7ed883bf7c3f6a603e5ca636c75))

# [2.0.0](https://github.com/stefgo/react-ui-components/compare/v1.6.0...v2.0.0) (2026-03-14)


### Features

* trigger major ([833b35d](https://github.com/stefgo/react-ui-components/commit/833b35d8a32e2d5ee6e575094119f5bbc6da2e3d))


### BREAKING CHANGES

* force release

# [1.6.0](https://github.com/stefgo/react-ui-components/compare/v1.5.2...v1.6.0) (2026-03-10)


### Features

* Add custom Tailwind theme colors and shadow, and update input, select, and sidebar components to utilize them. ([2fa59b1](https://github.com/stefgo/react-ui-components/commit/2fa59b18e49d778cc1781c59eecc0a3a70cfd27f))

## [1.5.2](https://github.com/stefgo/react-ui-components/compare/v1.5.1...v1.5.2) (2026-03-10)


### Bug Fixes

* revert pre-built CSS, use content scanning for Tailwind classes ([c5c7355](https://github.com/stefgo/react-ui-components/commit/c5c7355f3172036b01d35763dfef335ecac32f3f))

## [1.5.1](https://github.com/stefgo/react-ui-components/compare/v1.5.0...v1.5.1) (2026-03-10)


### Bug Fixes

* Wrap Tailwind utilities in CSS layer to prevent cascade conflicts ([8a7da83](https://github.com/stefgo/react-ui-components/commit/8a7da8386a1a28f266ec64ff623882c2a83e6ef1))

# [1.5.0](https://github.com/stefgo/react-ui-components/compare/v1.4.1...v1.5.0) (2026-03-09)


### Features

* Pre-build Tailwind CSS into a distributable `styles.css` file and update build process to include PostCSS. ([5d9339a](https://github.com/stefgo/react-ui-components/commit/5d9339adef0eba788bb4225185b867f2367912d8))

## [1.4.1](https://github.com/stefgo/react-ui-components/compare/v1.4.0...v1.4.1) (2026-03-09)


### Bug Fixes

* re-publish package with correct tailwind-preset exports ([5680c28](https://github.com/stefgo/react-ui-components/commit/5680c28c093f3b005278b64c2187471bd6efa89f))

# [1.4.0](https://github.com/stefgo/react-ui-components/compare/v1.3.1...v1.4.0) (2026-03-09)


### Features

* Expose Tailwind CSS preset and add it as a peer dependency. ([221445a](https://github.com/stefgo/react-ui-components/commit/221445a90b8364b17488898c2ff2a07e01adcb6a))

## [1.3.1](https://github.com/stefgo/react-ui-components/compare/v1.3.0...v1.3.1) (2026-03-09)


### Bug Fixes

* export missing tailwind-preset.js file ([7e330f8](https://github.com/stefgo/react-ui-components/commit/7e330f8b835380d260dbe6b1319cdbec24ce4a8f))

# [1.3.0](https://github.com/stefgo/react-ui-components/compare/v1.2.0...v1.3.0) (2026-03-09)


### Features

* include tailwind-plugin.js in published package files ([0404325](https://github.com/stefgo/react-ui-components/commit/0404325a929eededc3eaf4c4f66ba01efed13848))
* provide Tailwind CSS plugin to automatically include library's dist files in content configuration. ([8f0e2c8](https://github.com/stefgo/react-ui-components/commit/8f0e2c82717d744d14ab7f27ddd618bfc7833463))

# [1.4.0](https://github.com/stefgo/react-ui-components/compare/v1.3.0...v1.4.0) (2026-03-09)


### Features

* include tailwind-plugin.js in published package files ([0404325](https://github.com/stefgo/react-ui-components/commit/0404325a929eededc3eaf4c4f66ba01efed13848))

# [1.3.0](https://github.com/stefgo/react-ui-components/compare/v1.2.0...v1.3.0) (2026-03-09)


### Features

* provide Tailwind CSS plugin to automatically include library's dist files in content configuration. ([8f0e2c8](https://github.com/stefgo/react-ui-components/commit/8f0e2c82717d744d14ab7f27ddd618bfc7833463))

# [1.2.0](https://github.com/stefgo/react-ui-components/compare/v1.1.0...v1.2.0) (2026-03-08)


### Features

* Introduce Dashboard components, replace AppHeader with DashboardHeader, and generalize icon prop types in ActionButton and DataAction. ([551748b](https://github.com/stefgo/react-ui-components/commit/551748bf5cde15d2a5058d0844e050f024e0e972))

# [1.1.0](https://github.com/stefgo/react-ui-components/compare/v1.0.1...v1.1.0) (2026-03-08)


### Features

* Add Badge, BottomNav, Collapsible, Sidebar, ThemeToggle, and AppHeader UI components. ([de1a688](https://github.com/stefgo/react-ui-components/commit/de1a6885261d09b9a172c4135d0674ca000f58b4))

## [1.0.1](https://github.com/stefgo/react-ui-components/compare/v1.0.0...v1.0.1) (2026-03-07)


### Bug Fixes

* trigger automated release to bypass 1.0.0 conflict ([f34af63](https://github.com/stefgo/react-ui-components/commit/f34af631567c8eaf76aca59b2c7158948dfe17cc))

# 1.0.0 (2026-03-07)


### Features

* implement semantic-release for automated versioning and publishing ([b73fd0d](https://github.com/stefgo/react-ui-components/commit/b73fd0d6fc2cf5a05c24d1160fa16779308119ca))
