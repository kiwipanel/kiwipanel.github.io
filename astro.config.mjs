// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// KiwiPanel docs on Starlight, styled after the LabStack/Echo docs.
// The pages come from the VitePress site (scripts/import-vitepress.mjs);
// this sidebar follows its .vitepress/config.mjs.
const group = (label, items, collapsed = false) => ({
	label,
	collapsed,
	items: items.map(([l, slug]) => (slug === '/' ? { label: l, link: '/' } : { label: l, slug })),
});

export default defineConfig({
	site: 'https://kiwipanel.github.io',
	trailingSlash: 'always',
	// Old addresses of pages that were folded into others.
	redirects: {
		'/tutorial/performance/': '/advanced/optimization/',
	},
	integrations: [
		starlight({
			// Name and description from the VitePress config.
			title: 'KiwiPanel Docs',
			description: 'How and Why',
			favicon: '/favicon.svg',
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/kiwipanel/install' }],
			sidebar: [
				group('Get started', [
					['About KiwiPanel', 'introduction/about'],
					['Install', 'introduction/install'],
					['First login', 'introduction/web'],
					['Panel address', 'introduction/domain'],
					['Where things are', 'introduction/locations'],
				]),
				group('Websites', [
					['Create a website', 'website/create'],
					['Recently deleted', 'website/recently-deleted'],
					['Files', 'features/filemanager'],
					['Upload', 'website/upload'],
					['Download from a URL', 'website/download'],
					['Terminal', 'website/terminal'],
					['SFTP', 'website/sftp'],
					['Logs', 'website/log'],
					['SSL', 'website/ssl'],
					['Domains', 'website/domains'],
					['Database', 'website/database'],
					['Backups', 'website/backup'],
					['Cron jobs', 'website/cron'],
					['PHP', 'website/phpsetting'],
					['Rewrite rules', 'website/rewrite-rules'],
					['Reverse proxy', 'website/proxy'],
					['.htaccess check and convert', 'website/htaccess-check'],
					['Activity', 'website/activity'],
					['Settings', 'website/settings'],
					['Password protection', 'website/password-protection'],
				]),
				group('WordPress', [
					['Install WordPress', 'website/create_wordpress'],
					['Toolkit', 'wordpress/toolkit'],
					['Staging copies', 'wordpress/staging'],
				]),
				group('Backups', [
					['Overview', 'features/backup-restore'],
					['Off-server places', 'backups/offsite-places'],
					['Backup decryption key', 'backups/decryption-key'],
					['Restore', 'backups/restore'],
					['Settings', 'backups/settings'],
					['Recovering without the server', 'features/restore-off-server'],
				]),
				group('Migrate', [
					['Overview', 'migrate'],
					['Import a website', 'migrate/import-website'],
					['Move a server here', 'migrate/move-server-here'],
					['From another panel', 'migrate/other-panel'],
					['Move this server away', 'migrate/move-server-away'],
					['Direct move', 'migrate/direct-move'],
				]),
				group('Users', [
					['Users', 'users/users'],
					['Plans', 'users/plans'],
					['Disk limits', 'users/disk-limits'],
					['My sessions', 'users/sessions'],
					['Two-factor sign-in', 'users/two-factor'],
				]),
				group('Settings', [
					['General', 'settings/general'],
					['PHP Security', 'features/phpsecurity'],
					['PHP Options', 'settings/php-options'],
					['Services', 'settings/services'],
					['PHP versions', 'features/phpmanage'],
					['OPcache', 'features/opcache'],
					['Applications', 'settings/applications'],
					['Server', 'features/settingserver'],
					['Performance', 'settings/performance'],
					['Optimization guide', 'advanced/optimization'],
					['Notifications', 'settings/notifications'],
				]),
				group('Security', [
					['Firewall', 'features/firewall'],
					['SSH settings and keys', 'features/ssh'],
					['Fail2ban', 'features/fail2ban'],
					['Audit Log', 'features/audit'],
					['Rescue token', 'features/rescue-token'],
				]),
				group('System', [
					['Health Scan', 'features/health'],
					['Security checks', 'features/security'],
					['Service Health', 'features/selfheal'],
					['Rescue terminal and file manager', 'system/rescue-terminal'],
					['Metrics, processes, network', 'system/monitoring'],
					['Storage', 'features/monitorstorage'],
					['Logs', 'features/log'],
				]),
				group('MariaDB', [['MariaDB', 'features/mariadb']]),
				group('Updates', [
					['System Updates', 'updates/system'],
					['PHP Updates', 'features/update-php'],
					['OpenLiteSpeed Updates', 'features/update-ols'],
					['KiwiPanel Updates', 'features/update'],
				]),
				group(
					'Reference',
					[
						['kiwipanel command', 'reference/cli'],
						['kiwi command', 'reference/kiwi'],
						['Lock mode', 'features/lockmode'],
						['Reset the admin password', 'features/resetpassword'],
						['Masking', 'features/masking'],
						['Login greeting', 'features/greeting'],
						['Kernel hardening', 'advanced/harden'],
					],
					true,
				),
				// Folded by default, as on the VitePress site.
				group(
					'Tutorials',
					[
						['Show a public folder', 'tutorial/showfolder'],
						['Useful tips', 'tutorial/usefultips'],
					],
					true,
				),
				group('Roadmap', [['Roadmap', 'roadmap']]),
				group('About', [['Privacy policy', 'privacy']]),
			],
			tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
			// Fonts (Figtree, Geist Mono) and colours come from the KiwiPanel web kit, see theme.css.
			customCss: ['./src/styles/theme.css'],
			// Code looks like the KiwiPanel site's terminal boxes: dark in both themes.
			expressiveCode: {
				themes: ['github-dark'],
				useStarlightDarkModeSwitch: false,
				useStarlightUiThemeColors: false,
				styleOverrides: {
					borderRadius: '16px',
					borderColor: '#24324a',
					borderWidth: '1px',
					codeBackground: '#0b1220',
					codeForeground: '#d7e0ee',
					codeFontFamily: 'var(--__sl-font-mono)',
					codeFontSize: '0.84rem',
					codeLineHeight: '1.7',
					codePaddingBlock: '1rem',
					codePaddingInline: '1.25rem',
					uiFontFamily: 'var(--__sl-font-mono)',
					uiFontSize: '0.75rem',
					frames: {
						shadowColor: 'transparent',
						frameBoxShadowCssValue: 'none',
						editorActiveTabBackground: '#0b1220',
						editorActiveTabForeground: '#d7e0ee',
						editorActiveTabIndicatorTopColor: 'transparent',
						editorActiveTabIndicatorBottomColor: '#6aa9ff',
						editorTabBarBackground: '#131c2e',
						editorTabBarBorderBottomColor: '#24324a',
						terminalTitlebarBackground: '#131c2e',
						terminalTitlebarForeground: '#7d8aa0',
						terminalTitlebarBorderBottomColor: '#24324a',
						terminalBackground: '#0b1220',
						inlineButtonBackground: '#131c2e',
						inlineButtonForeground: '#a5afbd',
						inlineButtonBorder: '#24324a',
						tooltipSuccessBackground: '#13734a',
					},
				},
			},
			components: {
				Banner: './src/components/ReleaseBar.astro',
				Footer: './src/components/Footer.astro',
				Search: './src/components/Search.astro',
				SiteTitle: './src/components/SiteTitle.astro',
				SocialIcons: './src/components/SocialIcons.astro',
				ThemeProvider: './src/components/ThemeProvider.astro',
				ThemeSelect: './src/components/ThemeSelect.astro',
			},
		}),
	],
});
