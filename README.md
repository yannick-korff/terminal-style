# Terminal style

Terminal style is the shared style sheet of my Blazor web apps. It gives them the look of a terminal: monospace everywhere, no rounded corners, small spacing and only a few colors. The style sheet lies at a fixed address. A change is therefore made once and taken over by all apps the next time they are loaded, without a new build of the apps.

**Style sheet:** https://yannick-korff.github.io/terminal-style/v1/terminal.css<br>
**Sample page:** https://yannick-korff.github.io/terminal-style/

The style is used by [RF EMC Calc](https://github.com/yannick-korff/rf-emc-calc) and [PDF Merger](https://github.com/yannick-korff/pdf-merger).

In the following, the integration into an app, the classes and the variables are described. The last sections explain the rules for versions, contrast and caching and how a change is checked and published.

## Integration

The style sheet is linked in `wwwroot/index.html` of the app, before the own `app.css`:

```html
<link rel="stylesheet" href="https://yannick-korff.github.io/terminal-style/v1/terminal.css" />
<link rel="stylesheet" href="css/app.css" />
```

All shared rules lie in the cascade layer `terminal-style`. A rule of `app.css` outside any layer always wins over them, whatever its specificity. So an app can change a shared part with a simple selector, and the selectors of the shared style can change without breaking an app. `app.css` therefore stays outside any layer. It only holds the rules that no other app needs and uses the shared variables, for example `color: var(--accent)`.

Two rules apply to every app:

- **Font of fields:** `app.css` must not set `font` for `input` or `select` again. On touch screens, the shared style raises the font size of fields to 16 px, because iOS zooms into every smaller field. A later `font: inherit` would reset the size, and the page would zoom again.
- **No text-transform:** Titles, labels and table headings keep their case. `text-transform: uppercase` would change units, for example dBµV to DBµV.

The width of the page belongs to the app. Each app sets `max-width`, `margin` and the side padding for `.page-header`, its own content and `.page-footer`.

Without an internet connection, an app started locally has no shared style, because the style sheet is only loaded from GitHub Pages.

## Classes

Table 1 lists the classes of the shared style. The sample page shows each of them in the light and in the dark theme.

*Table 1: Classes of v1/terminal.css*

| Class | Element | Description |
|---|---|---|
| `.page-header` | `header` | Page header with the title. `h1` inside it gets the prompt `$ `. |
| `.title-row` | `div` | The title on the left, the link to the source code on the right. |
| `.source-link` | `a` with `svg` | Link to the source code as an icon. |
| `.subtitle` | `p` | Line below the title. |
| `.page-footer` | `footer` | Footer in the muted color. |
| `.card` | `section` | Card with a border. `h2` inside it gets the prefix `# `. |
| `.hint` | `p`, `span` | Explanation in a smaller, muted font. |
| `.input-row` | `div` | Row of labeled fields that wraps on a narrow screen. |
| `.input-row label` | `label` | Label above its field. |
| `label.wide` | `label` | Wider label for long entries in a select box. |
| `label.checkbox` | `label` | Check box with its text in one line. |
| `.button-row` | `div` | Row of buttons that wraps on a narrow screen. |
| `.button` | `button` | Normal button. |
| `.button.primary` | `button` | Main action of a card, in the accent color. |
| `.button.icon` | `button` | Narrow button with a single sign like ↑ or ↓. |
| `.button.small` | `button` | Smaller button in the muted color for secondary actions. |
| `.message` | `p` | Error message. |
| `.message.warning` | `p` | Warning. |
| `.message.info` | `p` | Normal message, for example after an action. |
| `.visually-hidden` | any | Text only for screen readers. |
| `.loading-progress`, `.loading-progress-text` | `svg`, `div` | Loading circle of Blazor from the project template. |
| `#blazor-error-ui` | `div` | Error bar of Blazor from the project template. |

Messages are usually shown with `role="status"`, so screen readers read them out. `.message` is used as the class name instead of `.status`, because `status` is already the ARIA role of the same element.

Inactive buttons are marked with `disabled` or with `aria-disabled="true"`. `aria-disabled` is used where the button has to keep the keyboard focus. A button with `aria-busy="true"` shows the busy cursor.

The style also sets the plain elements `body`, `input`, `select` and `input[type="checkbox"]`.

## Variables

The variables in Table 2 are the interface between the shared style and the apps. Their values change between the light and the dark theme. For printing, the light theme is used with a white background.

*Table 2: Variables of v1/terminal.css*

| Variable | Use |
|---|---|
| `--background` | Background of the page and of input fields |
| `--card` | Background of cards and buttons |
| `--text` | Normal text |
| `--muted` | Labels, hints and other secondary text |
| `--line` | Borders of cards and dividing lines |
| `--control-border` | Borders of input fields and buttons |
| `--accent` | Prompt signs, the main action, focus and normal messages |
| `--highlight` | Background of a marked row or entry |
| `--error` | Error messages |
| `--warning` | Warnings |
| `--mono` | The monospace font stack |

## Versions

GitHub Pages only serves one state of a repository. Versions are therefore folders like `v1/` and `v2/` and not tags or branches. The following rules apply:

- **Changes in v1:** Colors, fonts, spacing, new classes and bug fixes go directly into `v1/terminal.css`.
- **Breaking changes:** Only a breaking change gets a new folder `v2/`. A change is breaking if a class is renamed or removed, if the meaning of a class changes or if a variable is renamed or removed. The variables in Table 2 are the interface, so renaming or removing one of them always means v2.
- **Old versions:** `v1/` stays in place until no app uses it anymore.
- **Checking:** After every change of v1, the sample page and all apps are checked in the browser. No CI checks the look, and the bUnit tests of the apps only check class names.

## Contrast

Text has a contrast of at least 4.5:1 to its background, and the borders of input fields and buttons have at least 3:1 (WCAG AA). This applies to the light and to the dark theme.

After a change of a color, these values are checked again. The card "Contrast" on the sample page calculates the ratios from the current colors of both themes and marks every value that is too low. The four print colors for white paper are not part of this table.

## Caching

GitHub Pages lets the browser keep a file for about 10 minutes. Since `terminal.css` lies at a fixed address, a change reaches all users after up to 10 minutes.

The workflows of the apps add the commit to the address of their own `app.css`, for example `css/app.css?v=<commit>`, so a new deploy of an app is loaded at once. This only applies to `app.css` and not to the shared style.

## Development

The sample page consists of `index.html` with one example of every part and of the folder `sample/` with its layout and script. It reads the colors of both themes from `terminal.css`. Browsers do not allow this for files opened directly from the disk, so the page is opened through a local web server:

```powershell
py -m http.server 8040
```

The sample page is then found at http://localhost:8040/.

A change of the style is made in this order:

1. Change `v1/terminal.css` and check it on the local sample page, in the light and in the dark theme, at full width and at the width of a phone.
2. Push the change. GitHub Pages publishes it.
3. After up to 10 minutes, check all apps that use the style.

## Deployment

Every push to the branch main publishes the repository to GitHub Pages. There is nothing to build, so the files are uploaded as they are. Only hidden files and folders like `.git`, `.github` and `.gitignore` are left out.

The workflow is defined in `.github/workflows/pages.yml`. For the first deployment, GitHub Pages has to be enabled once in the repository under **Settings → Pages → Source: GitHub Actions**.

## License

The project is published under the MIT License (see [LICENSE](LICENSE)).
