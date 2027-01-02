---
title: "App (your own program)"
description: "Run a Node.js, Python or Go program for a website: KiwiPanel starts it as the website's user, keeps it running, and only that website can reach it."
lastUpdated: 2027-01-02
---

A proxy website's **Settings › App** runs the website's own program: a Node.js server, a Next.js site, a Python application, a Go binary, anything that listens on a port. KiwiPanel starts it as the website's Linux user, starts it again when it ends or the server reboots, and the website serves it.

On `main`, in the next release. You do not write a systemd service yourself any more.

**App or Node.js?** This page is about the program KiwiPanel runs for a website, in any language. Which Node.js version that program uses is a separate choice: see [Node.js](/website/nodejs/). On a proxy website it is the last line of the App card (**Node.js for this App … Change**).

![A visitor asks for shop.example.com; the web server, OpenLiteSpeed, passes the request to the App's port on this server, 127.0.0.1:20003. The App is your program in the website's app folder, running as the website's own user. KiwiPanel starts it, starts it again when it ends or the server reboots, and stops it at its memory limit. Another website on the same server and another machine cannot connect to the App's port: only this website, the web server and root can.](/static/app_how.svg)

## Quick start

1. Create a website of type **Reverse proxy** (any backend address; it is replaced in step 4).
2. Put your program in the website's `app/` folder: file manager, [SFTP](/website/sftp/) or the [terminal](/website/terminal/).
3. Open the website's **Settings** tab and choose **App**. Press an example (Node.js, Next.js, Python, Go) or type the **start command**, for example `node server.js`.
4. Press **Save**. The website's Proxy Backend now points at the App's port.
5. Press **Start**. The card says **Running, listening on port …** when visitors can reach it.

![The App card of a running program: Running, listening on port 20003, using 92 MB of 256 MB; the buttons Restart, Stop, Run install, Run build, Change and Hide output; Build finished; the start command npm start, the port from KiwiPanel, the memory limit, the install and build commands, the variables by name with secrets marked, the folder app/; and the program's live output](/static/app_card_running.png)

## The start command

The command runs in the `app/` folder, as the website's user, and must stay in the foreground (no `&`, no `pm2 start`: KiwiPanel is what keeps it running).

| Program | Start command |
|---|---|
| Node.js | `node server.js` or `npm start` |
| Next.js | `npm start` (after **Run install** and **Run build**) |
| Python (gunicorn) | `venv/bin/gunicorn -b 127.0.0.1:$PORT app:app` |
| Python (uvicorn) | `venv/bin/uvicorn app:app --port $PORT` |
| Go or another binary | `./server` |

`node`, `npm` and `npx` are the [Node.js version chosen for the website](/website/nodejs/). Python is the server's own `python3`; on Debian and Ubuntu a virtual environment needs the `python3-venv` package, which the root administrator installs once (`apt install python3-venv`): until then **Run install** fails and its output says so.

## The port

- **A port from KiwiPanel** (the default): the program reads it from the `PORT` variable, as most frameworks do.
- **The program has its own port**: for a program whose port is fixed in its own settings. Type that port.

Either way, only this website's user, the web server and root can connect to the port. Another website on the same server cannot, and neither can another machine, even when the program listens on every address (`next start` does). A second website cannot be pointed at your App's port either.

## Variables and secrets

Variables are given to the program as environment variables. Tick **Secret** for a password or key: it is stored encrypted, never shown again, and never written into a file the website's user can read. To change a secret, type a new value; leave it empty to keep it.

`PORT`, `HOME` and `PATH` are set by KiwiPanel. `NODE_ENV` is `production` unless you set it.

### A `.env` file works too

If your program reads a `.env` file from its own folder, it works here as it does anywhere: put the file in `app/` and leave the card's variables empty. For example `node --env-file=.env server.js`, or a Python or Go program that loads the file itself.

| | `.env` file in `app/` | Variables on the card |
|---|---|---|
| Reading the values later | Yes: file manager, SFTP or terminal | Plain values under **Change**; secrets never |
| Comes with backups and moves | Yes | No: set again on the new server |
| Secrets stored encrypted | No: plain text in the file | Yes |
| Secrets in every website backup | Yes | No |

Keep the file at mode `600`. When a name is set in both places, the card's variable usually wins, because most `.env` loaders keep a variable that already exists.

![The App card after Change: the start command, the port choice (a port from KiwiPanel read from PORT, or the program's own port), three variables of which two are secrets whose values show only the word kept, the memory limit, the install and build commands, and the buttons Save, Save and restart, Cancel and Remove the App](/static/app_card_change.png)

## Install and build

Under **Memory limit, install and build commands** you can give two optional commands, for example `npm ci` and `npm run build`. They run only when you press **Run install** or **Run build**: as the website's user, in the `app/` folder, with up to 1 GB of memory and 30 minutes, one at a time per website. The card shows whether the last one finished or failed, and its output.

They get the plain variables and never a secret, because they run other people's code (every package's install script).

## What the card tells you

| The card says | What it means |
|---|---|
| Running, listening on port … | Visitors reach the program. |
| Running, but not listening on port … yet | The program runs but does not accept connections on its port: the website answers 503. Check that it reads `PORT`, or its own port. |
| Not running | The program ended. The card says why: it ended by itself, used more memory than its limit, the command was not found, or it ended 10 times in a row and is no longer started. **Show output** has what it printed. |
| Stopped | You stopped it. It stays stopped after a reboot. |
| Stopped: the website is suspended | It starts again when the website is resumed. |

A saved change is used at the next **Restart** (or press **Save and restart**). When a change moves a running App to another port and the program does not listen there within 30 seconds, KiwiPanel puts the previous settings back and says so.

## Output

**Show output** opens the program's output on the card and follows it: new lines appear as the program prints them, without a reload. Scroll up to read earlier lines; scroll back to the end to follow again. The same goes for **Run install** and **Run build** while they run.

## Memory

Each App has a memory limit (256 MB on a server under 4 GB, 512 MB otherwise; you can change it). At the limit the program is stopped and started again, and the card says so. All Apps on a server share half its memory; their limits may add up to more than that, and then, when the Apps together reach the shared limit, one of them is stopped.

## Who may set up an App

An administrator always may. A website's owner may when their **plan** includes it: on the plan's form (**Users › Plans**), tick **Clients may run an App on their proxy websites**. It is off for every plan until you tick it, because an App is the owner's own program, running all the time.

Taking the tick away, or moving a client to a plan without it, stops no App that runs. Its owner can no longer start or change it; an administrator still can.

## Alerts

[Alerts](/settings/notifications/) tell you when a website's App should run and does not.

## Good to know

- The program serves its own static files. OpenLiteSpeed reads nothing in `app/`.
- Backups copy the whole website folder, so the program's files come back with a restore.
- **Moving to another server.** The program's files and the website's databases arrive with the website. The App's settings and its variables do not, and secrets never leave the server this way. The import's summary names what to set up again: the start command, the port, and the names of the variables and secrets to type. Until you do, the website answers 503.
- **Databases.** The program can use the website's MariaDB database, at `127.0.0.1:3306` or through the socket `/run/mysqld/mysqld.sock`. Create the database on the website's Database tab and give the program its name, user and password as variables (the password as a secret). Install and Build never receive secrets, so run database migrations when the program starts.
- **WebSockets.** Turn on **WebSocket support** on the website's **Settings › Proxy Backend** (or when creating the website). Without it a WebSocket request reaches the program as an ordinary request and usually gets a 404. Streaming answers (server-sent events) need no switch.
- **Python.** What the program prints shows in the output at once: KiwiPanel sets `PYTHONUNBUFFERED=1` (set the variable yourself, empty, to turn that off).
- Removing the App (under **Change**) stops the program and forgets its settings and secrets. The files in `app/` stay.
- Moving from a service you wrote yourself: stop and disable your own service first (the card refuses to start while another program holds the port), then set up the App with the same command and port.
- A program that needs to reach another website's App cannot: each App is private to its website.
