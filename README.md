# Task Manager API

A NestJS REST API for registration, JWT login, task management with ownership, staff access, welcome email, and private local file uploads.

## Setup

Requires Node.js 20+ and npm.

```powershell
npm install
Copy-Item .env.example .env
```

Set `JWT_SECRET` to a random value with at least 32 characters. `STAFF_EMAILS` is a comma-separated allowlist; matching addresses receive the `staff` role at registration. Set `CORS_ORIGINS` to allowed frontend origins. SMTP is optional for local development. To send welcome email, configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and a verified `SMTP_FROM` sender.

```powershell
npm run start:dev
```

The API listens on port 3000 unless `PORT` is set. It applies Helmet, CORS allowlisting, DTO validation, a global request limit, and an `X-Request-ID` header.

## Routes

| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register with `name`, `email`, and `password` |
| POST | `/auth/login` | Public | Log in and receive `access_token` |
| GET | `/users/me` | Bearer token | Get the current user's public profile |
| POST | `/tasks` | Bearer token | Create an owned task |
| GET | `/tasks/mine` | Bearer token | List your tasks |
| GET | `/tasks/all` | Staff bearer token | List all tasks |
| GET | `/tasks/:id` | Bearer token | Read an owned task; staff may read any task |
| PATCH | `/tasks/:id` | Bearer token | Update title, description, or completed state |
| DELETE | `/tasks/:id` | Bearer token | Delete an owned task |
| POST | `/uploads` | Bearer token | Upload one JPEG, PNG, or PDF up to 5 MB in multipart field `file` |

Protected routes use `Authorization: Bearer <access_token>`. Login responds with HTTP 200; registration responds with HTTP 201. Non-owned tasks return 404, so task existence is not revealed across accounts.

Example registration:

```json
{"name":"Sara","email":"sara@example.com","password":"StrongPassword123"}
```

Example task:

```json
{"title":"Finish backend assignment","description":"Review protected routes"}
```

## Storage and production

This follows the guide's in-memory teaching implementation: users (including password hashes) and tasks reset when the process restarts and are not shared across instances. Replace the in-memory services with a database before depending on stored accounts or tasks. Uploaded files go into the private `uploads/` directory under generated filenames. MIME checks use client supplied metadata; production deployments should also check file signatures and scan content.

Use HTTPS, deployment-managed secrets, a verified SMTP sender, and trusted CORS origins in production. NestJS Observe is disabled until linked; run `npx @nestjs/observe link` to connect the project and set its credentials in `.env`.
