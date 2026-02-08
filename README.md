# Happy Thoughts API

A REST API for the Happy Thoughts app. Built with Express.js and MongoDB.

**Live:** https://js-project-api-7ve2.onrender.com

**Frontend:** [js-project-happy-thoughts](https://github.com/Qabalany/js-project-happy-thoughts)

## Tech

Express, MongoDB Atlas, Mongoose, bcrypt, JWT, dotenv, Babel, Render

## Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API docs |
| GET | `/thoughts` | Get all thoughts |
| GET | `/thoughts/:id` | Get one thought |
| POST | `/thoughts` | Create thought |
| POST | `/thoughts/:id/like` | Like a thought |
| PUT | `/thoughts/:id` | Update thought (auth required) |
| DELETE | `/thoughts/:id` | Delete thought (auth required) |
| POST | `/signup` | Register user |
| POST | `/login` | Login and get token |

### Query Params (GET /thoughts)

| Param | Default | Example |
|-------|---------|---------|
| `sort` | `date` | `?sort=hearts` |
| `order` | `desc` | `?order=asc` |
| `minHearts` | — | `?minHearts=5` |
| `page` | `1` | `?page=2` |
| `limit` | `20` | `?limit=10` |

## Run Locally

```bash
npm install
npm run dev
```

Create a `.env` file:
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=8080
```

## View It Live

https://js-project-api-7ve2.onrender.com
