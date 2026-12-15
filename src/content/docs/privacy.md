---
title: "Privacy policy"
description: "What KiwiPanel does with your data, including the Google Drive backup place: which Google data it can reach, what it stores, where, and how to remove its access."
lastUpdated: 2026-12-15
---

KiwiPanel is software you install and run on your own server. This page says what it does with your data, and what
its optional Google Drive backup place can reach in your Google account. The same policy is published at
[kiwipanel.org/privacy.html](https://kiwipanel.org/privacy.html).

## Who runs what

- **You run KiwiPanel.** It runs on your server, under your control. Your websites, databases, backups, settings and
  passwords stay on that server.
- **KiwiPanel's developers run no service your panel reports to.** We do not receive your files, your backups, your
  settings, your Google sign-in or anything else from your server, and we cannot see them.
- **What your server sends out, and to whom, is set by you.** It checks GitHub for KiwiPanel updates
  (`api.github.com`), downloads the packages it installs from their usual sources, sends alerts to the email,
  Telegram or webhook you configure, and sends backups to the off-server places you add (Cloudflare R2, Backblaze B2,
  an SFTP server, Dropbox, Google Drive, and so on). Each of those services handles the data under its own terms.

## Google Drive

You can add Google Drive as a place for your server's backups. You sign in on Google's own page (at the address the
panel shows, such as google.com/device, with a short code), and you choose to allow KiwiPanel.

### What KiwiPanel can reach

KiwiPanel asks for one Google permission: **"See, edit, create and delete only the specific Google Drive files you
use with this app"** (`drive.file`). It allows:

- the files and folders KiwiPanel itself creates in your Drive, and nothing else: KiwiPanel uses them to store your
  server's backups in one folder, list them, check them, and delete old ones under the retention you set;
- your Drive's account information (your email address, an ID Google gives your account, and your storage use):
  KiwiPanel uses it to show which account holds your backups, recognise that account when you sign in again, and
  tell you when Drive is nearly full.

KiwiPanel **cannot** see, open or change any other file in your Drive, your Gmail, your contacts or anything else in
your Google account.

### What is stored, and where

- **On your server only:** your email address, your Google account ID and the sign-in token Google issues, encrypted
  in the panel's database, and readable only by the server's root account where the backup service uses them. They are not sent to KiwiPanel's developers or anyone else.
- **In your Google Drive:** your backups, **encrypted on your server before they leave it**, with a key that only you
  hold. Google stores the encrypted files; neither Google nor KiwiPanel's developers can read them.
- KiwiPanel does not use Google data for advertising, does not sell or transfer it, and does not use it for anything
  but the backup place you set up. Nobody reads it.

The use of information received from Google APIs will adhere to the
[Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including
the Limited Use requirements.

### Removing access, and your files

- **Remove the place in KiwiPanel** (Backups › Off-server copies): your server stops sending backups there and forgets
  the sign-in. It deletes nothing in your Drive.
- **Remove KiwiPanel's access in your Google account** at
  [myaccount.google.com/permissions](https://myaccount.google.com/permissions) at any time. Every KiwiPanel server
  signed in to that account then stops using it.
- **Your backups stay in your Drive** until you delete them, in Drive itself. You can download and decrypt them
  without KiwiPanel, with your backup key file.

## Your server's own data

KiwiPanel keeps its data (its database, logs, settings and backups) on your server. You can export, back up, move or
delete all of it, and uninstalling the panel leaves your server and its data under your control.

## Changes and questions

We change this page when KiwiPanel's handling of data changes, and update the date at the top. Questions:
open an issue at [github.com/kiwipanel/install](https://github.com/kiwipanel/install/issues).
