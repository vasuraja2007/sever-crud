# Todo App — CRUD + Login

A todo list where every person has their own account and sees only their own todos.

Built with **HTML, CSS, JavaScript, Node.js, Express, MongoDB**.

---

## What we are building

```
Browser  ->  fetch()  ->  Express  ->  Mongoose  ->  MongoDB
```

Four pages:

| Page            | What it does                     |
| --------------- | -------------------------------- |
| `index.html`    | welcome page                     |
| `register.html` | create an account                |
| `login.html`    | log in                           |
| `todos.html`    | add / edit / delete your todos   |

---

## PART 1 — MongoDB Atlas

We need a database on the internet. Atlas gives us one for free.

1. Go to **https://www.mongodb.com/cloud/atlas/register** and create an account.
2. Create a **free** cluster (the M0 one). Pick any region near you.
3. On the left, click **Database Access** → **Add New Database User**
   - Username: anything you like (write it down)
   - Password: **use only letters and numbers** — special characters break the
     connection string
   - Role: **Read and write to any database**
4. On the left, click **Network Access** → **Add IP Address**
   - Choose **Allow Access from Anywhere** (`0.0.0.0/0`)
   - We need this because when we deploy later, our app's IP address keeps changing
5. Go back to **Database** → click **Connect** → **Drivers**
6. Copy the connection string. It looks like this:

```
mongodb+srv://myuser:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
```

7. Fix two things in it:
   - Replace `<password>` with your real password
   - Add the database name `crud` before the `?`

Final result:

```
mongodb+srv://myuser:mypassword123@cluster0.abcde.mongodb.net/crud?retryWrites=true&w=majority
```

---

## PART 2 — Set up the project

Open the project folder in VS Code, then open a terminal (`Ctrl` + `` ` ``).

```bash
npm install
```

This installs everything listed in `package.json`:

| Package           | What it is for                          |
| ----------------- | --------------------------------------- |
| `express`         | the web server                          |
| `mongoose`        | talks to MongoDB                        |
| `bcryptjs`        | scrambles passwords                     |
| `express-session` | remembers who is logged in              |
| `connect-mongo`   | keeps sessions in MongoDB               |
| `dotenv`          | reads our secret values from `.env`     |
| `nodemon`         | restarts the server when we save a file |

Now make your `.env` file. Copy `.env.example` and rename the copy to `.env`,
then paste your own values in:

```
MONGODB_URI=mongodb+srv://myuser:mypassword123@cluster0.abcde.mongodb.net/crud
SESSION_SECRET=any-long-random-text-you-want
```

> **Never put your password directly in a `.js` file.**
> `.env` is listed in `.gitignore`, so it never goes to GitHub.

---

## PART 3 — Run it

```bash
npm run dev
```

You should see:

```
Server running on http://localhost:3000
Connected to MongoDB
```

Open **http://localhost:3000** in your browser.

To stop the server, press `Ctrl` + `C`.

---

## The API we are building

| Method   | Address               | What it does                |
| -------- | --------------------- | --------------------------- |
| `POST`   | `/api/auth/register`  | create an account           |
| `POST`   | `/api/auth/login`     | log in                      |
| `POST`   | `/api/auth/logout`    | log out                     |
| `GET`    | `/api/auth/me`        | who am I?                   |
| `POST`   | `/api/todos`          | **C**reate a todo           |
| `GET`    | `/api/todos`          | **R**ead my todos           |
| `PUT`    | `/api/todos/:id`      | **U**pdate a todo           |
| `DELETE` | `/api/todos/:id`      | **D**elete a todo           |

---

## PART 4 — Put it on the internet (Render)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "My todo app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

Check on GitHub that **`.env` is NOT there**. If you can see it, stop and tell
your instructor — your database password is public.

### Step 2 — Deploy on Render

1. Go to **https://render.com** and sign up with GitHub
2. Click **New** → **Web Service**
3. Pick your repository
4. Fill in:

   | Field             | Value            |
   | ----------------- | ---------------- |
   | Runtime           | Node             |
   | Build Command     | `npm install`    |
   | Start Command     | `node server.js` |
   | Instance Type     | Free             |

5. Open **Advanced** → **Add Environment Variable**, and add both:

   ```
   MONGODB_URI  = (your connection string)
   SESSION_SECRET = (your random text)
   ```

   Render does not get your `.env` file — that is the whole point of `.gitignore`.
   You have to type these in here.

6. Click **Create Web Service** and wait a few minutes.

You get one address, like `https://my-todo-app.onrender.com`, and it serves
**both** the web pages and the API. There is nothing else to deploy.

> **Note:** free Render apps go to sleep after about 15 minutes with no
> visitors. The next visit takes around 50 seconds to wake up. This is normal.

---

## When something goes wrong

| What you see                                          | What it usually means                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `MongoDB connection error: ... IP that isn't whitelisted` | Atlas → **Network Access** → add `0.0.0.0/0`                                       |
| `MongoDB connection error: bad auth`                  | Wrong username or password in `.env`                                                   |
| `Cannot find module 'express'`                        | You forgot `npm install`                                                               |
| `req.body is undefined`                               | Missing `app.use(express.json())`                                                      |
| Page loads but nothing happens                        | Open DevTools (`F12`) → **Console** tab and read the red text                          |
| Always sent back to the login page                    | Not logged in, or the session cookie was blocked                                       |
| `EADDRINUSE`                                          | The server is already running in another terminal                                      |

---

## A note on the folder structure

Most tutorials split the backend into `routes/` and `middleware/` folders.
We deliberately keep **everything in one `server.js`**, so you can read the
whole backend from top to bottom without jumping between files. Splitting it up
is a good next step once the ideas are clear.

---

## What we left out on purpose

These are all real things in real apps. They were skipped so the main ideas stay visible:

- email verification
- forgot password / password reset
- rate limiting (stopping someone guessing passwords over and over)
- CSRF protection
- input validation libraries
- `secure: true` cookies (HTTPS only)
