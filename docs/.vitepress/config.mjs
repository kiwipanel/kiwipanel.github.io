import { defineConfig } from "vitepress";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "Kiwipanel Docs",
  description: "How and Why ",
  //https://docs.readthedocs.com/platform/stable/intro/vitepress.html
  base: process.env.READTHEDOCS_CANONICAL_URL
    ? new URL(process.env.READTHEDOCS_CANONICAL_URL).pathname.replace(/\/$/, "")
    : "",
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    nav: [
      { text: "Home", link: "/" },
      { text: "Install", link: "/introduction/install" },
    ],
    sidebar: [
      {
        text: "Get started",
        collapsed: false,
        items: [
          { text: "Introduction", link: "/introduction/about" },
          { text: "Install", link: "/introduction/install" },
          { text: "Domain & IP", link: "/introduction/domain" },
          { text: "CLI & Web", link: "/introduction/web" },
          { text: "Locations", link: "/introduction/locations" },
        ],
      },
      {
        text: "Features",
        collapsed: false,
        items: [
          { text: "Greeting", link: "/features/greeting" },
          { text: "Security Check", link: "/features/security" },
           { text: "Masking", link: "/features/masking" },
          { text: "Backup and Restore", link: "/features/backup-restore" },
            { text: "Restoring Off-Server", link: "/features/restore-off-server" },
          { text: "Firewall", link: "/features/firewall" },
          { text: "File Manager", link: "/features/filemanager" },
          { text: "PHP Global Setting", link: "/features/phpmanage" },
          { text: "PHP Security", link: "/features/phpsecurity" },
          { text: "Opcache", link: "/features/opcache" },
          { text: "Lock Mode", link: "/features/lockmode" },
          { text: "Health", link: "/features/health" },
          { text: "Self Healing", link: "/features/selfheal" },
          { text: "Monitor Storage", link: "/features/monitorstorage" },
          { text: "Server Setting", link: "/features/settingserver" },
          { text: "Security Audit", link: "/features/audit" },
          { text: "Fail2ban", link: "/features/fail2ban" },
          { text: "Global Logs", link: "/features/log" },
          { text: "Update", link: "/features/update" },
          { text: "Update PHP", link: "/features/update-php" },
          { text: "Update OpenLiteSpeed", link: "/features/update-ols" },
          { text: "Reset Password", link: "/features/resetpassword.md" },
        ],
      },
      {
        text: "Website",
        collapsed: false,
        items: [
          { text: "Create A Website", link: "/website/create" },
          { text: "One click Wordpress", link: "/website/create_wordpress" },
          { text: "Terminal", link: "/website/terminal" },
          { text: "Logs", link: "/website/log" },
          { text: "Download File", link: "/website/download" },
          { text: "Reverse Proxy", link: "/website/proxy" },
          { text: "PHP Settings", link: "/website/phpsetting" },
          { text: "Backup", link: "/website/backup" },
          { text: "Upload", link: "/website/upload" },
        ],
      },
      {
        text: "Advanced",
        collapsed: false,
        items: [
          { text: "Optimization", link: "/advanced/optimization" },
          {
            text: "Hardening",
            link: "/advanced/harden.md",
          },
          {
            text: "Standards",
            link: "/advanced/kiwi_panel_coding_standards.md",
          },

          {
            text: "Verify",
            link: "/advanced/verify.md",
          },
        ],
      },
      {
        text: "Tutorials",
        collapsed: true,
        items: [
          { text: "Show a public folder", link: "/tutorial/showfolder" },
          { text: "Useful Tips", link: "/tutorial/usefultips" },
        ],
      },
      {
        text: "Roadmaps",
        collapsed: false,
        items: [{ text: "Progress", link: "/roadmap/index" }],
      },
    ],

    socialLinks: [
      { icon: "github", link: "https://github.com/kiwipanel/install" },
    ],
  },
});
