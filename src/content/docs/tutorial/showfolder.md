---
title: "How to show a folder's files"
description: "Directory listing cannot be turned on in KiwiPanel today. What does not work, and a small page that lists a folder instead."
lastUpdated: 2026-12-12
---

How to let visitors see the files of a folder, such as a downloads folder, as a list of links.

KiwiPanel cannot turn on the web server's directory listing today. A folder without an index page is not listed, on PHP and static websites alike. Turning it on from the panel is planned: see the [roadmap](/roadmap/). Until then, put a page in the folder that lists its files, as shown below.

:::caution[A list shows everything]
A listing shows every file in the folder to anyone, search engines included: backups, exports, configuration files. Use it only in a folder that holds nothing else.
:::

## What does not work

- **The Directory Listing switch.** It is on the website's **Settings** tab, under **Security Settings**. Its value is saved but not applied to the web server.
- **`Options +Indexes` in `.htaccess`.** OpenLiteSpeed applies only the rewrite rules of a `.htaccess`, never Apache directives (`Header`, `ExpiresByType`, `Order`/`Deny`, `AuthType`, `php_value`, `Options`). The line is ignored without an error.
- **Editing the website's `vhconf.conf` by hand** (`autoIndex 1`). The panel writes that file again from its own records, so a hand edit is lost. And the listing it turns on is drawn by a script that the OpenLiteSpeed package on KiwiPanel servers does not include (checked with OpenLiteSpeed 1.9.5 on AlmaLinux 9).

## On a PHP website: a listing page

Put a file named `index.php` in the folder, with this content. It lists the folder's files and subfolders as links, leaving out names that start with a dot and itself.

```php
<?php
$dir  = __DIR__;
$self = basename(__FILE__);
echo '<!DOCTYPE html><meta charset="utf-8"><title>Files</title><ul>';
foreach (scandir($dir) as $name) {
    if ($name[0] === '.' || $name === $self) {
        continue;
    }
    $link = rawurlencode($name) . (is_dir("$dir/$name") ? '/' : '');
    echo '<li><a href="' . htmlspecialchars($link) . '">' . htmlspecialchars($name) . '</a></li>';
}
echo '</ul>';
```

1. Open the website's **Files** tab and go to the folder, for example `public_html/downloads`.
2. Create a file named `index.php`, paste the code and save.
3. Open `https://example.com/downloads/`.

It lists one folder. A subfolder is listed only if it gets its own copy of the file. Use it in a folder that has no index page of its own: `index.php` comes before `index.html`, so it would hide an existing `index.html`.

## On a static website: a page of links

A static website runs no PHP, so a page cannot list the folder by itself. Write an `index.html` in the folder with a link to each file:

```html
<!DOCTYPE html>
<meta charset="utf-8">
<title>Downloads</title>
<ul>
  <li><a href="report-2026.pdf">report-2026.pdf</a></li>
  <li><a href="photos.zip">photos.zip</a></li>
</ul>
```

Add a line each time you add a file. To see the folder's file names, open it in the **Files** tab, or run `ls` in the website's terminal.

## Troubleshooting

| What you see | What to do |
|---|---|
| The `index.php` code shows as text | The website is static, not PHP. Use the `index.html` way. |
| A file in the folder is missing from the list | Its name starts with a dot. Rename it, or remove the dot check from the code. |
| Clicking a subfolder shows an error page | Put a copy of `index.php` in that subfolder too. |
