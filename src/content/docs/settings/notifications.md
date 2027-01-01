---
title: "Notifications"
description: "Send alerts by email, Telegram or webhook when something on the server needs you, with a daily list of what is still open and a heartbeat for when the server itself is down."
lastUpdated: 2026-12-23
---

**Settings › Notifications** tells you when something on the server needs you, without you opening the panel: once when a problem starts, once when it ends, and a daily list of what is still open.

Since v0.9.52.

## Quick start

1. Open **Settings › Notifications** (as the root administrator).
2. Under **Channels**, press **Add a channel**. Choose **Email (SMTP)**, **Telegram** or **Webhook (ntfy, Slack, Discord, JSON)**, fill it in, and save.
3. Press **Send a test** on the new channel and check that the message arrives.
4. Under **What is sent**, check the switches and the hour of the daily list, then **Save**.
5. Optionally, set up the **Heartbeat** with an outside monitor, so you hear about it when the whole server is down.

## How often you hear from it

- **Once when a problem starts.** A new problem waits **10 minutes** before it is sent, so a service that restarts by itself, or a server settling after a reboot, never reaches you.
- **Once more if it becomes critical.**
- **Once when it ends**, as "Back to normal".
- **Every day at the hour you choose**, one list of what is still open. The default is 08:00 in the server's time. Choose **Off** to stop it.
- While a KiwiPanel or OpenLiteSpeed update runs, other alerts wait for it to finish, 30 minutes at most.

When several problems are open at once, one message carries them all, the most severe first. A long message gives one line per alert and ends with "…and N more".

## Channels

| Channel | What you need |
|---|---|
| **Email (SMTP)** | An SMTP account: your own mailbox's, or a sending service. Fill in **SMTP server**, **Port** (587 by default), **Security** (**STARTTLS** or **TLS**), **User**, **Password**, **From**, and **To** (one or more addresses, separated by commas). |
| **Telegram** | A bot made with @BotFather. Paste its **Bot token**, send the bot any message from the chat that should receive alerts, then press **Find my chat**: it fills in **Chat ID**. |
| **Webhook** | Choose the **Format**: **ntfy**, **Slack**, **Discord** or **Generic JSON**, and paste the **Address**. An optional **Header** and **Header value** are sent with each call (for a token). |

Each channel has a **Name** and an **On** switch. The list shows each channel's state: **Off**, **Working**, the number of failed sends or of messages waiting, or **Stopped working** with the reason.

![The Notifications page: one open alert, Fail2Ban keeps dying, not sent yet because it waits 10 minutes; under Channels a Telegram channel marked Working, with Send a test, Edit and Remove; below, the What is sent switches and the Heartbeat card](/static/notifications.png)

Things to know:

- **Many providers block outgoing mail ports** on new servers (25, 465, 587). Use port 2525 where your sending service offers it. Mail sent straight from the server is usually treated as spam, so use a real SMTP account.
- **Security "None (this server only)"** is for a mail relay on the server itself, at `127.0.0.1`, `::1` or `localhost`. Every other SMTP server needs STARTTLS or TLS.
- **An alert never goes to the server itself** (127.0.0.1, localhost), nor to a link-local, multicast or cloud metadata address: such an address is refused when you save.
- **A receiver on your own network** (a private address, or plain `http`) needs **The address is on my own network** ticked.
- **Passwords, tokens and webhook addresses are stored encrypted** and never shown again: the page only says they are set. Leave a secret field empty to keep what is stored.
- **A channel whose sends fail 3 times in a row is marked Stopped working**, and the other channels are told. Fix it, save it, and press **Send a test**.
- **A message that still cannot be delivered a day after its first failed try is given up.** That is recorded in the activity log.

<details>
<summary>For operators: generic JSON webhooks</summary>

A generic JSON webhook gets one POST per alert, with `User-Agent: KiwiPanel-alerts/1`. With a **Signing secret**, each POST also carries:

- `X-KiwiPanel-Timestamp`: the Unix time of the call.
- `X-KiwiPanel-Signature`: `sha256=` followed by the hex HMAC-SHA256, keyed with the secret, of the timestamp, a dot, and the request body.

If the panel stops in the middle of a batch, only the POST that was in flight can arrive twice. The daily list is sent to generic JSON webhooks only when **Send the daily list to generic JSON webhooks too** is ticked, as one message per open alert.

</details>

## What is sent

Each kind of alert has a switch under **What is sent**. Two are always sent: a channel stopping working, and a change of these settings.

| Alert | When |
|---|---|
| A website's scheduled backups not succeeding | The last 2 scheduled backups failed, or there was no good backup within the schedule's interval plus a margin (the interval itself, at most a day) |
| A database's scheduled backups not succeeding | The same rule, per database |
| KiwiPanel's own state copy missing | No good copy for 36 hours |
| Off-server copies failing | A place's copies are failing |
| An off-server copy failed its readback | A copy read back did not match |
| Disk almost full | Less than 10 % available (or 20 GiB, whichever is smaller); critical under 5 % (or 5 GiB) |
| Inodes almost used up | Less than 10 % free; critical under 5 % |
| A certificate will expire | A quarter of its lifetime left (at most 21 days); critical with a fifteenth left (at most 7 days) |
| A service keeps dying | It crashed 3 times within an hour, even when systemd restarted it each time |
| A service could not be brought back | The watchdog gave up and it is still down |
| The agent is unavailable | The panel cannot reach the agent |
| A KiwiPanel update failed, an OpenLiteSpeed update failed | Until the next update |
| A health check failing | One of a short list of health checks failed twice in a row (they run every 30 minutes) |
| A website's cron job keeps failing | Off by default |
| A website's App is not running | An [App](/website/app/) that should run has ended and is not coming back (in the next release) |
| The Apps' protection rule is missing | The rule that keeps other websites away from the Apps' ports is not in place, though KiwiPanel puts it back every minute (in the next release) |
| A client over its plan's disk limit | Off by default |
| A right password was stopped by two-factor sign-in | An account's codes were locked by wrong codes, or the right password was typed and the sign-in left at the code step for 10 minutes; critical for an administrator; ends when the password is changed, or after 24 hours (since v0.9.54) |
| Two-factor codes from a wrong clock | Codes from minutes ago, from a browser the account used before (since v0.9.54) |
| An administrator's two-factor sign-in used up or turned off | A recovery code used, or two-factor sign-in turned off or reset, on an administrator's account; sent at once (since v0.9.54) |
| A database browser account could not be closed | KiwiPanel closed a [database browser](/website/database-browser/) session, but MariaDB did not answer, so its temporary account still exists 10 minutes later; critical; ends once the account is dropped (since v0.9.54) |
| The database browser's record is damaged | The agent cannot read the [database browser](/website/database-browser/)'s record, so it refuses every new website and domain change until root repairs it; critical; ends once the record reads again (since v0.9.54) |
| The rescue token used | Sent at once, with no waiting |
| The alert settings changed | Sent at once, always |

## Open alerts

The **Open alerts** card lists what is open now, since when, and whether it was sent. A new one shows "Not yet (it waits 10 minutes)".

- **Acknowledge** (once an alert was sent) leaves it out of the daily list. Its end is still sent.
- **Dismiss** closes it by hand. No end message is sent, and if the problem is still there, it opens again at the next check.

Alerts that ended are kept for 30 days.

## Pause

**Pause alerts** stops all sending **For 1 hour**, **For 8 hours** or **For 24 hours**, for planned work. What waits is sent when the pause ends. **Resume alerts** ends a pause early.

## Heartbeat: when the server itself is down

A dead server cannot send anything. The heartbeat covers that: give it the **Ping address** of an outside monitor (for example healthchecks.io, an Uptime Kuma push monitor, or Better Stack). KiwiPanel calls it every 5 minutes while its checks run and its alerts can be sent. When the calls stop, the monitor tells you.

The heartbeat also stops when a check stopped running, or when a critical alert has been waiting on every channel for 15 minutes. With a **Failure address (optional)** (healthchecks.io's `/fail` address, for example), KiwiPanel calls that instead in those cases.

A monitor on your own network needs **The monitor is on my own network** ticked. Setting up, changing and removing the heartbeat are settings changes: they are sent to every channel and recorded in the activity log.

## On the dashboard

The health check `kiwipanel:alerts` fails while no channel is on, a channel stopped working, or alerts are paused. See [Health Scan](/features/health/).

## Who can do this

- **The root administrator** adds, edits and removes channels, chooses what is sent, pauses and resumes, and sets the heartbeat.
- **Administrators** see the page and can acknowledge and dismiss open alerts. Their page says "Only the root administrator changes where alerts go. You can acknowledge and dismiss open alerts."
- A demo account only looks.

## Troubleshooting

| Problem | What to do |
|---|---|
| **Send a test** never arrives by email | Check the port: many providers block 25, 465 and 587 for new servers. Try 2525, and look in the spam folder. |
| The address is refused when saving | It points at this server, a link-local or a metadata address. Use a receiver on another machine. For one on your own network, tick **The address is on my own network**. |
| **Find my chat** finds the bot but no chat | Send the bot a message from that chat first, then press it again. |
| A channel shows **Stopped working** | Read the reason, fix the channel, save it, then **Send a test**. |
| A channel says its stored secret cannot be opened | The database was restored without its `data.key`, for example. Type the password or token again and save. The other channels keep working. |
| A problem showed on the dashboard but no alert came | Alerts wait 10 minutes. Check that alerts are not paused and that the kind is on under **What is sent**. |
| An alert keeps coming back after **Dismiss** | The problem is still there: it reopens at the next check. Fix the cause, or **Acknowledge** it to keep it out of the daily list. |
| The heartbeat monitor says the server is down, but it is up | Read the **Now:** line under **Heartbeat**: a check stopped running, a critical alert could not be sent, or the ping address is wrong. |
