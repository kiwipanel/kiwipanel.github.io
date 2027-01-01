---
title: "Bandwidth"
description: "How much data each website sends to its visitors, by the day and the month, and a monthly allowance per client set in the plan."
lastUpdated: 2026-12-31
---

KiwiPanel counts how much data each website sends to its visitors. A website's page shows this month, today, last month and the last 30 days. A plan can give a client a monthly allowance for all its websites together.

In the next release.

## Quick start

Nothing to set up: counting starts by itself a few minutes after the update, on every website.

1. Open **Websites** and open a website. The **Bandwidth** card is on its first page.
2. As an administrator, the **Websites** list has a **Bandwidth** column: this month, for every website.
3. To set an allowance, open **Users › Plans**, edit a plan and fill in **Bandwidth per month (GB)**.

## What is counted

- **Sent** is what the web server sent to visitors, headers included, over HTTP and HTTPS (HTTP/3 too). This is the figure plans and allowances use.
- **Received** (uploads and the requests themselves) and the number of requests are shown, and never count toward an allowance.
- The month is the calendar month in the server's time zone. Days are the server's days.
- 1 GB is 1000 MB, as hosting plans count it.

Not counted:

- What a WebSocket carries after it is opened.
- SFTP, the file manager, backups and anything else that does not go through the website's own address.
- Data a CDN in front of the website serves from its own cache: the server never sends it.

A visitor who asks for a large file and stops reading still counts for a small part of it (a few hundred KB), which the web server had already sent.

Totals are kept for 13 months. No visitor address and no page name is recorded for this: only the time, the answer's code and the sizes.

## A monthly allowance in the plan

**Users › Plans › Edit** has **Bandwidth per month (GB)**. It is one allowance for all of a client's websites together; `-1` is no limit.

| When | What happens |
|------|--------------|
| At 80 % | The client's **My plan** card says so, in orange. Administrators get an alert (Settings › Notifications, "A client near or at its plan's bandwidth"). |
| At 100 % | The card turns red, and the alert becomes a warning. |
| The 1st of the next month | Counting starts again at zero. |

### At the limit: stay online, or go offline

By default the websites **stay online** at 100 %: you are told, and you decide.

Tick **Take the client's websites offline until the month ends** in the plan to change that. Then, from a few minutes after the limit is reached:

- every website of that client answers visitors with an error (403), a staging copy too;
- its cron jobs stop, and a certificate that is due waits;
- the files, databases, SFTP, backups and the panel itself keep working, so the client can still get at everything;
- the client's **My plan** card and each website's Bandwidth card say until which day.

The websites come back by themselves:

- on the 1st of the next month;
- at once when you raise the plan's allowance, move the client to a larger plan, or remove the tick.

Suspending and resuming one of those websites does not end the hold, and the hold's end does not resume a website you suspended yourself.

:::caution
Anyone can use up a website's bandwidth on purpose, by downloading its files again and again. With the tick, that takes the client's websites offline. Tick it only where the plan is sold that way, and consider a CDN for large public files.
:::

KiwiPanel never takes a website offline on figures it could not read. If the count is turned off or the totals cannot be read, nobody new is held, and a hold never carries over into a new month.

## Who sees what

| | Sees |
|---|------|
| A website's owner | Its own websites' Bandwidth cards, and the month against the plan on **My plan** |
| An administrator | Every website's card, the list's column, the alerts |
| Root on the server | `kiwipanel bandwidth` (every website and client), `kiwipanel bandwidth off` and `on` |

## Troubleshooting

**The card says "Bandwidth is not counted on this server".** Counting was turned off with `kiwipanel bandwidth off`, or the first website KiwiPanel tried did not get its log written; it then waits a day before trying again. `kiwipanel bandwidth` says which.

**A new website shows 0 B.** It is counted from its creation; the first figures arrive within a minute or two of its first visitor.

**The figure is lower than my CDN's or my analytics'.** They count what visitors received from the CDN; KiwiPanel counts what this server sent.

**Dashboard › Health shows `kiwipanel:bandwidth` failing.** A website is not being counted. `kiwipanel bandwidth` names it and why.
