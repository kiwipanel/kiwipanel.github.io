---
title: "Recently deleted"
description: "A deleted website waits offline for a grace period, with everything it had, so an administrator can restore it exactly as it was."
lastUpdated: 2026-12-12
---

**Websites › Recently deleted** keeps a deleted website for a grace period, offline but whole, so a mistaken delete can be undone in one click.

## Quick start

1. Delete a website as usual (see [Deleting a website](/website/create/#deleting-a-website)). It goes offline at once.
2. Open **Websites › Recently deleted**. The website is listed with the date it will be removed for good.
3. Press **Restore** to bring it back online, exactly as it was, or **Delete permanently** to remove it now.

## What Delete does

Delete does not remove an up-and-running website. It takes it offline and moves it to **Recently deleted** for the grace period, **14 days** unless an administrator changed it. The page says so at the top: "A deleted website waits here 14 days, offline, then it is removed for good."

A website that is still being set up, or whose creation failed, is not kept: Delete removes it at once.

When a website has a WordPress staging copy, the copy goes with it, waits with it and comes back with it.

If the website cannot be taken offline, nothing is changed and the message says "The website was not deleted: the website could not be taken offline, so nothing was changed; try again."

### Skip the wait

The delete dialog has **Delete it permanently now**, for when the domain or the space is needed at once. It skips Recently deleted and cannot be undone. The other choices of the dialog are described in [The delete dialog](/website/create/#the-delete-dialog).

## While it waits

Everything stays: the website's files, databases and their passwords, domains, certificate, settings, backups and history.

| | While in Recently deleted |
|---|---|
| Visitors | The website is offline: the web server refuses its requests. |
| The website's pages and tabs | Not shown anywhere in the panel. The website appears only on the Recently deleted page. |
| Plan | It still counts toward the owner's plan: websites, domains and disk. |
| Domains | Its domains stay taken. Another website cannot use them until it is removed for good. |
| Automatic backups | Skipped. |
| Certificate renewal | Waits, and resumes once the website is restored. |
| Cron jobs (comes with v0.9.52) | Paused, and back when the website is restored. |

:::note[A program you run yourself keeps running]
KiwiPanel never starts the program behind a proxy website, so it does not stop it either. If you run one as the website's user (a systemd unit, for example), stop it yourself while the website waits.
:::

## Restore

**Restore** brings the website back online, exactly as it was: same files, databases and passwords, certificate and history. The message is "Website restored: it is online again, exactly as it was." When it had a staging copy, the copy comes back with it.

A staging copy deleted together with its production website has no **Restore** button of its own. It says "Deleted with its production website: restore that one and this copy comes back with it."

If the website cannot be put back online, it stays in Recently deleted, and the message says to try again.

## Delete permanently

**Delete permanently** removes the website for good at once: its files, settings and all of its databases. The confirmation says so before anything happens. When **Back up the databases** was ticked at the delete, each database is backed up first, and the backup stays on **MariaDB › Backups**.

When the grace period ends, the same removal happens by itself. It is checked every hour. If a removal fails, the row shows "The last removal did not finish: …" and it is tried again every hour.

### After it is removed for good

A website removed for good can be made again from **Backups › Restore**, in **Deleted websites**, from a backup that still exists. See [Backups › Restore](/backups/restore/).

## The grace period

The **Keep a deleted website** setting on the same page, in days, from **0** to **90**:

- **0** removes a deleted website at once, as before Recently deleted existed. The page then says "Deleted websites are removed at once (the grace period is 0 days)."
- Websites already waiting keep the removal date they were given.

## Who can do this

| | Full administrator | Website owner | Demo account |
|---|---|---|---|
| Delete a website | Yes | Their own | No |
| See **Websites › Recently deleted** | Yes | No | No |
| Restore, Delete permanently, change the grace period | Yes | No | No |

An owner who deletes a website is told that their administrator can restore it.

## Troubleshooting

| Symptom | Cause and what to do |
|---|---|
| "A website for this domain already exists" when creating a website, but the Websites list does not show it | The domain belongs to a website in Recently deleted. Restore it, or delete it permanently there. |
| The owner's plan is full though a website was deleted | A website in Recently deleted still counts. Delete it permanently to free its place. |
| No **Restore** button on a row | It is a staging copy deleted with its production website. Restore the production website. |
| "The last removal did not finish" | The removal failed, for example because MariaDB was restarting. It is tried again every hour; nothing needs to be done. |
| The menu item is missing | Only full administrators see **Recently deleted**. |
