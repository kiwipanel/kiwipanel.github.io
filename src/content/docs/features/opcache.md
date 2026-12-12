---
title: "OPcache Configuration"
description: "How KiwiPanel manages PHP OPcache: settings per PHP version, the memory budget, recommended values, and monitoring."
lastUpdated: 2026-12-12
---

OPcache keeps PHP's compiled scripts in memory, so PHP does not compile them again on every request. It lowers CPU use and speeds up every PHP website.

## Quick start

1. Open **Settings › Services** and choose the PHP version your websites use.
2. On the **Configuration** tab, check that OPcache is on and that `opcache.memory_consumption` is 128 MB, KiwiPanel's default.
3. Change it only when the checks in [Monitoring OPcache](#monitoring-opcache) show it is too small.

:::note[Key points]
- Each PHP version has its own OPcache memory; versions never share it.
- The memory is taken when PHP's workers start and kept while they run. KiwiPanel restarts the workers when you save.
:::

## Where OPcache is set

OPcache's sizes are set per PHP version, for every website on it, on **Settings › Services**, the PHP version, **Configuration**. PHP reads them only when its workers start, so one website cannot have its own.

On a website's **PHP** tab only `opcache.enable` can be changed, to turn OPcache off or on for that website. See [PHP Settings](/website/phpsetting/).

## The memory budget

KiwiPanel keeps OPcache from taking too much of the server's memory:

- **All PHP versions together**: the sum of `opcache.memory_consumption` over the versions that have websites stays within 20 % of the server's memory, at most 768 MB and at least 64 MB. A version with no website does not count: it starts no workers.
- **One version**: at most 75 % of the server's memory, and never more than 2048 MB.

A save over either limit is refused, and the message names the total and the budget.

| Server memory | Budget for all versions | Versions with websites at 128 MB that fit |
|---|---|---|
| 512 MB | 102 MB | none: lower the value to 64 MB or less |
| 1 GB | 204 MB | 1 |
| 2 GB | 409 MB | 3 |
| 4 GB or more | 768 MB | 6 |

## Recommended values

| Setting | KiwiPanel's default | When to change it |
|---|---|---|
| `opcache.memory_consumption` | 128 MB | The hit rate drops below 95 %, or the memory is full |
| `opcache.max_accelerated_files` | 10000 | The number of cached scripts nears it |
| `opcache.validate_timestamps` | 1 (on) | Turn off only with a deployment that clears OPcache after every change |
| `opcache.revalidate_freq` | 2 seconds | Raise it on a busy server whose files rarely change |

- **Memory**: 64 to 128 MB suits small websites, 128 to 256 MB WooCommerce and small multisites, 256 to 512 MB large applications. Most WordPress websites run well with 128 MB. Memory given to OPcache is not available to PHP workers or MariaDB.
- **Files**: a WordPress website with its plugins typically has 5,000 to 15,000 PHP files. Add up the websites on one version. PHP rounds the value up to the next prime number.
- **Checking for changes**: with `validate_timestamps` on, PHP checks whether a file changed at most every `revalidate_freq` seconds. With KiwiPanel's 2 seconds, an edited file is used within 2 seconds. With `validate_timestamps` off, an edited file is never used until the workers restart.

## Restarting PHP workers

Saving on the **Configuration** tab restarts the version's workers. If you edit a php.ini file by hand, press **Restart Workers** in the header of **Settings › Services**, the PHP version. To use changed files at once, restart the workers, or call `opcache_reset()` from a PHP script on the website.

## Monitoring OPcache

The **phpinfo** tab of **Settings › Services**, the PHP version, shows OPcache's settings. It runs PHP's command line, not the website's workers, so it does not show the websites' memory use or hit rate.

To see those, create a temporary file in a website's `public_html` and open it in a browser:

```php
<?php
$status = opcache_get_status();
$config = opcache_get_configuration();

echo "Memory used: " . round($status['memory_usage']['used_memory'] / 1024 / 1024, 1) . " MB\n";
echo "Memory free: " . round($status['memory_usage']['free_memory'] / 1024 / 1024, 1) . " MB\n";
echo "Hit rate: " . round($status['opcache_statistics']['opcache_hit_rate'], 1) . "%\n";
echo "Cached scripts: " . $status['opcache_statistics']['num_cached_scripts'] . "\n";
echo "Max scripts: " . $config['directives']['opcache.max_accelerated_files'] . "\n";
```

:::danger[Delete it after use]
This file shows details of the server to anyone who opens it. Delete it as soon as you have read the values.
:::

On a PHP version whose preset blocks `opcache_get_status`, the script shows nothing; KiwiPanel's presets do not block it.

| What you see | What it means | What to do |
|---|---|---|
| Hit rate below 95 % | Scripts are pushed out of the cache | Raise `opcache.memory_consumption` |
| Memory used near the total | OPcache is full | Raise `opcache.memory_consumption` |
| Cached scripts near the maximum | The file limit is reached | Raise `opcache.max_accelerated_files` |
| Hit rate above 99 % | OPcache works well | Leave it as it is |

## Who can do this

Administrators change OPcache's sizes. A website's owner can turn OPcache off or on for their website.

## Troubleshooting

| Problem | What to do |
|---|---|
| "OPcache budget exceeded" | Lower OPcache on another PHP version, or move websites so fewer versions are used. |
| An edited file is not used | Wait 2 seconds; if `validate_timestamps` is off, restart the workers. |
| Several PHP versions use too much memory | Move websites to fewer PHP versions: each version in use has its own OPcache memory. |
