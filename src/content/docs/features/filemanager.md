---
title: "File Manager"
description: "Browse, edit, upload, download, compress, extract and restore a website's files from the browser, and the root administrator's rescue file manager."
lastUpdated: 2026-12-12
---

Every website has a file manager on its **Files** tab, working as the website's own Linux user inside its home folder. The root administrator also has a **rescue file manager** for the whole server.

## Quick start

1. Open **Websites › All Websites**, pick the website, and open its **Files** tab.
2. Click a folder to open it, or type a path in the address bar.
3. Double-click a text file to edit it; right-click any file for every action.
4. Press **Upload** or **Fetch URL** to bring files in.

## Browse

- Sort by name, size or modified date by clicking a column; folders come first.
- The address bar takes a typed path and suggests names as you type.
- Long folders are paged: 50, 100, 250 or 500 items a page, 100 by default. Sort and page size are remembered.
- **Search** finds files by name (not case-sensitive) in the current folder and its subfolders. It shows at most 100 results.
- Every action is on the right-click menu and on each row's menu; tick several rows for the bulk actions.

## File operations

- **New file** and **New folder**.
- **Rename**: double-click a name, Enter to save, Escape to cancel.
- **Copy** and **Move**, one item or many; drag rows onto a folder to move them.
- When the name is already taken in the destination, the page asks before replacing it. Copying a file onto itself is refused.
- **Move to Trash** (see [Trash](#trash)).

## The editor

Text files open in a built-in editor (Ace):

- Several files in tabs, with a dot on a tab that has unsaved changes. Close a tab with its cross, a middle-click or `Ctrl+W` / `Cmd+W`.
- A file tree beside the editor: toggle it with `Ctrl+B` / `Cmd+B`, resize it by dragging. Right-click in it for New File, New Folder, Rename and Delete.
- Save with `Ctrl+S` / `Cmd+S`. Closing with unsaved changes asks first.
- Find and replace (`Ctrl+F`, `Ctrl+H`), code folding, a language selector, tab size (2 spaces, 4 spaces, Tab), word wrap and font size. The font size, wrap and tab size are remembered.
- Saving keeps the file's permissions.

Files that cannot be shown as text (most binaries) are not opened in the editor: download them instead.

## Upload and download

- **Upload** sends files and folders, up to 50 GB each, and resumes after a lost connection or a panel restart. See [File Upload](/website/upload/).
- **Fetch URL** has the server download a file from a web address into the current folder. See [Download Remote File](/website/download/).
- **Download** sends a file to your computer. A download can be resumed, and video and audio play in the browser with seeking.

## Preview

- Images open in a preview.
- Video and audio play in the browser.
- **Archives** can be looked into without extracting them.

## Compress and extract

**Compress** makes a `.zip` of the selected files and folders, optionally protected by a password. It is the only format the file manager writes.

**Extract** opens:

| Format | Notes |
|---|---|
| `.zip` | A password-protected zip asks for its password. |
| `.tar`, `.tar.gz` / `.tgz`, `.tar.bz2`, `.tar.xz` | |
| `.gz`, `.bz2`, `.xz` (a single file) | Decompressed beside the original, which is kept. |
| `.7z`, `.rar` | Password-protected ones ask for their password. |

Extracting replaces files of the same name in the destination without asking.

## Trash

**Move to Trash** moves an item to the website's trash, a `.trash` folder in its home that only the website's user can read. **Trash** in the toolbar lists it:

- **Restore** puts an item back where it was.
- **Delete** removes one item for good; **Empty Trash** removes everything.
- Items are removed for good 30 days after they were trashed.

Trashed files still count toward the client's disk use. When disk limits are enforced and the client is at its limit, the page warns and offers to delete permanently instead.

## Permissions and ownership

- **Permissions**: read, write and execute as checkboxes, with the octal value shown. For a folder, **Apply recursively (for directories)** changes everything inside it too.
- **Ownership** (administrators only): change a file's owner and group, one item or many.
- The website's home folder itself cannot have its permissions or owner changed here: KiwiPanel keeps it closed to other websites.

## Properties

**Properties** shows a file's size, permissions, owner, dates, and its MD5 and SHA-256 checksums. For a folder, **Calculate** measures its size.

The size of the whole website is on its **Overview** tab, in the **Disk Usage** card. It is measured in the background, so it can be up to about ten minutes old, and shows "Measuring…" until the first measurement is done.

## Disk limits

When disk limits are enforced (**Users › Disk limits**), a client's writes that add data are checked against the room left in their plan before they start: saving a larger file, copying, extracting, compressing, uploading and fetching from a URL. A write that does not fit is refused with the plan's figures, and nothing is changed. An administrator working in a client's website is warned, never refused. See [Disk limits](/users/disk-limits/).

## Rescue file manager

The rescue file manager, **System › File Manager**, works as `root` on the whole server: for repairs when something outside the websites is broken. It is also on the dashboard's **Quick Actions** card.

- Only the root administrator can use it, and only with a live [rescue unlock](/features/rescue-token/): the page asks for the rescue token unless the session is already unlocked. An unlock lasts 15 minutes after its last use, 60 minutes at most.
- It has the same features as a website's file manager: editor, upload, Fetch URL, compression, search, trash and permissions.
- Lost the token? Run `kiwipanel rescue-token rotate` in a root shell. See [Lost the token](/features/rescue-token/#lost-the-token).

The rescue terminal and file manager are described together in [Rescue terminal and file manager](/system/rescue-terminal/).

## Who can do this

- A website's **owner** and **administrators** use its **Files** tab, inside the website's home folder. Everything is done as the website's Linux user.
- **Ownership** changes are for administrators.
- The **rescue file manager** is for the root administrator, with the rescue token.
- **Demo accounts** can browse and read, but not change anything.

## Troubleshooting

| Message or symptom | What to do |
|---|---|
| "Password required or incorrect password" when extracting | The archive is password-protected: enter its password. |
| A save, copy or extract is refused with the plan's figures | The client's plan has no room. Delete files or empty the trash, or ask an administrator. |
| A file does not open in the editor | It is not a text file the editor knows. Download it instead. |
| Disk Usage shows an old figure | It is measured in the background and can be up to about ten minutes old. |
| Files were replaced after extracting | Extracting replaces files of the same name without asking. Extract into an empty folder to avoid it. |
| The rescue file manager asks for a token | The session's rescue unlock ended. Enter the rescue token again. |
