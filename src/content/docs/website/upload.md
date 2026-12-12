---
title: "File Upload"
description: "Upload files and folders, up to 50 GB each, into a website with the file manager; uploads resume after a lost connection or a panel restart."
lastUpdated: 2026-12-12
---

The file manager's **Upload** sends files from your computer into the folder you are in. Every file goes through a resumable uploader, in 5 MB pieces, so a lost connection or a panel restart does not lose it.

## Quick start

1. Open the website's **Files** tab and go to the folder the files should land in.
2. Press **Upload**. The **Upload Files** dialog opens.
3. Drag files or folders onto it, or press **Select Files** or **Select Folder**.
4. Press **Upload**. Each file shows its own bar; the dialog shows the total, the speed and the time left.
5. When it says "All uploads complete!", the files are in the folder.

Files always go into the current folder. To upload somewhere else, go to that folder first.

## What you can upload

- Any kind of file, up to **50 GB** each. Large files show "Large file upload — files will be uploaded in chunks. This may take a while.", which is only a note.
- Several files at once. Three are sent at a time, the rest wait their turn. Each file is independent: if one fails, the others go on.
- Folders, with everything in them:
  - **Select Folder** uploads what is inside the folder you pick, keeping its subfolders, into the current folder (not the folder itself).
  - **Dropping a folder** onto the dialog uploads the folder itself, with its subfolders.

An uploaded file belongs to the website's user.

## Files that already exist

When a file you upload has the same name as a file already in the current folder, the dialog **Files already exist** lists them and asks:

- **Replace**: the uploads replace the existing files.
- **Keep both**: the uploads get a new name, such as `photo (1).jpg`.
- **Cancel**: back to the upload dialog, nothing sent.

Only names directly in the current folder are checked. Files inside an uploaded folder replace files of the same name in its subfolders without asking.

## While it uploads

- **Closing the dialog** keeps the uploads going. Open it again to see their progress.
- **Cancel upload** stops every running upload. Nothing of an unfinished file is kept.
- **Leaving or reloading the page** asks first, and stops the uploads.
- **A lost connection, or a panel restart** (for example during an update), pauses the uploads. They retry for about two minutes, then go on from where they stopped.
- **After a reload**, pick the same file again for the same folder: the upload goes on from where it stopped instead of starting again.

## Disk space

An upload needs room on the server. Check the website's **Disk Usage** on its overview, or **Home** (the dashboard); administrators also have **System › Storage**.

When disk limits are enforced (**Users › Disk limits**), each file's size is reserved from the client's plan before its first byte. A file that does not fit is refused at once with the plan's figures, and nothing is written. An administrator uploading into a client's website is warned, never refused. See [Disk limits](/users/disk-limits/).

## The rescue file manager

**System › File Manager** uploads the same way, anywhere on the server, as `root`. It is for the root administrator only, with the [rescue token](/features/rescue-token/): each action needs a live rescue unlock. See [Rescue terminal and file manager](/system/rescue-terminal/).

## Who can do this

- A website's **owner** and **administrators**, on the website's **Files** tab, into that website's folders.
- The **root administrator**, in the rescue file manager, with the rescue token.
- Demo accounts cannot upload.

## Troubleshooting

| Message or symptom | What to do |
|---|---|
| "N file(s) failed to upload" with the plan's figures | The client's plan has no room for the file. Delete files or empty the trash (it counts toward the limit), or ask an administrator. |
| A file larger than 50 GB is refused | Split it into parts, or copy it to the server another way. |
| The upload stops and does not resume | The connection was lost for more than about two minutes. Pick the same file again for the same folder: it goes on from where it stopped. |
| "No space left on device" | The server's disk is full. Free some space first. |
| A file does not appear after the upload ended | Reload the file list. Check that you were in the folder you meant. |
| An existing file was replaced | It was inside an uploaded folder, where names are not checked, or you chose **Replace**. A file moved to the trash earlier can be restored from **Trash**; a replaced one cannot. |
