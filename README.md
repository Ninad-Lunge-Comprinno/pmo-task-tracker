# PMO Project & Bandwidth Tracker

A MERN application for PMO project updates, action tracking, team bandwidth, and Slack standup broadcasts.

## Stack

- MongoDB + Mongoose
- Express API with JWT admin auth
- React + Vite admin panel
- Node Slack webhook integration

## Features

- Admin login
- Project CRUD with nested action items
- Team member CRUD with capacity and Slack member ID mapping
- Dashboard for portfolio health, overdue work, escalation count, and bandwidth
- Slack preview/send flow using server-side webhook configuration
- Seed script using the original standup data

## Project Structure

```text
client/              React admin application
server/              Express API application
server/src/models    Mongoose schemas
server/src/routes    API route definitions
server/src/controllers
server/src/services  Slack message generation and sending
```

The old root-level static prototype files are still present for reference, but the MERN app runs from `client/` and `server/`.

## Setup

Install dependencies:

```bash
npm install
```

Create environment files:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Update `server/.env` with your MongoDB connection string, database name, JWT secret, and Slack webhook URL.

For MongoDB Atlas, prefer an explicit database name:

```bash
MONGO_URI="mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
MONGO_DB_NAME=pmo_task_tracker
```

Without a database name in the URI or `MONGO_DB_NAME`, MongoDB drivers commonly use the default `test` database.

Start MongoDB locally with Docker:

```bash
npm run db:up
```

If you already have MongoDB running elsewhere, update `MONGO_URI` in `server/.env` instead.

Seed the database:

```bash
npm run seed
```

Start the full app:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

Default seeded admin:

```text
admin@example.com / ChangeMe123!
```

Change this in `server/.env` before seeding real data.

## Slack Mentions

Slack only notifies users when messages contain Slack member IDs like:

```text
<@U06ABC12345>
```

In the admin panel, go to `Team`, edit each member, and add their Slack member ID. The Slack broadcast will then tag them correctly.

To find a Slack member ID, open the person's Slack profile, click the three-dot menu, then choose `Copy member ID`.

## API Overview

- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/projects`
- `POST /api/projects`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`
- `GET /api/team-members`
- `POST /api/team-members`
- `PUT /api/team-members/:id`
- `DELETE /api/team-members/:id`
- `GET /api/slack/preview`
- `POST /api/slack/send`

## Render Deployment

Deploy as two services: one API web service and one static frontend.

Backend service:

```text
Root Directory: server
Build Command: npm install && npm run build
Start Command: npm start
Health Check Path: /health
```

Backend environment variables:

```text
MONGO_URI=your MongoDB Atlas connection string
MONGO_DB_NAME=pmo_task_tracker
JWT_SECRET=long random secret
JWT_EXPIRES_IN=8h
CLIENT_ORIGINS=https://your-render-client.onrender.com
SLACK_WEBHOOK_URL=your Slack webhook URL
```

Frontend static service:

```text
Root Directory: client
Build Command: npm install && npm run build
Publish Directory: dist
```

Frontend environment variables:

```text
VITE_API_BASE_URL=https://your-render-api.onrender.com
```

After both services exist, update backend `CLIENT_ORIGINS` with the frontend Render URL. If you use both a Render URL and a custom domain, comma-separate them:

```text
CLIENT_ORIGINS=https://your-render-client.onrender.com,https://pmo.yourdomain.com
```

This repo also includes `render.yaml` as a blueprint option.

## Notes

- Do not commit `.env` files or Slack webhook URLs.
- If you see `ECONNREFUSED 127.0.0.1:27017`, MongoDB is not running locally. Run `npm run db:up` or change `MONGO_URI`.
- Deleting a team member that is referenced by old project actions should be done carefully in production; a soft-delete-only policy may be preferable.
- For production, add HTTPS, stronger session controls, audit logs, role-based permissions, and deployment-specific secrets management.
