# Blog Management Application

A full-stack blog manager. Create, view, edit and delete posts, each with a **title**, **description**, **image** and **publish date**. Built with **Next.js (TypeScript)**, **Express.js** and **MySQL**.

## Demo

https://github.com/user-attachments/assets/02b1df3b-05e2-4d3d-8fa4-b10a64ce2b7a

## Features

- Add, edit and delete blog posts
- Homepage listing all posts as cards (newest first)
- Individual post detail page
- Image upload with live preview (JPG, PNG, WebP, max 2 MB)
- Form validation on both the client and the server, with inline error messages
- Edit keeps the existing image unless a new one is chosen
- Delete confirmation dialog
- Old image files are removed from disk when a post is deleted or its image is replaced
- Responsive layout (3 columns, 2 columns, 1 column)
- Friendly empty state, 404 page and server-error messages

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, plain CSS |
| Backend | Node.js, Express.js |
| Database | MySQL 8.4 (`mysql2` with a connection pool) |
| Uploads | Multer (files stored in `backend/uploads/`) |

## Project Structure

```
blog-app/
├── backend/
│   ├── src/
│   │   ├── db.js              # MySQL connection pool
│   │   ├── upload.js          # Multer config (type + size limits)
│   │   ├── server.js          # Express app, CORS, static uploads
│   │   └── routes/posts.js    # CRUD routes + validation
│   ├── uploads/               # Uploaded images (git-ignored, .gitkeep kept)
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── page.tsx                   # Homepage (all posts)
│   │   ├── posts/new/page.tsx         # Add post
│   │   ├── posts/[id]/page.tsx        # Post details
│   │   ├── posts/[id]/edit/page.tsx   # Edit post
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/                    # PostCard, PostForm, DeleteButton
│   ├── lib/                           # api.ts (helpers), types.ts
│   ├── .env.example
│   └── package.json
├── database/
│   └── schema.sql
└── README.md
```

---

## Prerequisites

- **Node.js 20.9 or newer** (required by Next.js 16) and npm
- **MySQL 8.x** (8.4 LTS recommended). Download: https://dev.mysql.com/downloads/mysql/
- **Git**

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Shubz284/blog_app.git
cd blog_app
```

### 2. Set up the database

Make sure the MySQL server is running, then create the database and table using **one** of these:

**Option A: MySQL Workbench**
1. Connect to your local server.
2. Open `database/schema.sql` (File, Open SQL Script).
3. Click the lightning icon to run it.

**Option B: MySQL command line**
```bash
mysql -u root -p
```
then, inside the MySQL prompt:
```sql
SOURCE database/schema.sql;
```
(On macOS/Linux/Git Bash you can also run `mysql -u root -p < database/schema.sql`.)

Verify:
```sql
USE blog_db;
SHOW TABLES;
```
You should see the `posts` table.

### 3. Set up the backend

```bash
cd backend
npm install
```

Create your environment file from the example:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows (Command Prompt)
copy .env.example .env
```

Open `.env` and set `DB_PASSWORD` to your MySQL root password, then start the server:

```bash
npm run dev
```

The API runs at **http://localhost:5000**. Test it by opening http://localhost:5000/api/posts, which should return `[]` or a list of posts.

### 4. Set up the frontend

Open a **second terminal**:

```bash
cd frontend
npm install
```

Create the environment file:

```bash
# macOS / Linux / Git Bash
cp .env.example .env.local

# Windows (Command Prompt)
copy .env.example .env.local
```

Start the app:

```bash
npm run dev
```

Open **http://localhost:3000**.

### Production build (optional)

```bash
cd frontend
npm run build
npm start
```

---

## Environment Variables

**`backend/.env`**

| Variable | Description | Default / example |
|---|---|---|
| `PORT` | API port | `5000` |
| `DB_HOST` | MySQL host | `localhost` |
| `DB_USER` | MySQL user | `root` |
| `DB_PASSWORD` | MySQL password | *(your password)* |
| `DB_NAME` | Database name | `blog_db` |
| `FRONTEND_URL` | Allowed CORS origin (no trailing slash) | `http://localhost:3000` |

**`frontend/.env.local`**

| Variable | Description | Default / example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API | `http://localhost:5000` |

> `.env` files are git-ignored. Only the `.env.example` files are committed.

---

## Database Schema

```sql
CREATE DATABASE IF NOT EXISTS blog_db;
USE blog_db;

CREATE TABLE IF NOT EXISTS posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  image VARCHAR(255) NOT NULL,       -- stored filename, served from /uploads
  publish_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

The full script is in [`database/schema.sql`](database/schema.sql).

---

## API Reference

Base URL: `http://localhost:5000`

| Method | Endpoint | Description | Success |
|---|---|---|---|
| GET | `/api/posts` | List all posts (newest publish date first) | `200` array of posts |
| GET | `/api/posts/:id` | Get a single post | `200` post, `404` if not found |
| POST | `/api/posts` | Create a post | `201` `{ "id": <new id> }` |
| PUT | `/api/posts/:id` | Update a post (image optional) | `200` `{ "message": "Updated" }` |
| DELETE | `/api/posts/:id` | Delete a post and its image file | `200` `{ "message": "Deleted" }` |

Uploaded images are served at `GET /uploads/<filename>`.

### Request format (POST and PUT)

Send `multipart/form-data` with these fields:

| Field | Type | Rules |
|---|---|---|
| `title` | text | Required, at least 3 characters |
| `description` | text | Required, at least 20 characters |
| `publish_date` | text | Required, format `YYYY-MM-DD` |
| `image` | file | Required on create, optional on update. JPG, PNG or WebP, max 2 MB |

### Example responses

Post object:
```json
{
  "id": 1,
  "title": "My first post",
  "description": "A description that is at least twenty characters long.",
  "image": "1733900000000-123456789.png",
  "publish_date": "2026-12-10",
  "created_at": "2026-12-10 10:00:00",
  "updated_at": "2026-12-10 10:00:00"
}
```

Validation error (`422`):
```json
{ "errors": { "title": "Title must be at least 3 characters" } }
```

Invalid or oversized file (`400`):
```json
{ "message": "Only JPG, PNG or WEBP images are allowed" }
```

### Example with curl

```bash
curl -X POST http://localhost:5000/api/posts \
  -F "title=Hello world" \
  -F "description=This is a sample post with enough text." \
  -F "publish_date=2026-12-10" \
  -F "image=@./sample.jpg"
```

---

## Validation

| Rule | Client | Server |
|---|---|---|
| Title required, min 3 characters | Yes | Yes |
| Description required, min 20 characters | Yes | Yes |
| Publish date required and valid | Yes | Yes |
| Image required on create | Yes | Yes |
| Image type: JPG, PNG, WebP | Yes | Yes |
| Image size: max 2 MB | Yes | Yes |

SQL queries use parameterized placeholders (`?`) to prevent SQL injection.

---

## Author

**Shubham**
GitHub: [@Shubz284](https://github.com/Shubz284)
