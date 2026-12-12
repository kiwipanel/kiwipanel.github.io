// NOT IN USE (2026-12-12): this site is now the source of truth and is edited directly.
// The import is finished; this script is kept only for reference, and running it would
// overwrite src/content/docs/. It is no longer an npm script.
//
// Imports the KiwiPanel VitePress docs into this Starlight site.
//
//   node scripts/import-vitepress.mjs /path/to/kiwipanel.github.io/docs
//
// What it changes on the way in:
//   - a page's first "# Heading" becomes its `title` (Starlight prints the title itself)
//   - `::: tip|info|warning|danger [Title]` become Starlight asides (:::tip[Title] ...)
//   - `::: details Title` becomes a <details> block, `::: code-group` becomes a
//     <div class="code-group"> of titled code blocks, shown as tabs by CodeGroupTabs.astro
//   - ```lang [Label] becomes ```lang title="Label", ```lang{1,3} becomes ```lang {1,3}
//   - `## Heading {#id}` keeps its custom anchor through an empty <a id> before it
//   - links to other pages (./x.md, ../dir/x.html, /dir/x) become /dir/x/ (trailing slash)
//   - `outline: deep` becomes a table of contents down to h4
//   - pictures in docs/static/ are copied to public/static/
// The home page (index.md) and the VitePress API sample page are not imported:
// the home page lives in src/content/docs/index.mdx.

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src || !existsSync(src)) {
	console.error('Give the VitePress docs folder, e.g. node scripts/import-vitepress.mjs ../kiwipanel.github.io/docs');
	process.exit(1);
}
const appRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const outRoot = join(appRoot, 'src', 'content', 'docs');

const EDIT_BASE = 'https://github.com/kiwipanel/kiwipanel.github.io/edit/main/docs/';
const SKIP = new Set(['index.md', 'api-examples.md']);
const SECTIONS = ['introduction', 'features', 'website', 'advanced', 'tutorial', 'roadmap'];

// Old or misspelt link targets in the source, mapped to the page that exists.
const ALIASES = {
	'features/backup_restore': 'features/backup-restore',
	'features/ssh-keys': 'features/ssh',
	'websites/create-website': 'website/create',
	'php-security': 'features/phpsecurity',
	'operators/component-updates': 'features/update-php',
	'roadmap/index': 'roadmap',
};

// Titles for pages that have neither a `title` nor a first heading.
const TITLES = { 'features/mariadb.md': 'MariaDB' };

const ASIDE = { tip: 'tip', info: 'note', note: 'note', warning: 'caution', caution: 'caution', danger: 'danger', important: 'note' };

function walk(dir) {
	const out = [];
	for (const name of readdirSync(dir)) {
		if (name.startsWith('.')) continue;
		const p = join(dir, name);
		if (statSync(p).isDirectory()) out.push(...walk(p));
		else if (name.endsWith('.md')) out.push(p);
	}
	return out;
}

const files = walk(src)
	.map((p) => relative(src, p).split('\\').join('/'))
	.filter((r) => !SKIP.has(r) && SECTIONS.includes(r.split('/')[0]));

const slugOf = (rel) => {
	let s = rel.replace(/\.md$/, '');
	if (s.endsWith('/index')) s = s.slice(0, -'/index'.length);
	return ALIASES[s] ?? s;
};
const known = new Set(files.map(slugOf));
const warnings = [];

// Section anchors: VitePress names "The panel's own address" the-panel-s-own-address,
// Starlight names it the-panels-own-address. Links written for VitePress are translated.
const plainHeading = (h) =>
	h.replace(/\s*\{#[\w-]+\}\s*$/, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_]/g, '').trim();
const vitepressSlug = (s) =>
	s.normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[\u0000-\u001f]/g, '')
		.replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-').replace(/-{2,}/g, '-')
		.replace(/^-+|-+$/g, '').replace(/^(\d)/, '_$1').toLowerCase();
const starlightSlug = (s) => s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '').replace(/ /g, '-');
const anchorMaps = new Map();
function anchorMap(rel) {
	if (anchorMaps.has(rel)) return anchorMaps.get(rel);
	const map = new Map();
	let inFence = false;
	for (const line of readFileSync(join(src, rel), 'utf8').split('\n')) {
		if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
		const h = !inFence && line.match(/^#{2,6}\s+(.+?)\s*$/);
		if (!h || /\{#[\w-]+\}\s*$/.test(h[1])) continue;
		const text = plainHeading(h[1]);
		const from = vitepressSlug(text);
		const to = starlightSlug(text);
		if (from !== to && !map.has(from)) map.set(from, to);
	}
	anchorMaps.set(rel, map);
	return map;
}
const relOfSlug = (slug) => files.find((r) => slugOf(r) === slug);
function fixHash(hash, targetSlug, fromRel) {
	const rel = relOfSlug(targetSlug);
	if (!rel) return hash;
	const fixed = anchorMap(rel).get(hash) ?? hash;
	return fixed;
}

function fixLink(href, fromRel) {
	if (href.startsWith('#')) return '#' + fixHash(href.slice(1), slugOf(fromRel), fromRel);
	if (/^(https?:|mailto:|tel:|data:)/.test(href)) return href;
	if (href.startsWith('/static/')) return href;
	const [pathPart, hash = ''] = href.split('#');
	if (pathPart === '') return href;
	if (/\.(png|jpe?g|gif|svg|webp|pdf|zip|txt)$/i.test(pathPart)) return href;
	let target = pathPart.startsWith('/')
		? pathPart.slice(1)
		: posix.normalize(posix.join(posix.dirname(fromRel), pathPart));
	target = target.replace(/\.(md|html)$/, '').replace(/\/$/, '');
	if (target.endsWith('/index')) target = target.slice(0, -'/index'.length);
	if (target === 'index' || target === '') return '/' + (hash ? '#' + hash : '');
	target = ALIASES[target] ?? target;
	if (!known.has(target)) warnings.push(`${fromRel}: link to "${href}" has no page`);
	return `/${target}/` + (hash ? '#' + fixHash(hash, target, fromRel) : '');
}

// Pictures are served from public/, so every local picture gets an absolute path.
function fixImage(href, fromRel) {
	if (/^(https?:|data:|\/)/.test(href)) return href;
	const target = posix.normalize(posix.join(posix.dirname(fromRel), href));
	if (!existsSync(join(src, target))) warnings.push(`${fromRel}: picture "${href}" not found`);
	return '/' + target;
}

function rewriteLinks(line, fromRel) {
	// Markdown links and images: [text](href "title")
	line = line.replace(/(!?\[[^\]]*\]\()([^)\s]+)((?:\s+"[^"]*")?\))/g, (m, a, href, b) =>
		a.startsWith('!') ? a + fixImage(href, fromRel) + b : a + fixLink(href, fromRel) + b,
	);
	line = line.replace(/(<img\s[^>]*src=")([^"]+)(")/g, (m, a, href, b) => a + fixImage(href, fromRel) + b);
	// HTML links
	return line.replace(/(<a\s[^>]*href=")([^"]+)(")/g, (m, a, href, b) => a + fixLink(href, fromRel) + b);
}

function inlineCodeToHtml(text) {
	const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
	return text
		.split(/(`[^`]+`)/)
		.map((part) => (part.startsWith('`') ? `<code>${esc(part.slice(1, -1))}</code>` : esc(part)))
		.join('');
}

function parseFrontmatter(text) {
	const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
	if (!m) return { data: {}, body: text };
	const data = {};
	for (const line of m[1].split(/\r?\n/)) {
		const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
		if (!kv) continue;
		let v = kv[2].trim();
		if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
		data[kv[1]] = v;
	}
	return { data, body: text.slice(m[0].length) };
}

const yamlString = (s) => JSON.stringify(s);

function convert(rel) {
	const raw = readFileSync(join(src, rel), 'utf8').replace(/\r\n/g, '\n');
	const { data, body } = parseFrontmatter(raw);
	const lines = body.split('\n');
	const out = [];
	const stack = []; // open ::: containers: 'aside' | 'details' | 'group'
	let fence = null; // the fence marker while inside a code block
	let title = data.title;
	let titleTaken = false;

	for (let i = 0; i < lines.length; i++) {
		let line = lines[i];

		// Code fences: copy verbatim, only adjust the opening line.
		const fm = line.match(/^(\s*)(`{3,}|~{3,})(.*)$/);
		if (fence) {
			out.push(line);
			if (fm && fm[2][0] === fence[0] && fm[2].length >= fence.length && fm[3].trim() === '') fence = null;
			continue;
		}
		if (fm) {
			fence = fm[2];
			let info = fm[3].trim();
			const label = info.match(/\s*\[([^\]]+)\]\s*/);
			if (label) info = info.replace(label[0], ' ').trim();
			info = info.replace(/^([\w+-]+)\{([\d,\s-]+)\}/, '$1 {$2}');
			if (label) info = `${info || 'text'} title=${yamlString(label[1])}`;
			out.push(`${fm[1]}${fence}${info}`);
			continue;
		}

		// First h1 becomes the page title.
		const h1 = line.match(/^#\s+(.+?)\s*$/);
		if (h1 && !titleTaken && !out.some((l) => l.trim() !== '')) {
			titleTaken = true;
			if (!title) title = h1[1].replace(/\s*\{#[^}]+\}$/, '');
			continue;
		}

		// ::: containers
		const open = line.match(/^:::\s*([a-z-]+)\s*(.*)$/);
		if (open) {
			const kind = open[1];
			const label = open[2].trim();
			if (ASIDE[kind]) {
				stack.push('aside');
				out.push(label ? `:::${ASIDE[kind]}[${label.replace(/[[\]]/g, '')}]` : `:::${ASIDE[kind]}`);
			} else if (kind === 'details') {
				stack.push('details');
				out.push('<details>', `<summary>${inlineCodeToHtml(label || 'Details')}</summary>`, '');
			} else if (kind === 'code-group') {
				stack.push('group');
				out.push('<div class="code-group">', '');
			} else {
				warnings.push(`${rel}: unknown container "::: ${kind}" kept as a note`);
				stack.push('aside');
				out.push(`:::note[${kind}]`);
			}
			continue;
		}
		if (/^:::\s*$/.test(line)) {
			const kind = stack.pop();
			if (kind === 'aside') out.push(':::');
			else if (kind === 'details') out.push('', '</details>');
			else if (kind === 'group') out.push('', '</div>');
			else if (!kind) out.push(line);
			continue;
		}

		// Custom heading anchors: ## Title {#id}
		const anchor = line.match(/^(#{2,6}\s+.*?)\s*\{#([\w-]+)\}\s*$/);
		if (anchor) {
			out.push(`<a id="${anchor[2]}"></a>`, '', anchor[1]);
			continue;
		}

		// VitePress-only bits.
		if (/^\[\[toc\]\]\s*$/.test(line)) continue;
		line = line.replace(/<center>/g, '<div style="text-align:center">').replace(/<\/center>/g, '</div>');

		out.push(rewriteLinks(line, rel));
	}
	if (stack.length) warnings.push(`${rel}: ${stack.length} ::: block(s) never closed`);

	if (!title && TITLES[rel]) title = TITLES[rel];
	if (!title) {
		title = basename(rel, '.md').replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
		warnings.push(`${rel}: no title or heading, named "${title}"`);
	}

	const fmLines = [`title: ${yamlString(title)}`];
	if (data.description) fmLines.push(`description: ${yamlString(data.description)}`);
	// "Edit page" opens the page's real source file in the VitePress repo;
	// "Last updated" is the day that file last changed.
	fmLines.push(`editUrl: ${yamlString(EDIT_BASE + rel)}`);
	fmLines.push(`lastUpdated: ${statSync(join(src, rel)).mtime.toISOString().slice(0, 10)}`);
	if (data.outline === 'deep' || /\[\s*2\s*,\s*[4-6]\s*\]/.test(data.outline ?? '')) {
		fmLines.push('tableOfContents:', '  minHeadingLevel: 2', '  maxHeadingLevel: 4');
	} else if (data.outline === 'false') {
		fmLines.push('tableOfContents: false');
	}

	while (out.length && out[0].trim() === '') out.shift();
	return `---\n${fmLines.join('\n')}\n---\n\n${out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`;
}

// Replace the imported sections, leaving index.mdx alone.
for (const section of SECTIONS) rmSync(join(outRoot, section), { recursive: true, force: true });

for (const rel of files) {
	const slug = slugOf(rel);
	const dest = join(outRoot, `${slug.includes('/') ? slug : slug + '/index'}.md`);
	mkdirSync(dirname(dest), { recursive: true });
	writeFileSync(dest, convert(rel));
}

const staticDir = join(src, 'static');
if (existsSync(staticDir)) {
	rmSync(join(appRoot, 'public', 'static'), { recursive: true, force: true });
	cpSync(staticDir, join(appRoot, 'public', 'static'), { recursive: true });
}

console.log(`Imported ${files.length} pages.`);
for (const w of warnings) console.log('  note: ' + w);
