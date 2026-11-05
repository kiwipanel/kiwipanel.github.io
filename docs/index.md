---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: "KiwiPanel"
  tagline: A lightweight panel for OpenLiteSpeed, MariaDB and PHP, on your own server
  actions:
    - theme: brand
      text: Install
      link: /introduction/install
    - theme: alt
      text: Your panel at your domain
      link: /introduction/domain
    - theme: alt
      text: GitHub
      link: https://github.com/kiwipanel/install

features:
  - title: 🧩 Made for WordPress & PHP
    details: >
      Run WordPress and PHP sites on OpenLiteSpeed, MariaDB and
      LiteSpeed PHP, with safe PHP defaults that keep WordPress working.
    link: /website/create
    linkText: Create a website

  - title: 🔀 Your apps behind OpenLiteSpeed
    details: >
      Put a Node.js, Python or Go app behind a domain with HTTPS and
      WebSockets, or forward just one path of a site to a backend.
    link: /website/proxy
    linkText: Reverse proxy

  - title: 🔒 The panel at your own domain
    details: >
      Open the panel at https://panel.example.com/ with a free Let's Encrypt
      certificate that renews itself. The IP address keeps working too.
    link: /introduction/domain
    linkText: Set it up

  - title: 💾 Backups you can restore
    details: >
      Website and database backups, on a schedule or on demand, restores with
      an undo, and encrypted copies off the server (S3, SFTP, Dropbox).
    link: /features/backup-restore.html
    linkText: Backups and restore

  - title: 🛡️ Safe by default
    details: >
      Each website runs as its own Linux user. Firewall, Fail2Ban, SSH keys,
      sandboxed website terminals and SSL, set up without breaking your sites.
    link: /php-security
    linkText: PHP security

  - title: 🔄 Updates with a way back
    details: >
      Update OpenLiteSpeed, PHP and the system from the panel. OpenLiteSpeed
      updates check your websites afterwards and roll back on failure.
    link: /operators/component-updates
    linkText: Controlled PHP updates

  - title: ⚡ Simple & lightweight
    details: >
      Built with Go. It runs fast on small VPS servers with little memory:
      512 MB of RAM is enough.

  - title: 👀 Clear server setup
    details: >
      Standard Linux config files and services, so you always know what is
      happening on your server.

---

<center>
  <small>Last update: 31 Oct 2026. By Vuong and contributors.</small>
</center>
