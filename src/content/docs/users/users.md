---
title: "Users"
description: "Create clients and administrators, see what a client gets on the server, suspend, edit and delete accounts, and change your own email and password."
lastUpdated: 2026-12-12
---

The **Users** menu holds every account that can log in to the panel: the administrators who run the server and the clients (website owners) whose websites it hosts.

## Quick start

1. Open **Users › Plans** and make a plan for your clients (a fresh server has only the unlimited **Admin** plan). See [Plans](/users/plans/).
2. Open **Users › Create User**.
3. Type a username, an email and a password (or press **Generate Strong Password**), keep the role **Client**, choose the plan, and press **Create User**.
4. Give the client the panel's address, the username and the password. They log in and see only their own websites.

## Roles

| Role | Shown as | What it can do |
|---|---|---|
| Root administrator | **Root Admin** | Everything. The first administrator, made by the installer. The only one who can create, edit, suspend or activate other administrators, and the only one who can enter the [rescue token](/features/rescue-token/). |
| Administrator | **Admin** | Everything on the server except managing other administrators. Not limited by any plan. Owns no websites. |
| Client | **User** | Their own websites only, within their plan. |

A **demo account** is an administrator that can look at every page and change nothing (see [Demo accounts](#demo-accounts)).

**The role cannot be changed after the account is made.** A client has an account on the server and a home folder; an administrator has neither. To turn one into the other, make a new account.

## Create a client

**Users › Create User** (or **Add User** on the users list):

- **Username**: 3 to 32 characters, lowercase letters, numbers and underscores. It is the login name and cannot be changed later.
- **Email Address**: required, and not used by another account.
- **Password** and **Confirm Password**: at least 8 characters. **Generate Strong Password** fills both with 16 random characters and shows them.
- **User Role**: **Client**.
- **Account Status**: **Active** (can log in now) or **Inactive** (cannot log in until activated).
- **Plan**: one of the active plans.

You can also make a client without leaving the website wizard: **New Client** next to the owner field on **Websites › Create Website**. There the password may be left blank; a strong one is generated and shown **once**, in that dialog. See [Create a website](/website/create/).

### What a client gets on the server

When a client is created, KiwiPanel also makes:

- a Linux account named `client_<number>` (the number is the user's ID on the users list), with its own group and a user ID from 10000 up;
- a home folder named after the panel username, `/home/<username>`.

Nobody logs in to the server as `client_<number>`: it exists so the client's files are kept apart from other clients'. Each website the client owns then gets its own Linux user and folder inside that home (`/home/<username>/<website user>/`), so one website's code cannot read another's files. The users list and **User Details** show the home folder under **Home Directory**.

If the server account could not be made, the user is still created and the list says "User created but failed to create client home" or "User and client home created but failed to create system user", with the reason.

## Create an administrator

Only the **root administrator** can do this. On **Users › Create User**, choose **Admin** as the role. Other administrators see the choice greyed out with "Only root admin can assign this role".

An administrator gets no Linux account and no home folder. Choose any plan: plans do not limit administrators.

## The users list

**Users › Users List** shows every account with its email, role, home folder, number of websites, plan, status and creation date. Search by username or email, and filter by role and status.

Under each client's plan the list shows the plan's use, for example `2/3 websites · 2/2 domains · 1/∞ databases` and `850 MB/1 GB storage · 1.2 GB/2 GB backups`. The plan's badge turns orange near a limit and red at one. See [Disk limits](/users/disk-limits/) for the storage figures.

Click a row to open **User Details**.

## User Details

`/users/<id>` shows the account (ID, username, email, role, status, plan, home folder, number of websites, created, last login) and, for a client, a **Plan use** card: websites, domains, databases, storage and backups against the plan, with the files and databases sizes behind the storage figure.

From here: **Edit User**, **View Websites** (a client's websites), and **Actions › Suspend User**, **Activate User** or **Delete User**.

## Edit a user

**Edit User** changes the email, the password (leave it blank to keep the current one), the account status and the plan. The username and the role are shown but cannot be changed.

When you move a client to a plan smaller than what they already use, the page warns: "This client already has 3 websites (the plan allows 2). What they have stays; KiwiPanel refuses more until they are under the limit." Nothing is deleted.

## Suspend and activate

Suspend a user from the list's row menu, **User Details**, or **Account Status** on **Edit User**. A suspended user:

- is signed out and cannot log in;
- cannot be chosen as the owner of a new website.

Their websites stay online. **Activate** gives the login back.

Comes with v0.9.52: a suspended client's website cron jobs pause, and run again when the client is activated.

The rules:

- Nobody can suspend the root administrator, and nobody can suspend their own account.
- Only the root administrator can suspend or activate another administrator.

## Delete a user

Open the dialog from the list's row menu (**Delete**) or from **Delete User** on **Edit User**. It lists what will be removed and asks you to type the username.

For a client, deleting removes:

- the panel login and its settings;
- the Linux account `client_<number>` and its group;
- the home folder **with every file in it**.

Backups on the server are not touched: **Backups › This server** lists them as leftovers.

The delete is refused when:

- the client still owns a website. Delete their websites first. A website waiting in [Recently deleted](/website/recently-deleted/) still counts until it is deleted permanently;
- the account is an administrator: administrators cannot be deleted (suspend them instead);
- it is your own account;
- the server account cannot be removed (something is still mounted inside the home, a website still serves from it, or the agent did not answer). The page says "Not deleted: the client's account on the server (Linux user client_N and its home folder) could not be removed, so nothing was changed", with the reason, and you can try again.

## Protections for administrators

**The root administrator** cannot be locked out:

- No other administrator can open or save the root administrator's **Edit User** page.
- The root administrator, editing their own account, can change only the email and the password. Role, status and plan are greyed out ("As the root administrator, you can only change your password and email").
- The root administrator cannot be suspended or deleted.

If the root administrator's password is lost, reset it on the server: see [Reset the admin password](/features/resetpassword/).

**Other administrators** are protected from each other: only the root administrator can edit, suspend or activate an administrator. Each administrator can still edit their own account.

## Demo accounts

A demo account sees every page an administrator sees and can change nothing: every save or delete is refused with a **Demo Mode · Action Restricted** notice, and the sidebar shows "Demo Mode - Read Only".

No page makes one. To make one, the root administrator creates an administrator named, for example, `demo`, then on the server runs:

```bash
sqlite3 /opt/kiwipanel/data/kiwipanel.db "UPDATE users SET level = 0 WHERE username = 'demo';"
```

The change applies at the account's next login. Give the demo account no secret you care about: it can read every page.

## My Profile

Every account has **My Profile** in the sidebar (`/profile`), with three tabs:

- **Account**: username, email, role and last login.
- **Update Email**: the email used for account notifications.
- **Change Password**: the current password, then a new one with at least 8 characters, an uppercase letter, a lowercase letter, a digit and a special character. It may not contain your username or be a common password. After a change you are signed out and log in again with the new password.

## Who can do this

- **Any administrator**: create clients, list, view, edit, suspend, activate and delete clients.
- **Root administrator only**: create administrators, and edit, suspend or activate other administrators.
- **Everyone**: **My Profile** for their own account.
- **Demo accounts**: view only.

## Troubleshooting

| Problem | What to do |
|---|---|
| "Plan is required" or "Choose one of the active plans listed" | Pick a plan. An inactive plan cannot be given to a new user: make it active on its edit page, or choose another. |
| "Username already exists" or "Email already in use" | Each username and email is used by one account only. |
| "Cannot delete user with existing websites" | Delete the client's websites first, including any in **Websites › Recently deleted**. |
| "Admin users cannot be deleted" | Administrators are never deleted. Suspend the account instead. |
| "Only root administrator can suspend admin users" | Log in as the root administrator. |
| A client was created, but with a warning that the client home or system user failed | The panel account exists without its account on the server. The warning carries the reason. Check that the agent is running (`systemctl status kiwipanel-agent`). |
| A suspended client's website still answers | That is expected: suspending stops the login, not the websites. To take a website offline, delete it (it waits in Recently deleted) or protect it with a password. |
