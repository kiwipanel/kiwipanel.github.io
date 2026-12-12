---
title: "Domains"
description: "A website's primary domain and aliases: how they are set, the www form, the DNS records each needs, and how they count toward a plan."
lastUpdated: 2026-12-12
---

A website answers on its **primary domain** and on any **domain aliases** it was given. The domains are chosen when the website is created.

:::caution[The Domains tab does not show your aliases yet]
The **Domains** tab of a website shows the real primary domain, but its **Domain Aliases** list, the dates and the **DNS Configuration** values are sample data, not your website's. **Add Domain**, **Set as Primary** and **Remove** do nothing. Rely on the steps below instead.
:::

## Quick start

1. When you create the website, enter its **Primary domain** and, under **Domain aliases**, every other name it should answer on, such as `www.example.com`. See [Create a website](/website/create/#domain-aliases-optional).
2. At your DNS provider, point every one of those names at this server.
3. On the website's **SSL** tab, request a certificate for all of them (see [SSL certificates](/website/ssl/)).

## Primary domain and aliases

- The **primary domain** is the website's main name. It names the website in the panel and is the basis of its folder and database names. It cannot be changed after creation.
- An **alias** serves the same website. Up to 20 aliases can be given at creation, each following the same rules as the primary domain.
- A domain belongs to one website only on the server, as a primary domain or as an alias.

The domains cannot be added, changed or removed after creation today. To give a website another name, create the website again with it, or use a redirect at your DNS provider.

To see which names a website has, open its **SSL** tab and press **Request Certificate**: **Domains to secure** lists every one of them.

## The www form

KiwiPanel does not add `www.` by itself. If visitors type `www.example.com`, add `www.example.com` as an alias when you create the website, and point its DNS here too. Without it, `www.example.com` does not reach the website.

## DNS records

For each name, primary and aliases, at your DNS provider:

| Type | Name | Value |
|---|---|---|
| `A` | the name, such as `example.com` or `www` | this server's IPv4 address |
| `AAAA` | the same name | this server's IPv6 address, only if the server has one |

Do not copy the values shown in the **DNS Configuration** card of the Domains tab: they are examples, not this server's address. The server's address is the one you use to reach it, or the one your hosting provider shows.

If you add an `AAAA` record, it must point at this server too. Let's Encrypt and many visitors use IPv6 first, so a wrong `AAAA` record makes certificate requests fail even when the `A` record is right.

## Plan limits

A plan's **domains** limit counts every domain of the owner's websites: each primary domain and each alias. A website in [Recently deleted](/website/recently-deleted/) still counts, and its domains stay taken until it is removed for good. See [Plans](/users/plans/).

## Who can do this

Domains are chosen by whoever creates the website: an administrator, or the owner within their plan. The Domains tab can be opened by the owner and every administrator; it changes nothing.

## Troubleshooting

| Symptom | Cause and what to do |
|---|---|
| The Domains tab lists aliases you never added, or none of yours | Its list is sample data. Check the names in the SSL tab's **Request Certificate** dialog. |
| **Add Domain** or **Remove** does nothing | Domains cannot be changed after creation yet. |
| `www.example.com` shows a default page or does not open | `www.example.com` is not an alias of the website, or its DNS does not point here. |
| "A website for this domain already exists. Please choose a different domain." | The name belongs to another website on this server, perhaps one in Recently deleted. |
| The plan's domain limit is reached | Every alias counts as a domain. A deleted website's domains count until it is removed for good. |
