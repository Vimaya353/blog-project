# Blog Project

A blog split into three apps:

- `api/` is the REST API (Express, Prisma, PostgreSQL, JWT)
- `reader-client/` is the public site for reading and commenting
- `author-client/` is the private site for writing and publishing

## API setup

```bash
cd api
npm install
cp .env.example .env        # then fill in real values
npx prisma7 migrate dev
npx prisma7 generate
npm run dev
```

## Endpoints

| Method | URL | Access | Description |
|---|---|---|---|
| POST | /auth/register | public | Create a user account |
| POST | /auth/login | public | Returns a JWT |
| GET | /posts | public | Published posts (author sees all) |
| GET | /posts/:id | public | One post (drafts: author only) |
| POST | /posts | author | Create a post |
| PUT | /posts/:id | author | Edit or publish/unpublish a post |
| DELETE | /posts/:id | author | Delete a post and its comments |
| GET | /posts/:id/comments | public | List comments |
| POST | /posts/:id/comments | public | Add a comment |
| PUT | /comments/:id | author | Edit a comment |
| DELETE | /comments/:id | author | Delete a comment |

Protected routes need the header `Authorization: Bearer <token>`.
