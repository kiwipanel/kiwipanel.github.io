---
title: "Cron jobs"
description: "Run a command, WordPress's scheduled tasks or Laravel's scheduler on a schedule, as the website's own user, from a website's Cron jobs tab and System › Cron Jobs."
lastUpdated: 2026-12-20
---

Comes with v0.9.52.

A cron job runs a command on a schedule. Each website has a **Cron jobs** tab for its own jobs. Administrators see every website's jobs, and the server's own cron jobs, on **System › Cron Jobs**.

A job runs as the website's own Linux user, from the website's folder, never as root.

## Quick start

1. Open the website, then **Cron jobs**, then **Add a cron job**.
2. Choose the **Type**: **A command**, **WordPress's scheduled tasks (wp-cron)** or **Laravel's scheduler**.
3. For a command, give a **Schedule** (or pick one from **Common…**) and the **Command**.
4. Keep **Run on its schedule** ticked and press **Save**.
5. Press **Run now** to try it, then **Runs** to see what it printed.

## The three types

- **A command**: a command you type, run by bash in the website's folder (up to 4,096 bytes). Use full paths, or `~` for the website's folder. `php` is the website's own PHP version; `composer` and `wp` run with it once an administrator has installed them on [Settings › Applications](/settings/applications/#command-line-tools) (comes with the release after v0.9.53).
- **WordPress's scheduled tasks (wp-cron)**: every 5 minutes, runs the WordPress events that are due, in `public_html`. While this job runs, KiwiPanel sets `DISABLE_WP_CRON` in `wp-config.php`, so WordPress stops starting its tasks on visitors' page views. When the job is off or deleted, KiwiPanel removes that line again, but only if it set it itself.
- **Laravel's scheduler**: every minute, runs `php artisan schedule:run` in the website's folder, or in `public_html` when `artisan` is there.

The WordPress and Laravel types need a PHP website. A website can have one job of each of those two types.

## Schedule

Five fields: minute, hour, day of month, month, day of week, as in cron. Or one of `@hourly`, `@daily`, `@weekly`, `@monthly`, `@yearly` and `@reboot`.

- Times are **the server's time zone**, shown at the top of the tab. Change it on **Settings › Server** (see [Timezone](/features/settingserver/#timezone)).
- `@reboot` (**When the server starts**) runs 2 minutes after the server starts.
- A schedule that never runs (for example the 31st of April) is refused.
- A schedule that names both days of the month and weekdays is refused: classic cron runs it on either, KiwiPanel would run it only when both match. Make two jobs instead.
- A run missed while the server was off is made up once when it starts again.
- WordPress and Laravel jobs start up to 30 seconds after their minute, so websites do not all start at once.
- On a day when a daylight-saving change skips an hour, a job set inside that hour does not run. The job warns about it in the month before; give it another time to keep the run.

## How a job runs

Each job is a systemd timer and service that KiwiPanel's agent writes. A run:

- runs as the website's Linux user, in the same sandbox as the website's terminal, with KiwiPanel's own files hidden from it;
- has up to 512 MB of memory (no swap), 256 processes and threads, and one CPU core. All cron jobs on the server together use at most half the memory and half the CPU;
- is stopped at its time limit, **Stop it after (minutes)** (15 by default);
- never overlaps: a run does not start while the previous one is still running;
- ends everything it started. A program started in the background does not keep running after the job.

## Runs and output

The table shows each job's schedule, **Last run** (with how long it took) and **Next run**. **Runs** lists the job's last runs (the newest 50 are kept), and a run's output: its last 2,000 lines, at most 64 KB.

A run ends as **Passed**, **Failed (exit N)**, **Stopped at its time limit**, **Stopped: out of memory**, or **Ended unseen** (its end was not recorded, for example when the server stopped).

A job is marked **Failing** after 3 failed runs in a row when it runs at least hourly, and at its first failure otherwise. A successful run clears it. The alert "A website's cron job keeps failing" can be sent off the server: it is off by default on [Settings › Notifications](/settings/notifications/).

## Change, pause, delete

- **Edit** changes a job. **Run on its schedule** switches it on or off.
- **Run now** starts it at once (not while it is running or while it cannot run).
- **Delete** removes it.

Every change and every **Run now** is written to the website's [activity log](/website/activity/).

A job that is switched on does not run, and says why ("Not running: …"), while:

- an administrator paused every cron job on the server;
- the website is in [Recently deleted](/website/recently-deleted/), or not ready;
- the website's owner is suspended;
- the website is held for a move to another server;
- the owner's plan no longer allows that type of job.

A job brought back by a restore or a move comes back **off**: check it, then turn it on.

### Jobs from the old server

After an import [from another panel](/migrate/other-panel/), the tab lists **Jobs on the old server**. None is copied: add the ones you need with **Add as a job**, check each command, and turn them off on the old server once the domain points here, or they run on both. Secrets in those commands are shown as `•••`: type them again.

## Plan limits

The owner's plan sets, on **Users › Plans** (see [Plans](/users/plans/)):

- **WordPress and Laravel jobs**: allowed or not;
- **Custom commands**: allowed or not;
- **Jobs per website**: `-1` for no limit. The server never runs more than 100 per website;
- **Shortest interval for custom jobs (minutes)**.

A new plan allows both types, 10 jobs per website and a custom job every 5 minutes at most. The **Admin** plan allows everything, every minute. The tab shows the website's limits above the list. Administrators are not held to the number of jobs or the interval, but a type the plan does not allow is refused for them too, since it would not run.

## System › Cron Jobs

Administrators only.

- **Website cron jobs**: every website's jobs, with **Failing only**.
- **Pause all** stops every website cron job from starting; jobs already running finish. **Resume all** switches them back; a time missed while paused is not run.
- **Default time limit (minutes)** is what a new job gets (15), and **Longest time limit (minutes)** the most any job may have (at most 360).
- **The server's own cron jobs (read only)**: the server's crontabs, `/etc/cron.d` and `/etc/cron.*` scripts. KiwiPanel does not change them.

## Who can do this

- **Website owners** add, change, run and delete jobs on their own websites, within their plan.
- **Administrators** do the same on every website, and use **System › Cron Jobs**.
- **Demo accounts** see the jobs; every change is refused.

## Troubleshooting

| What you see | What to do |
|---|---|
| "Not a cron schedule: …" | Use five fields (minute hour day month weekday) or a macro such as `@daily`. |
| "This schedule runs every … at most; the website owner's plan allows a custom job every … at most." | Choose a slower schedule, or ask an administrator. |
| "the website has as many cron jobs as its owner's plan allows" | Delete a job, or ask for a larger plan. |
| "the website owner's plan does not allow …" | The plan does not allow that type of job. |
| "This website already has a … job: one is enough." | A website has one WordPress job and one Laravel job at most. |
| "WordPress and Laravel jobs need a PHP website" | Use a command job on a static or proxy website. |
| A run is **Stopped at its time limit** | Raise **Stop it after (minutes)**, up to the server's longest time limit. |
| A run is **Stopped: out of memory** | The job needs more than 512 MB. Make it do less per run. |
| A program the job started is gone after the run | Everything a job starts ends with it. Run a long-lived program as a service instead. |
| A Laravel job fails at once | There is no `artisan` file in the website's folder or its `public_html`. |
| "Type the secret again where the command shows •••" | The command came from the old server with its secret hidden. Type it again. |
