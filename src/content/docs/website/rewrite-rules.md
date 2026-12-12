---
title: "Rewrite rules"
description: "Add redirects and internal rewrites to a website in the web server's configuration, where they apply before the website's own .htaccess."
lastUpdated: 2026-12-12
---

The **Rewrite Rules** tab adds redirects and internal rewrites to a PHP or static website. KiwiPanel writes them into the web server's configuration, not into a file of the website, so no application or upload can overwrite them.

## Quick start

To send `/old-page` to `/new-page` with a permanent redirect:

1. Open **Websites › your site › Rewrite Rules** and press **Add Rule**.
2. **Type**: **Redirect**. **Pattern**: `^old-page$`. **Target**: `/new-page`.
3. Leave the flags unticked (a redirect gets `R=301,L`), and press **Save rule**.
4. Open `https://your-domain/old-page`: the browser lands on `/new-page`.

## Rules and the `.htaccess`

OpenLiteSpeed applies only the rewrite rules of a `.htaccess`, never Apache directives (`Header`, `ExpiresByType`, `Order`/`Deny`, `AuthType`, `php_value`, `Options`). A changed document-root `.htaccess` is applied within about a minute (seconds when saved in the file manager). KiwiPanel's own rules (Rewrite Rules tab, WordPress hardening, Force HTTPS) live in the web server's configuration and win over the `.htaccess`.

So a rule on this tab applies before the `.htaccess`, and wins when both match the same path. Keep an application's own rules, such as WordPress permalinks, in its `.htaccess`; put redirects that must hold whatever the application does here. To see which lines of a `.htaccess` OpenLiteSpeed applies, use [.htaccess Check](/website/htaccess-check/).

## Writing a rule

| Field | What to enter |
|---|---|
| **Type** | **Redirect**: the visitor's browser is sent to the target (a 301 or 302). **Rewrite**: the request is served from the target without the address changing. |
| **Pattern (regex)** | A regular expression matched against the path **without its leading slash**, as in a `.htaccess`: `/old-path/x` is matched as `old-path/x`. Write `^old-path/(.*)$`, never `^/old-path/(.*)$`. |
| **Target** | Where to go. `$1`, `$2` are the parts captured by the pattern. A full address (`https://example.org/$1`) for another site. |
| **Flags** | See below. |
| **Note (optional)** | Up to 500 characters, for you. |
| **Rule enabled** | Unticked, the rule is kept but not applied. |

A pattern, target or condition cannot contain spaces: match a space with `\s` in a pattern, write `%20` in a target. Add one rule per entry; a block of rules pasted into one field is refused.

### Flags

| Flag | Meaning |
|---|---|
| `L` | Last: stop at this rule when it matches. |
| `R`, `R=301`, `R=302`, `R=303`, `R=307` | Redirect, with that status. |
| `QSA` | Keep the request's query string and add the target's. |
| `NC` | Match the pattern without regard to case. |
| `NE` | Do not escape special characters in the target. |
| `F` | Forbidden: answer `403`. |
| `G` | Gone: answer `410`. |

At most 8 flags on a rule. A **Redirect** with no status flag gets `R=301,L`. `F` and `G` need the type **Rewrite**: a redirect cannot also refuse the request. Other flags (such as `P`, `H=` or `T=`) are refused.

Example, refuse every request for `/backup.zip`: type **Rewrite**, pattern `^backup\.zip$`, target `-`, flag `F`.

## Order

Rules apply in the order of the **#** column, which is the order they were added. The page cannot reorder them: to move a rule, delete it and add it again.

## Edit, turn off, delete

- **Edit** opens the rule in the same form.
- Untick **Rule enabled** to keep a rule without applying it.
- **Delete** asks "Delete this rewrite rule?" first.

Each save is checked by OpenLiteSpeed before it is applied. If OpenLiteSpeed refuses it, nothing is changed and the page says "Not saved: OpenLiteSpeed refused the rule, nothing was changed." with OpenLiteSpeed's reason.

## WordPress hardening lines

When the [WordPress Toolkit](/wordpress/toolkit/)'s hardening is on for the website, its lines are shown at the top under **Hardening from the WordPress Toolkit (applied first)**, read-only. They apply before the rules below them. Change them on the Toolkit's page; saving a rule here keeps them.

## Who can do this

The website's owner and every administrator may add, change and delete rules when the owner's plan allows **URL rewrite rules** (see [Plans](/users/plans/)). When it does not, every save is refused with "This feature is not included in your plan". A demo account cannot save.

The tab is on PHP and static websites. A proxy website has none: its requests go to the backend.

## Troubleshooting

| Symptom | Cause and what to do |
|---|---|
| "the pattern is matched against the path without its leading slash…" | Remove the `/` after `^`. |
| "a pattern, target or condition cannot contain spaces…" | One rule per entry; use `\s` or `%20` for a space. |
| "a Redirect rule cannot carry F (forbidden) or G (gone)…" | Choose the type **Rewrite** for a rule that refuses the request. |
| "pattern is not a valid regular expression" | Check brackets and escape `.` as `\.` where a dot is meant. |
| "flag is not in the allowlist" | Only the flags listed above are accepted. |
| "Not saved: OpenLiteSpeed refused the rule, nothing was changed. It said: …" | OpenLiteSpeed found the rule invalid. Correct it as its message says. |
| "This feature is not included in your plan" | The owner's plan does not allow rewrite rules. An administrator can allow it on the plan. |
| A warning that the managed rewrite block "has been edited outside the panel" | Someone changed the website's web server configuration by hand. An administrator must put it back before rules can be applied. |
| A warning after a save, with the rule listed | The rule was stored but could not be applied to the web server, for example because KiwiPanel's agent did not answer. Save any rule again later to apply them all. |
| A rule never matches | The pattern starts with `/`, or another rule above it with `L` matched first. |
