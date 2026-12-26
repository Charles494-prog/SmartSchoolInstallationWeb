/* E-Skwela site: translations, data-driven sections, OS detection, copy buttons. No libraries. */
(() => {
    'use strict';

    const LANGS = ['en', 'tl'];
    const state = { lang: 'en', dict: {}, cache: {}, data: {}, device: null };

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
    const t = (key, vars = {}) => {
        const s = state.dict[key];
        if (s === undefined) { console.warn('[i18n] missing key:', key, 'in', state.lang); return key; }
        return s.replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? '');
    };
    const pick = (obj) => (obj && typeof obj === 'object' ? (obj[state.lang] ?? obj.en ?? '') : (obj ?? ''));
    const isTodo = (v) => typeof v === 'string' && v.includes('[TODO');
    const el = (tag, attrs = {}, ...children) => {
        const n = document.createElement(tag);
        for (const [k, v] of Object.entries(attrs)) {
            if (v === null || v === undefined || v === false) continue;
            if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v; else n.setAttribute(k, v);
        }
        for (const c of children.flat()) if (c !== null && c !== undefined) n.append(c);
        return n;
    };
    const svg = (path, size = 24) => {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('width', size); s.setAttribute('height', size);
        s.innerHTML = path; return s;
    };

    async function getJSON(url) {
        const r = await fetch(url, { cache: 'no-cache' });
        if (!r.ok) throw new Error(url + ' ' + r.status);
        return r.json();
    }

    // ---------- language ----------
    function initialLang() {
        const saved = localStorage.getItem('lang');
        if (LANGS.includes(saved)) return saved;
        const nav = (navigator.languages || [navigator.language || 'en']).map((l) => l.toLowerCase());
        return nav.some((l) => l.startsWith('tl') || l.startsWith('fil')) ? 'tl' : 'en';
    }

    async function setLang(lang) {
        state.lang = lang;
        state.dict = state.cache[lang] || (state.cache[lang] = await getJSON(`i18n/${lang}.json`));
        localStorage.setItem('lang', lang);
        document.documentElement.lang = lang === 'tl' ? 'tl' : 'en';
        document.title = t('meta.title');
        $('meta[name="description"]').setAttribute('content', t('meta.description'));
        $$('[data-i18n]').forEach((n) => { n.textContent = t(n.dataset.i18n); });
        $$('[data-i18n-attr]').forEach((n) => n.dataset.i18nAttr.split(';').forEach((pair) => {
            const [attr, key] = pair.split(':'); n.setAttribute(attr.trim(), t(key.trim()));
        }));
        $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
        renderAll();
        document.dispatchEvent(new CustomEvent('ss:rendered'));
    }

    // ---------- sections built from data files ----------
    function renderStats() {
        const grid = $('#stat-grid'); if (!grid || !state.data.stats) return;
        grid.replaceChildren(...state.data.stats.stats.map((s) => {
            const figure = s.figure_key ? t(s.figure_key) : s.figure;
            const todo = !s.no_source_needed && (isTodo(figure) || !s.source_url);
            const partial = todo && !isTodo(figure); // figure known, link still missing
            return el('div', { class: 'stat' + (todo && !partial ? ' todo' : '') },
                el('div', { class: 'stat-figure', text: figure }),
                el('div', { class: 'stat-label', text: t(s.key) }),
                s.no_source_needed ? null
                : partial ? el('div', { class: 'stat-source', text: `${t('problem.source')}: ${s.source_name}` })
                : todo ? el('div', { class: 'todo-hint', text: t('problem.todo_hint') })
                    : el('div', { class: 'stat-source' }, t('problem.source') + ': ', el('a', { href: s.source_url, target: '_blank', rel: 'noopener', text: s.source_name || s.source_url })));
        }));
    }

    function renderEvidence() {
        const grid = $('#evidence-grid'); if (!grid || !state.data.evidence) return;
        grid.replaceChildren(...state.data.evidence.entries.map((e) => {
            if (isTodo(e.headline) && !e.summary_en.replace(/\[TODO[^\]]*\]/g, '').trim()) {
                return el('div', { class: 'evidence placeholder' },
                    svg('<path d="M12 5v14M5 12h14" stroke-linecap="round"/>', 36),
                    el('strong', { text: t('evidence.add_title') }),
                    el('span', { text: t('evidence.add_text') }));
            }
            const img = e.image && e.image.startsWith('assets/evidence/')
                ? el('figure', {}, el('img', { src: e.image, alt: e['image_alt_' + state.lang] || e.image_alt_en || '', loading: 'lazy', width: e.width || 1200, height: e.height || 800 }),
                    el('figcaption', { text: e.outlet }))
                : null;
            if (img) img.querySelector('img').addEventListener('error', () => img.remove());
            return el('article', { class: 'evidence' },
                el('span', { class: 'type', text: t(e.type === 'official-document' ? 'evidence.type_doc' : 'evidence.type_article') }),
                el('div', { class: 'meta', text: [e.outlet, e.date].filter(Boolean).join(' · ') }),
                el('h3', { text: e.headline.replace(/\[TODO[^\]]*\]\s*/g, '') }),
                img,
                el('p', { text: e['summary_' + state.lang] || e.summary_en }),
                e.url ? el('a', { class: 'read', href: e.url, target: '_blank', rel: 'noopener' }, t('evidence.read') + ' ', el('span', { class: 'sr-hint', text: t('evidence.new_tab') }))
                    : el('span', { class: 'todo-inline', text: t('evidence.add_link') }));
        }));
    }

    function renderPhotos() {
        const grid = $('#photo-grid'); if (!grid || !state.data.photos) return; // section removed from the page
        const valid = state.data.photos.photos.filter((p) => {
            if (!p.credit || !p.license) { console.warn('[photos] skipped – missing credit or license:', p.file); return false; }
            return !p.file.includes('placeholder');
        });
        $('#photos').hidden = valid.length === 0; // hide the gallery until real photos are added
        grid.replaceChildren(...valid.map((p) => {
            const fig = el('figure', { class: 'photo' },
                el('img', { src: p.file, alt: p['alt_' + state.lang] || p.alt_en, loading: 'lazy', decoding: 'async', width: p.width || 1200, height: p.height || 800 }),
                el('figcaption', {}, p['caption_' + state.lang] || p.caption_en,
                    el('span', { class: 'credit' },
                        `${t('photos.credit')}: ${p.credit} · ${t('photos.license')}: ${p.license}`,
                        p.source_url ? el('span', {}, ' · ', el('a', { href: p.source_url, target: '_blank', rel: 'noopener', text: t('photos.source') })) : null)));
            fig.querySelector('img').addEventListener('error', (ev) => { ev.target.replaceWith(el('div', { class: 'shot', text: p['alt_' + state.lang] || p.alt_en })); });
            return fig;
        }));
    }

    function detectDevice() {
        const ua = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || '').toLowerCase();
        const full = navigator.userAgent.toLowerCase();
        if (full.includes('android')) return 'android';
        if (/iphone|ipad|ipod/.test(full) || (ua.includes('mac') && navigator.maxTouchPoints > 1)) return 'ios';
        if (ua.includes('win')) return 'windows';
        if (ua.includes('mac')) return 'mac';
        if (ua.includes('linux') || ua.includes('x11')) return 'linux';
        return null;
    }

    const fileInfo = (p) => {
        const r = state.data.release;
        const size = p && p.size_mb ? `${p.size_mb} MB` : null;
        return r && !isTodo(r.version) ? t('hero.file_info', { version: r.version, size: size || '' }).replace(/ · $/, '') : '';
    };
    const platformRelease = (id) => state.data.release?.platforms.find((p) => p.id === id);
    const linuxCommand = () => state.data.install?.advanced.linux_command || '';
    const codeBlock = (cmd) => el('div', { class: 'code' }, el('pre', {}, el('code', { text: cmd })), el('button', { type: 'button', class: 'copy', text: t('install.copy') }));

    const DOWNLOADS = {
        windows: { label: 'hero.download_windows', pending: 'hero.installer_note', about: 'download.file_name' },
        android: { label: 'phone.download_android', pending: 'phone.apk_pending', from: 'phone.apk_from' },
    };
    function downloadButton(id, place) {
        const { label, pending, about, from } = DOWNLOADS[id];
        const p = platformRelease(id); const ready = Boolean(p?.url) && !isTodo(p.url);
        const icon = svg('<path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16"/>', 22);
        const size = place === 'download' ? '' : ' btn-big';
        const noteId = `dl-note-${id}-${place}`;
        const soon = state.data.release ? ` – ${t('hero.coming_soon')}` : '';
        const note = ready ? [fileInfo(p), from && t(from), about && place === 'hero' && p.file].filter(Boolean).join(' · ') : t(state.data.release ? pending : 'download.load_failed');
        return el('div', { class: 'dl-main' },
            ready ? el('a', { class: 'btn btn-primary' + size, href: p.url, rel: 'noopener', 'aria-describedby': noteId }, icon, el('span', { text: t(label) }))
                : el('button', { class: 'btn btn-primary btn-disabled' + size, type: 'button', disabled: '', 'aria-describedby': noteId }, icon, el('span', { text: t(label) + soon })),
            el('p', { class: 'dl-note', id: noteId, text: note }),
            ready && about && place !== 'hero' ? el('p', { class: 'dl-note', text: t(about) }) : null);
    }

    function renderHero() {
        const box = $('#hero-download'); if (!box) return;
        const phoneLink = $('#hero-phone');
        const schoolPc = () => el('a', { href: '#download', class: 'small-link hero-school-pc', text: t('hero.school_pc') });
        phoneLink.hidden = state.device === 'ios';
        if (state.device === 'android') {
            phoneLink.href = '#phone-android'; phoneLink.textContent = t('hero.phone_steps');
            box.replaceChildren(downloadButton('android', 'hero'), schoolPc());
        } else if (state.device === 'ios') {
            box.replaceChildren(el('a', { class: 'btn btn-primary btn-big', href: '#phone-iphone', text: t('hero.iphone_steps') }), schoolPc());
        } else if (state.device === 'linux' || state.device === 'mac') {
            box.replaceChildren(el('div', { class: 'hero-linux' },
                el('p', { class: 'hero-linux-title', text: t('hero.linux_title') }),
                codeBlock(linuxCommand()),
                el('p', { class: 'dl-note', text: t('hero.linux_note') }),
                el('a', { href: '#download', class: 'small-link', text: t('hero.windows_too') })));
        } else {
            box.replaceChildren(downloadButton('windows', 'hero'));
        }
    }

    function renderPhone() {
        const a = platformRelease('android');
        $('#phone-android-download').replaceChildren(downloadButton('android', 'phone'),
            ...(a?.url && a.sha256 && !isTodo(a.sha256) ? [el('p', { class: 'ph-sha', text: `${t('download.sha')}: ${a.sha256}` })] : []));
    }

    // Windows 11 "set Wi-Fi to Private" walkthrough, drawn in HTML/CSS (no screenshots, no logos).
    // The pictures are aria-hidden; each pane's caption is the real, readable instruction.
    function winMock() {
        const esc = (k) => t(k).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        const I = {
            gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
            wifi: '<path d="M5 12.5a10 10 0 0 1 14 0M2 9a15 15 0 0 1 20 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
            home: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>', sys: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8"/>',
            bt: '<path d="M7 7l10 10-5 4V3l5 4L7 17"/>', apps: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
            user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
            eth: '<rect x="5" y="6" width="14" height="10" rx="1"/><path d="M9 16v3h6v-3M9 10v2M12 10v2M15 10v2"/>', shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
            chev: '<path d="M9 6l6 6-6 6"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>', start: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 4v16M4 12h16"/>',
        };
        const ic = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
        const call = `<span class="wm-call"><b>1</b>${esc('win.click')}</span>`;
        const nav = () => `<ul class="wm-nav">${[['home', 'nav_home'], ['sys', 'nav_system'], ['bt', 'nav_bt'], ['wifi', 'nav_net'], ['apps', 'nav_apps'], ['user', 'nav_acc']]
            .map(([i, k]) => `<li class="${k === 'nav_net' ? 'on' : ''}">${ic(i)}<span>${esc('win.' + k)}</span></li>`).join('')}</ul>`;
        const win = (main) => `<div class="wm-win"><div class="wm-bar"><span>${ic('gear')}${esc('win.settings')}</span><i></i><i></i><i></i></div><div class="wm-body">${nav()}<div class="wm-main">${main}</div></div></div>`;
        const panes = [
            `<div class="wm-desk"><div class="wm-dialog"><p class="wm-dtitle">${esc('win.ask_title')}</p><p>${esc('win.ask_text')}</p>
                <div class="wm-btns"><span class="wm-btn wm-pri wm-hl">${esc('win.yes')}${call}</span><span class="wm-btn">${esc('win.no')}</span></div></div></div>`,
            `<div class="wm-desk"><div class="wm-start"><div class="wm-search">${ic('search')}${esc('win.search')}</div><p class="wm-pin">${esc('win.pinned')}</p>
                <div class="wm-apps"><span><i>${ic('globe')}</i></span><span><i>${ic('apps')}</i></span><span class="wm-hl"><i>${ic('gear')}</i>${esc('win.settings')}${call}</span><span><i>${ic('user')}</i></span></div></div>
                <div class="wm-task"><span>${ic('start')}</span></div></div>`,
            win(`<p class="wm-h">${esc('win.nav_net')}</p>
                <div class="wm-row wm-hl">${ic('wifi')}<span>${esc('win.wifi')}</span>${ic('chev')}${call}</div>
                <div class="wm-row">${ic('eth')}<span>${esc('win.ethernet')}</span>${ic('chev')}</div><div class="wm-row">${ic('shield')}<span>${esc('win.vpn')}</span>${ic('chev')}</div>`),
            win(`<p class="wm-h"><span class="wm-crumb">${esc('win.nav_net')} ›</span> ${esc('win.wifi')}</p>
                <div class="wm-row wm-hl">${ic('wifi')}<span><b>School-WiFi</b><small>${esc('win.connected')}</small></span><em>${esc('win.props')}</em>${ic('chev')}${call}</div>`),
            win(`<p class="wm-h"><span class="wm-crumb">${esc('win.wifi')} ›</span> School-WiFi</p>
                <div class="wm-card"><p class="wm-sub">${esc('win.profile')}</p>
                <div class="wm-radio"><i></i><span><b>${esc('win.public')}</b><small>${esc('win.public_x')}</small></span></div>
                <div class="wm-radio on wm-hl"><i></i><span><b>${esc('win.private')}</b><small>${esc('win.private_x')}</small></span>${call}</div></div>`),
        ];
        const letter = (i) => (i ? String.fromCharCode(96 + i) : '!');
        const root = el('div', { class: 'wm', role: 'group', 'aria-label': t('win.title') });
        root.innerHTML = `<p class="wm-title">${esc('win.title')}</p><p class="wm-intro">${esc('win.intro')}</p>
            <div class="wm-tabs" role="group" aria-label="${esc('win.tabs')}">${panes.map((_, i) => `<button type="button" data-wm="${i}"${i ? '' : ' aria-current="step"'}><b>${letter(i)}</b><span>${esc('win.s' + i)}</span></button>`).join('')}</div>
            <div class="wm-panes" aria-live="polite">${panes.map((p, i) => `<figure class="wm-pane"${i ? ' hidden' : ''}><div class="wm-pic" aria-hidden="true">${p}</div><figcaption><b>${letter(i)}</b> ${esc('win.c' + i)}</figcaption></figure>`).join('')}</div>`;
        root.addEventListener('click', (e) => {
            const b = e.target.closest('[data-wm]'); if (!b) return;
            const k = +b.dataset.wm;
            $$('[data-wm]', root).forEach((x, i) => (i === k ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current')));
            $$('.wm-pane', root).forEach((p, i) => { p.hidden = i !== k; });
        });
        return root;
    }

    function renderInstall() {
        const d = state.data.install; if (!d) return;
        $('#before-list').replaceChildren(...d.before.items.map((i) => el('li', { text: pick(i) })));
        $('#install-time').textContent = `${t('install.time_label')} ${pick(d.before.time)}`;
        const help = (mode) => el('div', { class: 'mode-help' },
            el('h5', { text: pick(mode.name) }),
            el('p', { class: 'mh-label', text: t('install.good_for') }), el('ul', { class: 'ticks' }, ...mode.good.map((x) => el('li', { text: pick(x) }))),
            el('p', { class: 'mh-label', text: t('install.keep_in_mind') }), el('ul', { class: 'dashes' }, ...mode.keep.map((x) => el('li', { text: pick(x) }))));
        const stepItem = (s) => el('li', {},
            el('div', {},
                el('h4', { text: pick(s.title) }),
                el('p', { text: pick(s.text) }),
                s.choose_help ? el('p', { class: 'see-compare' }, el('a', { href: '#compare', text: t('install.see_compare') })) : null,
                s.choose_help ? el('details', { class: 'not-sure' }, el('summary', { text: t('install.not_sure') }),
                    el('div', { class: 'mode-help-grid' }, help(d.choose_help.lan), help(d.choose_help.online))) : null,
                s.command ? codeBlock(s.command) : null,
                s.mock === 'win-private' ? winMock() : null,
                s.screenshot === undefined ? null : (s.screenshot
                    ? el('div', { class: 'shot' }, el('img', { src: s.screenshot, alt: pick(s.title), loading: 'lazy', width: 1200, height: s.screenshot_height || 750 }))
                    : el('div', { class: 'shot', text: t('install.screenshot') }))));
        $('#steps').replaceChildren(...d.steps.map(stepItem));
        $('#linux-cmd').textContent = linuxCommand();
        $('#hosted-steps').replaceChildren(...d.advanced.hosted_steps.map(stepItem));
        $('#trouble').replaceChildren(...d.troubleshooting.map((x) => el('details', {}, el('summary', { text: pick(x.q) }), el('p', { text: pick(x.a) }))));
    }

    function renderDownloads() {
        const r = state.data.release;
        $('#release-line').hidden = !r;
        $('#release-version').textContent = r?.version ?? '';
        $('#release-date').textContent = r?.date ?? '';
        const w = platformRelease('windows');
        $('#download-grid').replaceChildren(
            el('div', { class: 'dl dl-single' },
                el('div', { class: 'dl-name', text: 'Windows · SmartSchool-Setup.exe' }),
                downloadButton('windows', 'download'),
                w && w.sha256 ? el('div', { class: 'dl-meta', text: `${t('download.sha')}: ${w.sha256}` }) : null),
            el('p', { class: 'dl-other' }, el('a', { href: '#phone', text: t('hero.phone_link') })),
            el('p', { class: 'dl-other' }, el('a', { href: '#advanced', text: t('download.other') })));
    }

    function renderHosting() {
        const h = state.data.hosting; if (!h || !$('#hosting-rows')) return;
        $('#hosting-rows').replaceChildren(...h.tiers.map((r) => el('tr', {},
            el('th', { scope: 'row', text: pick(r.size) }),
            el('td', {}, el('span', { class: 'pill' + (r.mode === 'online' ? ' pill-online' : ''), text: t('host.' + r.mode) })),
            el('td', { text: pick(r.server) }), el('td', { text: pick(r.database) }), el('td', { text: pick(r.backup) }))));
        $('#hosting-guides').replaceChildren(...(h.guides || []).map((g) => el('details', {},
            el('summary', {}, pick(g.name) + ' ', el('span', { class: 'pill' + (g.status === 'ok' ? ' pill-online' : ''), text: t(g.status === 'ok' ? 'host.supported' : 'host.not_supported') })),
            el('div', { class: 'guide-body' },
                el('ol', { class: 'steps' }, ...g.steps.map((s) => el('li', {}, el('div', {}, el('h4', { text: pick(s.t) }), el('p', { text: pick(s.x) }), s.command ? codeBlock(s.command) : null)))),
                g.note ? el('p', { class: 'dl-note', text: pick(g.note) }) : null))));
        $('#hosting-ask').replaceChildren(...h.ask.map((a) => el('li', { text: pick(a) })));
    }

    function renderContact() {
        const c = state.data.release?.contact; const b = $('#contact-btn'); if (!b) return;
        if (!c || !c.url || isTodo(c.url)) { b.removeAttribute('href'); b.setAttribute('aria-disabled', 'true'); b.classList.add('btn-disabled'); b.title = c?.url || ''; }
        else { b.href = c.url; b.removeAttribute('aria-disabled'); b.classList.remove('btn-disabled'); if (c.url.startsWith('http')) { b.target = '_blank'; b.rel = 'noopener'; }
            let info = $('#contact-info'); if (!info) { info = el('p', { id: 'contact-info', class: 'dl-note' }); b.after(info); }
            info.replaceChildren(el('a', { href: `mailto:${c.email}`, text: c.email }), document.createTextNode(` · ${t('install.help_phone')}: `), el('a', { href: `tel:${c.phone}`, text: c.phone })); }
    }

    function renderAll() { renderContact(); renderHosting(); renderHero(); renderStats(); renderEvidence(); renderPhotos(); renderInstall(); renderDownloads(); renderPhone(); }

    // ---------- copy buttons (event delegation, works for rendered steps too) ----------
    const toast = (msg) => { const n = $('#toast'); n.textContent = msg; n.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => n.classList.remove('show'), 1800); };
    document.addEventListener('click', async (e) => {
        const b = e.target.closest('.copy'); if (!b) return;
        const code = b.previousElementSibling?.querySelector('code');
        const text = code?.dataset.full || b.previousElementSibling?.innerText || '';
        try { await navigator.clipboard.writeText(text); b.textContent = t('install.copied'); b.classList.remove('copied'); void b.offsetWidth; b.classList.add('copied'); toast(t('install.copied')); }
        catch { toast(t('install.copy_failed')); }
        setTimeout(() => { b.textContent = t('install.copy'); b.classList.remove('copied'); }, 1800);
    });
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); });

    // ---------- start ----------
    async function start() {
        state.device = detectDevice() || 'windows';
        document.addEventListener('click', (e) => { if (e.target.closest('a[href="#advanced"]')) $('#advanced').open = true; });
        const files = { stats: 'data/stats.json', evidence: 'data/evidence.json', photos: 'data/photos.json', install: 'data/install-steps.json', release: 'data/release.json', hosting: 'data/hosting.json' };
        await Promise.all(Object.entries(files).map(async ([k, url]) => {
            try { state.data[k] = await getJSON(url); } catch (err) { console.error('[data] could not load', url, err); }
        }));
        await setLang(initialLang());
        await goToLinkedSection();
    }
    async function goToLinkedSection() {
        const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
        if (!target) return;
        const follow = new ResizeObserver(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
        const stop = () => follow.disconnect();
        ['wheel', 'touchstart', 'keydown', 'pointerdown', 'hashchange'].forEach((name) => addEventListener(name, stop, { once: true, passive: true }));
        follow.observe(document.body);
        await document.fonts.ready;
        if (document.readyState !== 'complete') await new Promise((done) => { addEventListener('load', done, { once: true }); });
        setTimeout(stop, 5000);
    }
    start().catch((err) => console.error(err));
})();

/* What's new: filter tabs */
(() => {
    const tabs = document.querySelectorAll('.nw-tabs [data-filter]');
    const cards = document.querySelectorAll('.nw-card');
    tabs.forEach((tab) => tab.addEventListener('click', () => {
        const g = tab.dataset.filter;
        tabs.forEach((x) => x.setAttribute('aria-selected', String(x === tab)));
        cards.forEach((c, i) => {
            c.hidden = g !== 'all' && c.dataset.group !== g;
            c.classList.remove('in'); void c.offsetWidth;
            if (!c.hidden) { c.style.animationDelay = (i % 8) * 30 + 'ms'; c.classList.add('in'); }
        });
    }));
})();
