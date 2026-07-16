# SMME Team Document Vault

A full-stack document/folder management web app, built to run **online** using entirely
free-tier cloud services:

- **Vercel** — hosts the Next.js app itself
- **Turso** — free online SQLite-compatible database (holds users, folders, file records)
- **Vercel Blob** — free online file storage (holds the actual uploaded files)

## Features
- Dashboard with stats (folders, files, storage used, your role)
- Nested folders/subfolders with color tags
- Real file upload, preview (image/PDF in-browser), download, and print
- File details (size, uploader, date, folder path)
- Role-based access: **Admin** (full access + manage team roles + create new accounts),
  **Editor** (create/upload/delete), **Viewer** (view/download/print only)
- Admin-only folder rename and delete (cascades to subfolders/files)
- Confirmation dialog before deleting any file or folder
- Global search across folders and files
- Star/favorite files
- Modern blue & white theme

---

## Part 1 — Create your free accounts

You'll need three free accounts. Do these first:

1. **GitHub** — [github.com](https://github.com) (you already have this ✅)
2. **Turso** — [turso.tech](https://turso.tech) → sign up (you can sign in with GitHub)
3. **Vercel** — [vercel.com](https://vercel.com) → sign up with your GitHub account

## Part 2 — Create your Turso database

1. Go to [app.turso.tech](https://app.turso.tech) and log in
2. Click **Create Database**, give it any name (e.g. `smme-vault`), pick the region closest to you
3. Once created, open the database and find:
   - The **Database URL** (starts with `libsql://...`)
   - Create a **new Auth Token** (there's usually a "Create Token" button) and copy it
4. Save both values somewhere — you'll paste them into Vercel in Part 4

## Part 3 — Upload your project to GitHub

1. Extract this zip file on your computer
2. Go to [github.com](https://github.com) → click the **+** icon → **New repository**
3. Name it `smme-document-vault` → keep it Private or Public, your choice → **Create repository**
4. On the new repo's page, click **"uploading an existing file"**
5. Drag in everything **inside** the `document-hub` folder **except**:
   - `node_modules` (don't upload this — it's huge and Vercel builds it automatically)
   - `.next` (build output, not needed)
6. Click **Commit changes**

> Tip: if `node_modules` accidentally got included in your zip folder, just don't drag that
> specific folder into the GitHub upload page — only drag the other files/folders.

## Part 4 — Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Click **Import** next to your `smme-document-vault` repository
3. Before clicking Deploy, open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `TURSO_DATABASE_URL` | the `libsql://...` URL from Part 2 |
   | `TURSO_AUTH_TOKEN` | the auth token from Part 2 |
   | `SESSION_SECRET` | any long random text, e.g. `smme-vault-2026-secret-key-change-me` |

4. Click **Deploy** and wait a minute or two
5. Once it's done, click **Continue to Dashboard**

## Part 5 — Enable Vercel Blob (file storage)

1. In your Vercel project, click the **Storage** tab
2. Click **Create Database** → choose **Blob**
3. Give it a name and click **Create** — Vercel automatically connects it to your project and
   adds the `BLOB_READ_WRITE_TOKEN` environment variable for you
4. Go to your project's **Deployments** tab → click the **⋯** menu on the latest deployment →
   **Redeploy** (this makes sure the new Blob token is picked up)

## Part 6 — Seed demo data

This creates the demo accounts and sample folders in your online database. Run this **from your
own computer**, pointed at your online services:

1. On your computer, inside the `document-hub` folder, create a file named `.env.local` with:
   ```
   TURSO_DATABASE_URL="libsql://your-database-name.turso.io"
   TURSO_AUTH_TOKEN="your-turso-auth-token"
   BLOB_READ_WRITE_TOKEN="your-vercel-blob-token"
   ```
   (Use the same Turso values from Part 2. For the Blob token, go to Vercel → Storage → your
   Blob store → **.env.local** tab, and copy the token shown there.)
2. In your terminal:
   ```bash
   npm install
   npm run seed
   ```
3. You should see "Seed complete" with the demo account list.

## You're online!

Visit the URL Vercel gave you (something like `smme-document-vault.vercel.app`) from any device,
anywhere. Log in with:

| Username | Role |
|---|---|
| juan.admin | Admin |
| maria.editor | Editor |
| jose.viewer | Viewer |

Password for all: `password123` — **change these once you're live**, or use the Admin account's
"Manage Access → Add Team Member" feature to create real accounts for your team, and delete or
change the demo ones from the Turso dashboard if needed.

## Running it locally (optional)

You can still run the app on your own computer, pointed at the same online database/storage:
```bash
npm install
npm run dev
```
As long as your `.env.local` file has the Turso and Blob values, it behaves exactly like the
live site — same data, same files.

## Admin capabilities
- **Manage Access** (sidebar) → view all team members, change anyone's role, and
  **create brand-new accounts** right from the UI.
- **Rename or delete folders** — hover over a folder card (or open a folder) to see the
  pencil/trash icons. Deleting a folder also deletes everything inside it.
- All deletions ask for confirmation first.

## Possible next steps
- A dedicated auth provider (e.g. NextAuth/Auth.js) for stronger login security
- A custom domain name pointed at your Vercel deployment
- Trash/recycle bin before permanent delete
- Activity log / notifications
- File versioning
