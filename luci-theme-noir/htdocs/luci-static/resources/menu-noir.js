'use strict';
'require baseclass';
'require ui';

/*
 * luci-theme-noir — navigation
 *
 * Renders the sidebar (collapsible categories), breadcrumb, tab menu and the
 * mobile drawer. Licensed under the MIT License.
 *
 * render(), renderModeMenu() and renderTabMenu() are modified from LuCI's
 * menu-bootstrap.js (luci-theme-bootstrap), Apache License 2.0 —
 * see NOTICE and LICENSES/Apache-2.0.txt.
 */

const STORAGE_KEY = 'noir.nav.open';

/* Minimal stroke icons (24x24). Unknown categories fall back to "dot". */
const ICONS = {
	status:     '<path d="M3 12h4l3 7 4-14 3 7h4"/>',
	system:     '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>',
	services:   '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
	network:    '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5V12M12 12l-5.5 4.8M12 12l5.5 4.8"/>',
	vpn:        '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
	nas:        '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01"/>',
	statistics: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
	docker:     '<path d="M3 13h18c-.5 4-4 7-9 7s-8-3-9-7z"/><path d="M6 13V10h3v3M9 13V10h3v3M12 13V10h3v3M9 10V7h3v3"/>',
	control:    '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
	modem:      '<path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01"/>',
	logout:     '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>',
	dot:        '<circle cx="12" cy="12" r="3"/>',
	chevron:    '<path d="M9 6l6 6-6 6"/>'
};

function icon(name) {
	const span = E('span', { 'class': 'noir-ico', 'aria-hidden': 'true' });
	span.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
		+ (ICONS[name] || ICONS.dot) + '</svg>';
	return span;
}

function loadOpenState() {
	try { return JSON.parse(window.localStorage.getItem(STORAGE_KEY)) || {}; }
	catch (e) { return {}; }
}

function saveOpenState(state) {
	try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
	catch (e) { /* storage unavailable — ignore */ }
}

return baseclass.extend({
	__init__() {
		this.openState = loadOpenState();
		this.bindDrawer();
		ui.menu.load().then(L.bind(this.render, this));
	},

	render(tree) {
		let node = tree;
		let url = '';

		this.renderModeMenu(tree);

		if (L.env.dispatchpath.length >= 3) {
			for (let i = 0; i < 3 && node; i++) {
				node = node.children[L.env.dispatchpath[i]];
				url = url + (url ? '/' : '') + L.env.dispatchpath[i];
			}

			if (node)
				this.renderTabMenu(node, url);
		}

		this.renderBreadcrumb(tree);
	},

	/* ---- mode menu (rarely more than one root, e.g. "admin") ---- */

	renderModeMenu(tree) {
		const ul = document.querySelector('#modemenu') || E('ul');
		const children = ui.menu.getChildren(tree);

		children.forEach((child, index) => {
			const isActive = L.env.requestpath.length
				? child.name === L.env.requestpath[0]
				: index === 0;

			ul.appendChild(E('li', { 'class': isActive ? 'active' : '' }, [
				E('a', { 'href': L.url(child.name) }, [ _(child.title) ])
			]));

			if (isActive)
				this.renderMainMenu(child, child.name);
		});

		if (ul.children.length > 1)
			ul.style.display = '';
	},

	/* ---- sidebar ---- */

	renderMainMenu(tree, url) {
		const nav = document.querySelector('#mainmenu');
		const list = E('ul', { 'class': 'noir-nav-list' });
		const children = ui.menu.getChildren(tree);

		children.forEach(child => {
			const childUrl = url + '/' + child.name;
			const isActive = (L.env.dispatchpath[1] == child.name);
			const subs = ui.menu.getChildren(child);

			/* Logout lives in the sidebar footer */
			if (child.name === 'logout' && !subs.length && document.querySelector('#noir-logout')) {
				document.querySelector('#noir-logout').appendChild(
					E('a', { 'class': 'noir-nav-link noir-logout', 'href': L.url(childUrl) }, [
						icon('logout'), E('span', { 'class': 'noir-nav-label' }, [ _(child.title) ])
					]));
				return;
			}

			if (!subs.length) {
				list.appendChild(E('li', { 'class': 'noir-nav-item' + (isActive ? ' active' : '') }, [
					E('a', {
						'class': 'noir-nav-link' + (isActive ? ' active' : ''),
						'href': L.url(childUrl),
						'aria-current': isActive ? 'page' : null
					}, [ icon(child.name), E('span', { 'class': 'noir-nav-label' }, [ _(child.title) ]) ])
				]));
				return;
			}

			const open = isActive || this.openState[child.name] === true;
			const sub = E('ul', { 'class': 'noir-subnav', 'id': 'noir-sub-' + child.name });

			subs.forEach(s => {
				const subActive = isActive && (L.env.dispatchpath[2] == s.name);

				sub.appendChild(E('li', {}, [
					E('a', {
						'class': 'noir-subnav-link' + (subActive ? ' active' : ''),
						'href': L.url(childUrl, s.name),
						'aria-current': subActive ? 'page' : null
					}, [ _(s.title) ])
				]));
			});

			const li = E('li', { 'class': 'noir-nav-item noir-nav-group' + (open ? ' open' : '') + (isActive ? ' active' : '') }, [
				E('button', {
					'type': 'button',
					'class': 'noir-nav-link',
					'aria-expanded': open ? 'true' : 'false',
					'aria-controls': 'noir-sub-' + child.name,
					'click': ev => this.handleGroupToggle(ev, child.name)
				}, [
					icon(child.name),
					E('span', { 'class': 'noir-nav-label' }, [ _(child.title) ]),
					E('span', { 'class': 'noir-nav-chevron' }, [ icon('chevron') ])
				]),
				sub
			]);

			list.appendChild(li);
		});

		nav.appendChild(list);
	},

	handleGroupToggle(ev, name) {
		const btn = ev.currentTarget;
		const li = btn.parentNode;
		const open = !li.classList.contains('open');

		li.classList.toggle('open', open);
		btn.setAttribute('aria-expanded', open ? 'true' : 'false');

		this.openState[name] = open;
		saveOpenState(this.openState);
	},

	/* ---- breadcrumb ---- */

	renderBreadcrumb(tree) {
		const ol = document.querySelector('#noir-breadcrumb');
		const path = L.env.dispatchpath || [];
		let node = tree;
		let url = '';
		const crumbs = [];

		/* skip the mode level ("admin"), show category › page › tab */
		for (let i = 0; i < path.length && node && node.children; i++) {
			node = node.children[path[i]];
			url = url + (url ? '/' : '') + path[i];

			if (!node || i === 0 || !node.title)
				continue;

			crumbs.push({ title: _(node.title), url: url });
		}

		crumbs.forEach((c, i) => {
			const last = (i === crumbs.length - 1);

			ol.appendChild(E('li', { 'class': last ? 'active' : '' }, [
				last ? E('span', { 'aria-current': 'page' }, [ c.title ])
				     : E('a', { 'href': L.url(c.url) }, [ c.title ])
			]));
		});
	},

	/* ---- page tabs (3rd+ menu level) ---- */

	renderTabMenu(tree, url, level) {
		const container = document.querySelector('#tabmenu');
		const ul = E('ul', { 'class': 'tabs' });
		const children = ui.menu.getChildren(tree);
		let activeNode = null;

		children.forEach(child => {
			const isActive = (L.env.dispatchpath[3 + (level || 0)] == child.name);
			const className = 'tabmenu-item-%s %s'.format(child.name, isActive ? 'active' : '');

			ul.appendChild(E('li', { 'class': className }, [
				E('a', { 'href': L.url(url, child.name), 'aria-current': isActive ? 'page' : null }, [ _(child.title) ])
			]));

			if (isActive)
				activeNode = child;
		});

		if (ul.children.length == 0)
			return E([]);

		container.appendChild(ul);
		container.style.display = '';

		if (activeNode)
			this.renderTabMenu(activeNode, url + '/' + activeNode.name, (level || 0) + 1);

		return ul;
	},

	/* ---- mobile drawer ---- */

	bindDrawer() {
		const toggle = document.querySelector('#noir-menu-toggle');
		const backdrop = document.querySelector('#noir-backdrop');

		if (!toggle || !backdrop)
			return;

		const sidebar = document.querySelector('#noir-sidebar');
		const isOpen = () => document.body.classList.contains('noir-drawer-open');

		/* WAI-ARIA APG (dialog pattern): focus moves into the drawer when it
		   opens and back to the toggle when it is closed by the user */
		const setOpen = (open, moveFocus) => {
			document.body.classList.toggle('noir-drawer-open', open);
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');

			if (!moveFocus || !sidebar)
				return;

			if (open) {
				const target = sidebar.querySelector('.noir-subnav-link.active, .noir-nav-item.active > .noir-nav-link, a[href], button');
				if (target)
					target.focus({ preventScroll: true });
			}
			else if (sidebar.contains(document.activeElement)) {
				toggle.focus();
			}
		};

		toggle.addEventListener('click', () => setOpen(!isOpen(), true));

		backdrop.addEventListener('click', () => setOpen(false, true));

		document.addEventListener('keydown', (ev) => {
			if (ev.key === 'Escape' && isOpen())
				setOpen(false, true);
		});

		window.matchMedia('(min-width: 961px)').addEventListener('change', (mq) => {
			if (mq.matches)
				setOpen(false);
		});
	}
});
