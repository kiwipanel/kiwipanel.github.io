---
title: "Object Cache"
description: "A Valkey or Redis cache of its own for each website, reachable only by that website, with WordPress pointed at it."
lastUpdated: 2026-12-20
---

A website's **Settings › Object Cache** turns on a Valkey (or Redis) cache for that website alone. WordPress with the LiteSpeed Cache plugin is pointed at it for you; any other application uses the socket path shown on the card.

Comes with the release after v0.9.53.

## Quick start

1. An administrator installs the object cache once, on **Settings › Applications** (see [Applications](/settings/applications/#object-cache)). Nothing is installed by default.
2. Open **Websites**, open the website, choose **Settings** and then **Object Cache**.
3. Press **Turn on** and confirm.

The card then shows **On**, the program (Valkey or Redis), its size and its socket, for example `/run/kiwi-cache/<user>/cache.sock`.

## What each website gets

- **Its own cache**, run as the website's own Linux user. Another website's PHP cannot open its socket (the operating system refuses it), and nothing listens on a network port.
- **A fixed size**, 32 MB by default. When it is full, the least recently used entries are dropped. The program's own memory is capped a little above that size, and never uses swap.
- **Nothing kept**: the cache is empty after a restart. It is a cache only, not a place for sessions or queues.
- **No admin commands**: `CONFIG`, `ACL`, `SHUTDOWN`, `SAVE` and the like are switched off, so a website cannot change its own limit or stop its cache.

## WordPress

When the website runs WordPress with **LiteSpeed Cache** active, turning the cache on sets LiteSpeed Cache's object cache to this socket and checks that WordPress uses it. Turning it off sets LiteSpeed Cache back first; the website keeps working, uncached.

Without LiteSpeed Cache, the cache still runs; point the application at the socket yourself. With phpredis (installed for every PHP version with the object cache), PHP connects with:

```php
$redis = new Redis();
$redis->connect('/run/kiwi-cache/<user>/cache.sock');
```

## What happens to the cache when…

| Event | The cache |
|---|---|
| The website is suspended, or waits in Recently deleted | Paused (stopped); it starts again when the website comes back |
| The website is deleted for good | Removed with it |
| The cache crashes, the server reboots, the package is updated | Started again by itself |
| The website is restored from a backup, moved, imported or copied to staging | Not carried: the cache stays as it is on this server, and KiwiPanel switches LiteSpeed Cache's object cache off when it points at a cache that is not this website's |
| The website's PHP version changes | Refused while the new version has no phpredis; install it on that version's **Extensions** tab first |

## How many caches fit

All caches together may use a share of the server's memory, 25 % by default. A cache counts with its size plus 32 MB for the program itself, so a 2 GB server runs up to 7 caches of 32 MB. Turning on one more than fits is refused with the figures. An administrator changes the size and the share on **Settings › Applications**; a new size applies to the caches turned on after it.

## Who can do this

- An administrator, for any website.
- A website's owner, for their own websites, unless an administrator switched off **Owners may turn their website's cache on** on **Settings › Applications**.
- A demo account sees the card and cannot change it.

## Troubleshooting

| Problem | What to do |
|---|---|
| "The object cache is not installed on this server" | An administrator installs it on **Settings › Applications**. |
| "the server's cache memory is in use" | The caches already use the server's share. Turn one off, lower the size, or raise the share on **Settings › Applications**. |
| **Switched on, but not running** | KiwiPanel starts it again within the hour. If it stays, the server's log for `kiwi-cache-<user>` says why. |
| "The cache runs, but LiteSpeed Cache could not be pointed at it" | The message says why, often a PHP version without phpredis. Install phpredis on that version's **Extensions** tab, then turn the cache off and on. |
| A PHP version change is refused for phpredis | Install phpredis on the new version's **Extensions** tab, or turn the cache off first. |
