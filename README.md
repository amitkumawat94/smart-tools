# Smart Tools

Smart Tools is a small full-stack AI summarizer. The frontend is built with Next.js, and the backend is an Express API written in TypeScript that calls Groq for summaries.

## Project Structure

```text
smart-tools/
├── backend/          # Express + TypeScript API
│   └── src/
│       ├── controllers/
│       ├── routes/
│       └── services/
├── frontend/         # Next.js app
│   ├── app/
│   └── public/
├── .env.example      # Docker Compose env template
├── docker-compose.yml
├── .gitignore
├── package.json      # Root helper scripts
└── README.md
```

Generated folders such as `node_modules/`, `.next/`, and `dist/` are ignored and should not be committed.

## Requirements

- Node.js 20 or newer
- npm
- Groq API key

## Setup

Install dependencies for both apps:

```bash
npm run install:all
```

Create the root environment file:

```bash
cp .env.example .env
```

Set your Groq key in `.env`.

## Docker

Build and run both services:

```bash
docker compose up --build
```

By default:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- Health check: `http://localhost:5000/health`
- Summarize endpoint: `POST http://localhost:5000/summarize`

Stop the containers:

```bash
docker compose down
```

## Development

Run the backend:

```bash
npm run dev:backend
```

Run the frontend in another terminal:

```bash
npm run dev:frontend
```

By default:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- Health check: `http://localhost:5000/health`
- Summarize endpoint: `POST http://localhost:5000/summarize`

## Build

Build both apps:

```bash
npm run build
```

## GitHub Notes

This folder is intended to be the repository root. Before pushing to GitHub, initialize Git here if needed:

```bash
git init
git add .
git commit -m "Initial commit"
```

Do not commit `.env` files or generated dependency/build folders.
