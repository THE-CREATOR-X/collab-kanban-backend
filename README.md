# Real-Time Kanban Board — Backend

A MERN-stack REST + WebSocket API powering a collaborative, Trello-style Kanban board. Multiple users see board changes — card moves, new cards, new lists — appear live, without refreshing, via Socket.io.

## Why this exists

Most portfolio projects stop at CRUD. This one adds real-time, event-driven architecture on top of a standard REST API, applied to a business-relevant use case (project management tools) rather than the more common chat-app demo.

## Features

- JWT authentication (register/login), reused across REST and WebSocket connections
- Boards → Lists → Cards nested data model with ownership and membership-based access control
- Full REST CRUD for boards, lists, and cards
- Real-time sync via Socket.io: card creation, card movement (drag-and-drop), card deletion, and list creation all broadcast instantly to every connected client viewing that board
- Room-based broadcasting — one Socket.io room per board, so updates only reach users actually viewing that board
- Shared service layer — REST controllers and Socket.io handlers call the same underlying service functions, so validation and business logic exist in exactly one place

## Tech stack

- **Runtime:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Real-time:** Socket.io
- **Auth:** JSON Web Tokens (JWT)

## Architecture

```
routes/ → controllers/ → services/ → models/
                              ↑
                    sockets/ also call here
```

Controllers stay thin — they parse the request, call a service function, and send the response. All business logic (ownership checks, order calculation, DB writes) lives in the service layer, which both REST controllers and Socket.io event handlers call into. This means a card move triggered via REST and one triggered via a socket event run through the exact same validation and database logic.

### Data model

```
User      { name, email, passwordHash }
Board     { title, owner, members: [User] }
List      { title, board, order }
Card      { title, description, list, board, order, assignees: [User] }
Activity  { board, user, action, meta }
```

Cards store both `list` and `board` references — a deliberate denormalization. When a `card:move` event fires, the server needs to know which board room to broadcast to without an extra lookup through the parent list.

Ordering (for both lists and cards) uses a numeric `order` field, allowing fractional values (e.g. `1.5`) when inserting between two existing items — avoiding a full re-index of every sibling on every reorder.

## Socket.io events

Every socket connection is authenticated via JWT on the handshake, using the same verification logic as the REST `protect` middleware.

| Event                               | Direction       | Payload                                    | Behavior                                              |
| ----------------------------------- | --------------- | ------------------------------------------ | ----------------------------------------------------- |
| `board:join`                        | client → server | `boardId`                                  | Verifies membership, joins the `board:{boardId}` room |
| `board:leave`                       | client → server | `boardId`                                  | Leaves the room                                       |
| `list:create`                       | client → server | `{ boardId, title }`                       | Creates a list, broadcasts `list:created` to the room |
| `card:create`                       | client → server | `{ boardId, listId, title }`               | Creates a card, broadcasts `card:created` to the room |
| `card:move`                         | client → server | `{ boardId, cardId, newListId, newOrder }` | Moves a card, broadcasts `card:moved` to the room     |
| `card:delete`                       | client → server | `{ boardId, cardId }`                      | Deletes a card, broadcasts `card:deleted` to the room |
| `presence:joined` / `presence:left` | server → room   | `{ userId, name }`                         | Notifies the room when a user joins/leaves a board    |

The broadcast pattern is consistent across every mutation: the client emits _intent_, the server validates and writes to the database, then broadcasts the _result_ — including back to the original sender. This keeps a single source of truth and avoids optimistic-update drift between clients.

## REST API

Base URL: `/api`

| Method | Endpoint                               | Description                            |
| ------ | -------------------------------------- | -------------------------------------- |
| POST   | `/auth/register`                       | Register a new user                    |
| POST   | `/auth/login`                          | Log in, returns JWT                    |
| GET    | `/auth/profile`                        | Get logged-in user's profile           |
| POST   | `/boards`                              | Create a board                         |
| GET    | `/boards`                              | Get all boards the user is a member of |
| GET    | `/boards/:id`                          | Get a single board                     |
| POST   | `/boards/:id/members`                  | Add a member (owner only)              |
| DELETE | `/boards/:id`                          | Delete a board (owner only)            |
| POST   | `/boards/:boardId/lists`               | Create a list                          |
| GET    | `/boards/:boardId/lists`               | Get all lists for a board              |
| PATCH  | `/lists/:id`                           | Update a list                          |
| DELETE | `/lists/:id`                           | Delete a list                          |
| POST   | `/boards/:boardId/lists/:listId/cards` | Create a card                          |
| GET    | `/cards/board/:boardId`                | Get all cards for a board              |
| PATCH  | `/cards/:id`                           | Update a card                          |
| PATCH  | `/cards/:id/move`                      | Move a card to a new list/position     |
| DELETE | `/cards/:id`                           | Delete a card                          |

All routes except register/login require a `Authorization: Bearer <token>` header.

## Getting started

```bash
git clone <this-repo-url>
cd collab-kanban-backend
npm install
```

Create a `.env` file:

```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

```bash
npm run dev
```

Server runs on `http://localhost:5000` by default.

## Related repo

- [Frontend (React + Socket.io client + drag-and-drop)](https://github.com/THE-CREATOR-X/collab-kanban-frontend)
-
