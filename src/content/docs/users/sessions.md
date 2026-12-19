---
title: "My sessions"
description: "See where your account is signed in to the panel, and sign out one session or all the others."
lastUpdated: 2026-12-19
---

**My Profile › My sessions** lists every browser where your account is signed in to the panel right now. From there you can sign out one of them, or every one but the browser you are using.

Comes with the release after v0.9.52.

## Quick start

1. Open **My Profile** in the sidebar and choose **My sessions**.
2. Find the session you do not recognise, or no longer use, and press **Sign out** on its row.
3. To end every other session at once, press **Sign out all other sessions**. The browser you are using stays signed in.

## What the list shows

| Column | What it is |
|---|---|
| Browser | The browser and system the session signed in from. The one you are using is marked **This session**. |
| Address | The address it signed in from. |
| Signed in | When it signed in. |
| Ends | When it ends by itself: a session lasts 24 hours from its sign-in. |

The list shows only your own sessions. Sessions made before this page existed are not listed, but **Sign out all other sessions** ends them too.

## Signing a session out

- **Sign out** on a row ends that session. The other browser is signed out at its next click, and its open terminals (website terminal, rescue terminal) close within 30 seconds.
- **Sign out all other sessions** ends every other session of your account, listed or not. A message then says how many were signed out.
- The session you are using has no **Sign out** button here: use the panel's normal sign-out.
- A session that already ended is reported as "That session had already ended."

Changing your password also signs out every other session.

If a sign-in alert names a browser you do not know, sign out all other sessions and change your password.

## Signing another user out

A full administrator can open a user on **Users** and press **Sign out everywhere**. Every session of that user ends at its next click, and their open terminals close within 30 seconds. Their password is not changed.

The usual rules for who may change whom apply: only the root administrator can sign out another administrator, and nobody else can sign out the root administrator.

Each sign-out is recorded, and shows on the account's **My sign-ins** and on **Security › Panel sign-ins**.

## When the page is not available

- **The demo account:** the page says "Not available for the demo account."
- **A server that keeps sessions in memory:** the panel falls back to that when it cannot open its session database. The page then says "Not available: this server keeps sessions in memory." Everything else still works.

## Who can do this

| Who | My sessions | Sign out everywhere |
|---|---|---|
| Root administrator | Their own sessions. | Any user. |
| Administrators | Their own sessions. | Clients only. |
| Clients | Their own sessions. | No. |
| Demo accounts | Not available. | No. |
