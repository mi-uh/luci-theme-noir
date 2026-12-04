# luci-theme-noir

A **Noir** theme for the OpenWrt web interface (LuCI).
Charcoal and smoke, a single brass accent —
while the actual content (forms, tables) stays calm and easy to scan.

Built for **OpenWrt 24.10**, **25.12** and **snapshot** (ucode templates).

| Desktop | Mobile |
|---|---|
| ![Status overview](docs/screenshots/overview.png) | ![Mobile form](docs/screenshots/mobile.png) |
| ![Form & table](docs/screenshots/form.png) | ![Mobile navigation](docs/screenshots/mobile-drawer.png) |

![Login](docs/screenshots/login.png)

## Design

- **One brass accent** (`#c9a45c`), like a desk lamp in a smoky office, used sparingly: the primary action, the active navigation item and tab, focus rings
- **Atmosphere stays in the frame**: warm lamp light and cold smoke, film grain, lit edges on sidebar and topbar, a wet-asphalt reflection on the login. Cards are opaque, so the content stays clean
- **No theme branding**: the sidebar shows the router's hostname and OpenWrt version, the favicon is the standard OpenWrt logo (referenced from the Bootstrap theme, which the standard `luci` package installs; without Bootstrap the page simply has no favicon)
- **Poster type** (Bebas Neue) for page titles only; body text uses the system font
- **Status colours stay distinct from the accent**: errors lean coral, warnings orange, success green

## Features

- **Sidebar navigation** with icons and collapsible groups (open state is remembered), a breadcrumb in the top bar, and a drawer menu on mobile
- **Tables built for scanning**: the name column anchors each row, subtle zebra striping, row actions that don't compete with the data
- **Clean forms**: a two-column grid with clear labels, descriptions beneath the field, and invalid input shown in red
- **Sticky "Save & Apply" bar**, so the action is always within reach
- **A dedicated login page** with no JS modal
- **Dark-mode fixes** for realtime graphs, the statistics PNGs and firewall zone colours
- **LuCI 25.12 support**: name cells, sortable columns, filter and footer rows
- **Accessibility**: visible focus rings, secondary text with at least 4.5:1 contrast on page and card backgrounds (WCAG AA), a keyboard-friendly drawer (focus moves in and back, Escape closes it), breadcrumb as a labelled navigation landmark, `prefers-reduced-motion`, no iOS zoom on focus (16px form fields on phones)
- **Compatibility variables** (`--background-color-high` and friends) for third-party apps written against Bootstrap

## Installation

### Prebuilt package

Packages are built only for releases: pushing a tag `v*` makes GitHub Actions build them and attach
the 24.10 and 25.12 packages to the release (*Releases* on GitHub; snapshot builds are only kept as workflow artifacts).
The tag has to match the package version in the Makefile, e.g. `v0.1.0` or `v0.1.0-r1`, otherwise the build fails.
A test build without a release can be started by hand (*Actions → Build packages → Run workflow*).

```sh
# OpenWrt 24.10 (opkg)
opkg install luci-theme-noir_*.ipk

# OpenWrt 25.12 / snapshot (apk)
apk add --allow-untrusted luci-theme-noir-*.apk
```

The package is architecture-independent (`all`). Then clear your browser cache, or open LuCI once with Ctrl+Shift+R.

### As a feed in the SDK / buildroot

```sh
echo "src-git noir https://github.com/mi-uh/luci-theme-noir.git" >> feeds.conf
./scripts/feeds update noir
./scripts/feeds install luci-theme-noir
make menuconfig   # LuCI → 4. Themes → luci-theme-noir
make package/luci-theme-noir/compile V=s
```

### Quick test without a package (copy files)

```sh
ROUTER=root@192.168.1.1
scp -O -r luci-theme-noir/htdocs/luci-static/noir                   $ROUTER:/www/luci-static/
scp -O    luci-theme-noir/htdocs/luci-static/resources/menu-noir.js $ROUTER:/www/luci-static/resources/
scp -O -r luci-theme-noir/ucode/template/themes/noir                $ROUTER:/usr/share/ucode/luci/template/themes/
ssh $ROUTER 'uci set luci.themes.Noir=/luci-static/noir; uci set luci.main.mediaurlbase=/luci-static/noir; uci commit luci; rm -rf /tmp/luci-*'
```

## Activating / switching the theme

*System → System → Language and Style → Design: Noir*, or:

```sh
uci set luci.main.mediaurlbase=/luci-static/noir && uci commit luci
```

Uninstalling resets the theme to Bootstrap automatically (if Bootstrap is not installed, LuCI falls back to the next installed theme).

## Development

`docs/preview.html` reproduces the DOM that LuCI renders and loads the stylesheet directly.
You can work on the CSS without a router:

```
docs/preview.html              Status overview
docs/preview.html?page=form    Forms, tabs, table, Save bar
docs/preview.html?page=login   Login
docs/preview.html?drawer=1     open mobile drawer (combine with page=form)
```

### Structure

```
NOTICE, LICENSES/                             attribution for derived LuCI code (Apache-2.0)
docs/                                         preview page and screenshots
luci-theme-noir/
├── Makefile                                  LuCI package (luci.mk)
├── htdocs/luci-static/noir/cascade.css       complete stylesheet (tokens at the top)
├── htdocs/luci-static/noir/fonts/            Bebas Neue (Latin subset) + its licence
├── htdocs/luci-static/resources/menu-noir.js sidebar, breadcrumb, tabs, drawer
├── ucode/template/themes/noir/header.ut      app shell
├── ucode/template/themes/noir/footer.ut
├── ucode/template/themes/noir/sysauth.ut     login page
└── root/etc/uci-defaults/30_luci-theme-noir  registers & activates the theme
```

All colours, radii and spacing live as CSS variables in the `:root` block at the top of `cascade.css`.

The stylesheet ships unminified (`LUCI_MINIFY_CSS:=0` in the Makefile): LuCI's csstidy step
mangles the inline SVG data URIs and silently drops large parts of the CSS.

## License

The theme is licensed under MIT, see [LICENSE](LICENSE).

Parts of the navigation script, the templates and the stylesheet are modified from
[LuCI](https://github.com/openwrt/luci) and its Bootstrap theme, which are licensed under the
[Apache License 2.0](LICENSES/Apache-2.0.txt). Those parts remain under Apache-2.0;
[NOTICE](NOTICE) lists them together with the original copyright notices.

The bundled font **Bebas Neue** (Copyright 2019 The Bebas Neue Project Authors, designed by Ryoichi Tsunekawa / Dharma Type)
is licensed under the [SIL Open Font License 1.1](luci-theme-noir/htdocs/luci-static/noir/fonts/OFL-BebasNeue.txt).
It ships as a Latin subset in WOFF2 format.

OpenWrt and LuCI are names of the OpenWrt project; "Bebas Neue" is a trademark of Dharma Type.
This theme is an independent project and is not affiliated with or endorsed by OpenWrt.
