#My Notepedia

![Status](https://img.shields.io/badge/status-in%20development-orange)
![Next.js](https://img.shields.io/badge/Next.js-black?logo=nextdotjs)
![Express](https://img.shields.io/badge/Express-404d59?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

A Goodnotes-style notebook app for the web. Create an account, organize your work into notebooks, add as many pages as you need, and fill them with typed text and freehand drawing. Everything is saved to your account, so it's there on any device.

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
│
