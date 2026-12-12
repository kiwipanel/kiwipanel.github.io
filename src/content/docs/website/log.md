---
title: "Website Logs"
description: "Read, search, download and clear a website's access log, error log and PHP error log on its Logs tab in KiwiPanel."
lastUpdated: 2026-12-12
---

A website's **Logs** tab shows the visits the website served, the web server's errors for it, and its PHP errors. The server's own logs (the panel, the web server as a whole, MariaDB, terminal sessions) are on **System › Logs**, for administrators: see [System Logs](/features/log/).

## Quick start

1. Open **Websites**, open the website and choose the **Logs** tab.
2. Pick **Access Logs**, **Error Logs** or **PHP Logs**. Each tab shows how many lines it holds.
3. Type a word in **Search** to keep only the lines that contain it.
4. Switch on **Auto-refresh** to reload the page every 5 seconds while you test something.

The newest lines are at the top.

## The three logs

- **Access Logs**: each request the website answered: the visitor's address, the time, the URL, the status code, the size of the answer and the browser.
- **Error Logs**: OpenLiteSpeed's errors for this website, such as a file or folder it could not read.
- **PHP Logs**: PHP's errors, warnings and notices from this website's code, and anything the code writes with `error_log()`. KiwiPanel sets this log for every PHP website; you never set `error_log` yourself, and a PHP settings save keeps it. Static and reverse proxy websites run no PHP, so this tab stays empty for them.

The files are `access.log`, `error.log` and `php_error.log` in the `logs` folder of the website's folder.

## How many lines

The tab shows the last 200 lines of each log. The **Lines** list (200, 500, 1,000) does not change this yet. To read more, use **Download Logs**.

## The summary cards

Below the logs, four cards count the 200 access lines shown, not the whole log:

- **Total Requests**: the number of requests in those lines.
- **Error Rate**: the share answered with a 4xx or 5xx status, marked Low (under 1 %), Medium (under 5 %) or High.
- **Avg Response Time**: not measured; it always shows a dash.
- **Bandwidth Used**: the size of those answers added up.

## Download and copy

**Download Logs** saves the whole file of the tab that is open, named after the website's domain (for example `example.com_access.log`). The copy button above each log copies the lines shown, without line numbers and without lines hidden by **Search**.

## Clear a log

1. Press **Clear Logs** and choose **Clear Access Log**, **Clear Error Log**, **Clear PHP Log** or **Clear All Logs**.
2. Confirm. The file is emptied at once and cannot be brought back.

New lines start to arrive with the next visit. Older files the web server or logrotate already rolled over are not touched.

## How long logs are kept

- **Access and error logs** are rolled by OpenLiteSpeed itself when they reach 10 MB. Older access logs are compressed and kept 30 days.
- **The PHP error log** is rotated by logrotate every day, as the website's own user: 14 older files are kept, compressed. Its settings are in `/etc/logrotate.d/kiwi_<website>`, written when the website is created and removed when it is deleted.

## Who can do this

- **Administrators** and the **website's owner** can read, download and clear its logs.
- **Demo accounts** can read and download; **Clear Logs** is hidden for them.

## Troubleshooting

| What you see | What to do |
|---|---|
| Every tab is empty on a new website | Nothing has been logged yet. Open the website in a browser, then press **Refresh**. |
| The PHP log is empty, but the website shows errors | PHP may fail before the website's code runs. An administrator can look at **System › Logs › PHP / LSPHP** ([System Logs](/features/log/)). |
| A tab is empty on a website that has visitors | The panel reads the logs through the agent. Check that it runs: `systemctl status kiwipanel-agent`. |
| The cards look different from your analytics | They count only the last 200 requests. |
