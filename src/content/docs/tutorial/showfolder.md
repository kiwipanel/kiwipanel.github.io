---
title: "How to show a folder's files"
description: "Turn on directory listing for a website, or list one folder only with a small page."
lastUpdated: 2026-12-27
---

How to let visitors see the files of a folder, such as a downloads folder, as a list of links.

:::caution[A list shows everything]
A listing shows every file in the folder to anyone, search engines included: backups, exports, configuration files. Use it only in a folder that holds nothing else.
:::

## The Directory listing switch

Since v0.9.53 the panel can turn on the web server's own listing, for PHP and static websites:

1. Open the website's **Settings** tab and choose **Security**.
2. Turn on **Directory listing** and press **Save Changes**.
3. Open the folder's address, for example `https://example.com/downloads/`.

What to know:

- The switch covers the whole website: every folder without an index file is listed, not just one.
- A folder that has an index file (see **Index Files** on the same tab) shows that file, not a list.
- Files whose name starts with a dot are never listed.
- Off, a folder without an index file answers 404.

To list one folder only and keep the others closed, leave the switch off and use a listing page, below.

## What does not work

- **`Options +Indexes` in `.htaccess`.** OpenLiteSpeed applies only the rewrite rules of a `.htaccess`, never Apache directives (`Header`, `ExpiresByType`, `Order`/`Deny`, `AuthType`, `php_value`, `Options`). The line is ignored without an error.
- **Editing the website's `vhconf.conf` by hand** (`autoIndex 1`). The panel writes that file again from its own records, so a hand edit is lost. Use the switch.

## One folder only, on a PHP website: a listing page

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

## One folder only, on a static website: a page of links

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
