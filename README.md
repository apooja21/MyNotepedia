# My Notepedia

![Status](https://img.shields.io/badge/status-in%20development-orange)
![Next.js](https://img.shields.io/badge/Next.js-black?logo=nextdotjs)
![Express](https://img.shields.io/badge/Express-404d59?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

A notebook app for the web. Create an account, organize your work into notebooks, add as many pages as you need, and fill them with typed text and freehand drawing. Everything is saved to your account, so it's there on any device.

> **Status: in development.** Authentication is complete. Notebooks, pages, and the editor are in progress (see the [roadmap](#roadmap)).

## Features

**Available now**
- User signup, login, and logout
- Secure sessions using JWT in an httpOnly cookie
- Passwords hashed with bcrypt
- Protected dashboard route

**Planned**
- Dashboard showing all your notebooks
- Create, rename, and delete notebooks (no limit on how many)
- Add, reorder, and delete pages within a notebook
- Page templates: blank, lined, grid, dotted
- Typed text with a rich text editor
- Freehand drawing with pen, highlighter, and eraser
- Autosave and sync across devices

## Tech stack

| Layer     | Technology                                  |
|-----------|---------------------------------------------|
| Frontend  | Next.js (App Router), React, TypeScript     |
| Backend   | Node.js, Express, TypeScript                |
| Database  | MongoDB with Mongoose                       |
| Auth      | JWT (httpOnly cookie), bcryptjs             |

## Project structure

```
OwnNotes/
├── backend/             Express API
│   └── src/
│       ├── config/        Database connection
│       ├── models/        Mongoose models
│       ├── middleware/    Auth middleware
│       ├── controllers/   Request handlers
│       ├── routes/        API routes
│       ├── types/         Express type augmentation
│       └── server.ts      Entry point
└── frontend/            Next.js app
    ├── app/               Pages (login, signup, dashboard)
    ├── components/        Shared UI components
    ├── context/           Auth context
    └── lib/               API client
```

## Getting started

### Prerequisites

- Node.js 20.19 or newer
- A MongoDB database, either local or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/OwnNotes.git
cd OwnNotes
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `backend/.env` file:

```env
MONGO_URI=mongodb://127.0.0.1:27017/notebook-app
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
PORT=5000
CLIENT_ORIGIN=http://localhost:3000
NODE_ENV=development
```

Start the API:

```bash
npm run dev
```

The API runs on `http://localhost:5000`. Check `http://localhost:5000/api/health` to confirm it's up.

### 3. Set up the frontend

In a second terminal:

```bash
cd frontend
npm install
```

Create a `frontend/.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## API reference

| Method | Endpoint           | Description                  | Auth |
|--------|--------------------|------------------------------|------|
| POST   | `/api/auth/signup` | Create an account            | No   |
| POST   | `/api/auth/login`  | Log in                       | No   |
| POST   | `/api/auth/logout` | Log out and clear the cookie | No   |
| GET    | `/api/auth/me`     | Get the current user         | Yes  |

## How authentication works

- Passwords are hashed with bcrypt before they are stored. The plaintext password is never saved.
- On signup and login, the backend signs a JWT and sets it as an httpOnly cookie, so client-side JavaScript cannot read it.
- The frontend sends requests with `credentials: "include"`, so the cookie travels automatically.
- On page load, the frontend calls `GET /api/auth/me` to check whether the session is still valid.

## Roadmap

- [x] Authentication (signup, login, logout)
- [ ] Notebook CRUD and dashboard grid
- [ ] Page CRUD, reordering, and templates
- [ ] Rich text layer
- [ ] Freehand drawing layer
- [ ] Autosave, thumbnails, undo/redo

## Security notes

- Never commit your `.env` file. Add it to `.gitignore`.
- In production, set `NODE_ENV=production` and `CLIENT_ORIGIN` to your real frontend URL.
- Consider adding rate limiting to the login and signup endpoints.

## Contributing

This project is in early development. Issues and suggestions are welcome.

## License

MIT
