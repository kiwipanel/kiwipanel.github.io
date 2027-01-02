---
title: "Node.js"
description: "Choose which of the server's Node.js versions a website's terminal, cron jobs and its own programs use."
lastUpdated: 2027-01-02
---

A website's **Settings › Node.js** chooses which Node.js version that website uses: in its terminal, in its cron jobs, and for a program you run yourself. The versions themselves are installed on **Settings › Applications** by the root administrator.

Since v0.9.54.

**Node.js or App?** This page is only about the version of `node` and `npm` a website gets. To run a Node.js program and keep it running, see [App](/website/app/).

From the next release a **proxy website** has no separate Node.js tab: the same choice is the last line of its App card, **Node.js for this App**, behind **Change**. PHP and static websites keep the Node.js tab.

## Quick start

1. The root administrator installs a version on **Settings › Applications › Node.js** (for example Node.js 24).
2. Open the website's **Settings** tab and choose **Node.js**.
3. Keep **The server's default**, or choose a version, then **Save**.
4. In the website's terminal, `node --version` shows it.

## Where Node.js is used

- **The website's terminal and its cron jobs** have `node`, `npm` and `npx` of the version chosen here.
- **`npm install -g`** installs into the website's own `~/.npm-global` folder, whose commands are on the terminal's and cron jobs' PATH. `npm install -g pm2` then gives the website a `pm2` command.
- **A program you run yourself** (a proxy website's program in `app/`) uses the path shown on the card, `/var/lib/kiwipanel/site-node/<website user>/bin/node`. It always runs the version chosen here, so a change takes effect at the program's next start.

KiwiPanel never starts your program. Run it as the website's user, for example with a systemd unit of your own.

## The server's default, and a choice

A website that keeps **The server's default** uses the newest version installed when it got Node.js.

**Installing a newer version never moves a website that already has Node.js.** Each such website keeps the version it had, and only websites made later get the new one. The root administrator can move all of a version's websites at once with **Move N websites to …** on Settings › Applications. Moving a website to another major version is your choice. After a change of major version, run `npm rebuild` in the website's folder if it uses native modules.

## Updates

KiwiPanel checks every day for a newer release of each installed version (24.24.0 after 24.23.0, for example). It installs the release after checking it against the Node.js release keys' signature. The new release is used at once by the terminal and by new cron runs.

**A program already running keeps the release it started with** until it is restarted. The card names any program of the website that still runs an older release.

## Who can do this

- **Choose a website's version:** an administrator, or the website's owner.
- **Install, update, go back or remove a version:** the root administrator, on Settings › Applications (see [Applications](/settings/applications/#nodejs)).

## Troubleshooting

| What you see | What to do |
|---|---|
| "Node.js is not installed on this server" | An administrator installs a version on Settings › Applications. |
| "Node.js 22 was chosen and is not installed on this server" | Choose another version on the card. |
| A program still runs an older Node.js | Restart it. |
| `node: command not found` in a cron job | No version is installed any more: ask an administrator to install one. |
| A native module fails after a change of version | Run `npm rebuild` in the website's folder. |
