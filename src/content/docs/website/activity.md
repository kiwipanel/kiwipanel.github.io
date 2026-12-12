---
title: "Activity"
description: "What was changed, by whom and when: a website's Activity tab, the Recent Activities page and a website's PHP history."
lastUpdated: 2026-12-12
---

KiwiPanel records what is changed through the panel and by its own jobs: a website created or deleted, a certificate issued, a backup made, a setting saved. Three pages show it.

| Page | Where | What it lists |
|---|---|---|
| **Activity** tab | **Websites › your site › Activity** | One website's events. |
| **Recent Activities** | **Recent Activities** in the sidebar | Events of every website you may see, plus server and user events for administrators. |
| **PHP Configuration History** | **Websites › your site › PHP**, **View History** | Each change of the website's PHP settings, with the values before and after. |

For logins, `sudo` and other events recorded by the system itself, see [Audit Log](/features/audit/). For a website's access and error logs, see [Logs](/website/log/).

## Quick start

- To see what happened to one website: open its **Activity** tab. The newest events are first; **Load More** shows older ones, **Refresh** checks for new ones.
- To see everything at once: open **Recent Activities**, choose a category if you want, and page with **Prev** and **Next**.

## The Activity tab

Each event shows what happened, who did it and how long ago (hover over the time for the exact date). Events are loaded 20 at a time.

:::note[The action filter]
The tab's filter lists actions (**Created**, **Updated**, **Deleted**, …), but it searches the events' categories, so most choices find nothing. Only **Backup** finds events. Keep it on **All Actions**, or use **Recent Activities**, whose filter works.
:::

## Recent Activities

The page lists events with the website's name, a description, a category and an action, who did it and, for full administrators, from which IP address. Filter by category: **General**, **PHP**, **SSL**, **Security**, **Config**, **Domain**, **File**, **FTP**, **Database**, **Backup**, **User Management**, **Settings**, **Services**, **Firewall**, **Applications**, **Cron jobs** (comes with v0.9.52). Pages hold 20 events.

## PHP Configuration History

On a PHP website's **PHP** tab, **View History** lists each change of its PHP settings: the date, the kind (**Settings Update**, **Settings Reset**, **Security Update**), who made it, a description and the IP address. **View** shows the values **Before** and **After**. Pages hold 20 changes. See [PHP settings](/website/phpsetting/).

## What each person sees

| | Full administrator | Demo account | Website owner |
|---|---|---|---|
| Activity tab | Every event of the website | Every event of the website | Their own websites' events |
| Recent Activities | Every event on the server | Every event on the server | Only the events of websites they own now; no server or user events |
| Who did it | The person's name | "an administrator" for anyone but themselves | "an administrator" for anyone but themselves |
| IP address | Yes | No | No |
| An event's technical details (job and backup IDs, error text) | Yes | No | No |

The same rule applies to the PHP history: a website owner sees no IP addresses, and every change made by someone else as made by "an administrator".

## How long events are kept

Events older than 90 days are deleted, once a day.

## Who can do this

Everyone who may open a website may read its Activity tab and its PHP history; everyone who is signed in may open Recent Activities, with what they see limited as the table above says. Nobody can edit or delete an event.

## Troubleshooting

| Symptom | Cause and what to do |
|---|---|
| The Activity tab says "No activity recorded yet for this website." after choosing a filter | The filter finds nothing for most choices. Set it back to **All Actions**. |
| An event says "by an administrator" | Someone other than you made the change. Only full administrators see names. |
| No IP addresses are shown | Only full administrators see them. |
| An event older than three months is missing | Events are kept 90 days. |
| A website's events vanished from Recent Activities for an owner | The website was moved to another owner or deleted: an owner sees only the websites they own now. |
| "View History" is missing | The PHP tab and its history are on PHP websites only. |
