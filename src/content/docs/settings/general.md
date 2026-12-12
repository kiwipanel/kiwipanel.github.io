---
title: "General Settings"
description: "Turn website terminals on or off for the whole server, and choose how long a terminal may sit with nothing typed."
lastUpdated: 2026-12-12
---

**Settings › General** holds the server's two terminal settings: whether websites have a terminal, and when an unused terminal closes.

## Quick start

1. Open **Settings › General**. The page is titled **General Settings** and has one card, **Terminal**.
2. Turn **Website terminal** on or off.
3. Under **Close a terminal after**, choose **10 minutes**, **20 minutes** or **45 minutes**.
4. Press **Save Settings**. The page says "Settings saved successfully".

## Website terminal

This switch turns the **Terminal** tab on or off for every website on the server. It is on until someone turns it off.

When it is off:

- The **Terminal** tab is hidden on every website.
- A terminal does not open, even from a saved link.
- A terminal that is already open stays open until it is closed.
- The rescue terminal (**System › Terminal**) is not affected.

What a website terminal can do is described in [Website Terminal](/website/terminal/).

## Close a terminal after

A terminal closes when nothing has been **typed** in it for this long. Each key you press starts the count again. Output on the screen does not count.

| Choice | Meant for |
|---|---|
| **10 minutes** (High Security) | Servers where an unattended open shell is the bigger risk |
| **20 minutes** (Recommended) | Most servers. This is the value when nothing was ever saved |
| **45 minutes** (Long Tasks) | Work where you watch a long command without typing |

The time counts for both kinds of terminal: website terminals and the rescue terminal. When it runs out, the terminal says "Closed after N minutes without typing" and the shell is stopped, together with any command still running in it. Reload the page to open a new one.

The rescue terminal also locks when its **rescue unlock** ends: 15 minutes after its last use, 60 minutes at most. That is a separate clock, explained in [Rescue Token](/features/rescue-token/#how-long-an-unlock-lasts).

:::note[A value you see as "Custom"]
If the stored time is not one of the three choices (set some other way), the page shows it as **Custom**. Any value from 1 to 120 minutes is accepted; outside that range the page says "Terminal timeout must be between 1 and 120 minutes".
:::

Each save is recorded in the server's activity log as "General settings updated", with what changed.

## Who can do this

Administrators. A demo account can look at the page but cannot save.

## Troubleshooting

| Problem | What to do |
|---|---|
| A website has no **Terminal** tab | **Website terminal** is off. Turn it on and save. |
| A terminal closed while a command was running | It reached **Close a terminal after** with nothing typed. Choose a longer time, or start the command so that it keeps running without a terminal. |
| The rescue terminal locked before the idle time ran out | Its rescue unlock ended (15 minutes without use). Enter the rescue token again. See [Rescue Terminal](/system/rescue-terminal/). |
| "Terminal timeout must be between 1 and 120 minutes" | The value sent was outside that range. Pick one of the three choices. |
