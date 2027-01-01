---
title: "Plans"
description: "Set how many websites, domains and databases a client may have, how much disk, and which features their websites may use."
lastUpdated: 2026-12-18
---

A plan sets what a client may have and do: how many websites, domains and databases, how much disk, and which features. Every client is on one plan. Administrators are never limited by a plan.

## Quick start

1. Open **Users › Plans** and press **Add Plan**.
2. Give it a name (for example `Basic`), set the limits and the switches, keep **Active** on, and press **Create Plan**.
3. Choose the plan when you create a client on **Users › Create User**, or change a client's plan on **Edit User**.

## Limits

Each limit counts per client, across all the client's websites. `-1` means unlimited; the plan's page shows it as **Unlimited**.

| Limit | What counts | Enforced |
|---|---|---|
| **Websites** | Every website the client owns. A WordPress staging copy counts as one more. | Yes, when a website is created |
| **Domains** | Every domain of every website, aliases included: `www.example.com` beside `example.com` is a second domain. | Yes, when a website is created |
| **Databases** | Every database of the client's websites. A staging copy adds one. | Yes, when a website or database is created |
| **Disk (MB)** | The client's website files and databases together. Backups may use twice this. | Measured always; enforced only when **Enforce disk limits** is on. See [Disk limits](/users/disk-limits/). |
| **Email accounts**, **FTP accounts** | Nothing yet. | No. Listed under **Not enforced yet**: KiwiPanel has no email or FTP accounts yet. |

Every website needs at least one domain, so a plan with fewer domains than websites caps the websites too. The form warns when you type that: "with 2 domains a user can have at most 2 websites, not 5".

A new plan starts at 1 website, 1 domain, 1 database and unlimited disk.

### Apps

**Clients may run an App on their proxy websites** (in the next release) lets the plan's clients set up and run their own program (Node.js, Python, a Go binary) on a proxy website: see [App](/website/app/). Off until you tick it; an administrator can always set one up. Taking the tick away stops no App that runs.

### Bandwidth

**Bandwidth per month (GB)** is one allowance for all of a client's websites together (`-1` is no limit). At 80 % and 100 % the client and the administrators are told. With **Take the client's websites offline until the month ends** ticked, the websites answer an error from the limit until the 1st of the next month, or until the plan is raised. See [Bandwidth](/website/bandwidth/). In the next release.

## Features

The switches decide what the plan's clients may do on their own websites. Administrators may always do all of it.

- **URL rewrite rules**: the website's **Rewrite Rules** page. On by default. See [Rewrite rules](/website/rewrite-rules/).
- **Reverse proxy**: creating proxy websites, and viewing or deleting a website's reverse-proxy rules. Off by default. See [Reverse proxy](/website/proxy/).
- **App installer**: installing WordPress on their own websites (the website's **Apps** tab), and WordPress staging copies. On by default.
- **SFTP access**: turning on SFTP for their own websites and adding people's keys (the website's **SFTP** tab). Off by default. Turning it off later turns SFTP off for their websites. Since v0.9.53. See [SFTP](/website/sftp/).

### Cron jobs

Since v0.9.52.

- **WordPress and Laravel jobs**: jobs KiwiPanel writes for WordPress's scheduled tasks and Laravel's scheduler.
- **Custom commands**: jobs that run a command the client types, as the website's own Linux user.
- **Jobs per website**: 0 to 100, or `-1` for no limit. The server never runs more than 100 per website. Default 10.
- **Shortest interval for custom jobs (minutes)**: 1 to 1440. Default 5.

See [Cron jobs](/website/cron/).

## What the website wizard refuses

The website wizard checks the owner's plan before anything is created, and again on the review page. A refusal names the plan and its numbers, and nothing is created:

```text
The plan Basic allows 2 websites, and 2 are in use.
```

Other refusals:

- "The owner's plan does not include reverse proxy websites" (a proxy website, with **Reverse proxy** off).
- "The owner's plan does not include the app installer" (WordPress chosen in the wizard, with **App installer** off).
- "The selected website owner is not active or has no valid plan" (a suspended client).

An administrator creating a website for a client is held to the client's plan too. To make room, raise the plan's limit or move the client to a bigger plan.

The client sees their plan on their dashboard (**My plan**), with each limit's use, so they know before they try.

## The plans list

**Users › Plans** lists every plan with its status, its number of users and a summary of its limits. A line at the top says whether disk limits are enforced and links to **Manage disk limits**.

Click a plan to open its page.

## A plan's page

`/users/plans/<id>` shows:

- **Plan Information**: ID, name, status, type (**System** or **Custom**), users, dates, and each feature **On** or **Off**.
- **Limits**: websites, domains, databases, disk space and backups (twice the disk), and the limits stored but not enforced yet.
- **Users on this plan**: each user's websites, domains, databases, storage and backups against the plan. A user near a limit (80 % or more) is marked **near a limit**, one at a limit **at a limit**. Administrators on the plan show "administrators own no websites".

## Change a plan

Press **Edit Plan**. The name (2 to 64 characters: letters, numbers, spaces, hyphens and underscores, not used by another plan), the description, **Active**, the limits and the switches can all change.

A change applies at once to every client on the plan. Lowering a limit below what a client already uses deletes nothing: what they have stays, and KiwiPanel refuses more until they are under the limit.

**Active** off keeps the plan for its current users but stops it being given to new ones.

## Delete a plan

**Delete Plan** on the plan's page, or **Delete** in the list's row menu. A plan with users cannot be deleted: move its users to another plan first. The list shows **Has Users** instead of **Delete**.

## The Admin plan

A fresh server has one plan, **Admin**: every limit unlimited, every feature on. It is a **System** plan: it cannot be edited or deleted. Plans never limit administrators, whatever plan they are on.

## Who can do this

Any administrator can create, change and delete plans. Clients see their own plan on their dashboard. Demo accounts can view plans and change nothing.

## Troubleshooting

| Problem | What to do |
|---|---|
| "System plans cannot be modified" | The **Admin** plan is fixed. Create a plan of your own. |
| "Cannot delete plan with assigned users" | Move every user on the plan to another plan on **Edit User**, then delete it. |
| "A plan with this name already exists" | Plan names are unique. |
| A plan does not appear on **Create User** | It is inactive. Turn **Active** on in **Edit Plan**. |
| A client cannot create a website and has room for websites | Check domains and databases too: the refusal names the limit that is reached. A `www.` alias counts as a domain. |
| A client still uses more than the new limit | Expected: lowering a limit never deletes anything. They cannot add more until they are under it. |
| The email or FTP limit has no effect | KiwiPanel has no email or FTP accounts yet; those values are stored only. |
