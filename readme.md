# Happy Thoughts API

A simple RESTful API built with Express and MongoDB (Mongoose) that lets users sign up, log in, and create, read, update & delete “happy thoughts.” Authentication is handled via JSON Web Tokens (JWT) and passwords are securely hashed with bcrypt.

---

## 🚀 Features

- **User registration & login** with hashed passwords  
- **JWT-based authentication** for protected routes  
- **CRUD** operations on “Thought” resources  
- **Data seeding** script to populate initial thoughts  
- **Environment configuration** via `.env`  
- **Clean code** and **error handling** for invalid input or missing resources

---

## 📦 Installation & Setup

1. **Clone the repo**  
   ```bash
   git clone https://github.com/DevByRico/js-project-api.git
   cd js-project-api
   ```

2. **Install dependencies**  
   ```bash
   npm install
   ```

3. **Configure environment variables**  
   Copy the example file and fill in your values:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set:
   ```env
   MONGO_URL=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_here
   ```

4. **Seed the database** (will clear & add initial data)  
   ```bash
   npm run seed
   ```

5. **Start the development server**  
   ```bash
   npm run dev
   ```
   The API will be running at `http://localhost:4000`.

---

## 📚 API Endpoints

### Documentation
- `GET /`  
  Returns a JSON array of all available endpoints.

### Authentication
- **Signup**  
  `POST /auth/signup`  
  **Body**  
  ```json
  {
    "username": "alice",
    "email": "alice@example.com",
    "password": "SuperSecret123"
  }
  ```
  **Response**  
  ```json
  {
    "id": "64a3f9e2a5f3b24b8c123456",
    "username": "alice"
  }
  ```

- **Login**  
  `POST /auth/login`  
  **Body**  
  ```json
  {
    "email": "alice@example.com",
    "password": "SuperSecret123"
  }
  ```
  **Response**  
  ```json
  {
    "token": "<YOUR_JWT_TOKEN>"
  }
  ```

### Thoughts
> All “thoughts” routes that modify data require an `Authorization: Bearer <token>` header.

- **List all thoughts**  
  `GET /thoughts`  
  **Response**: Array of thought objects.

- **Get one thought**  
  `GET /thoughts/:id`  
  **Response**: Single thought object or `404` if not found.

- **Create a new thought**  
  `POST /thoughts`  
  **Headers**  
  ```
  Authorization: Bearer <token>
  Content-Type: application/json
  ```
  **Body**  
  ```json
  {
    "message": "This is a happy thought!",
    "hearts": 0
  }
  ```
  **Response**: Created thought object.

- **Update a thought**  
  `PUT /thoughts/:id`  
  **Headers**  
  ```
  Authorization: Bearer <token>
  Content-Type: application/json
  ```
  **Body**  
  ```json
  {
    "hearts": 5
  }
  ```
  **Response**: Updated thought object.

- **Delete a thought**  
  `DELETE /thoughts/:id`  
  **Headers**  
  ```
  Authorization: Bearer <token>
  ```
  **Response**  
  ```json
  {
    "success": true
  }
  ```

---

## 🛠️ Testing with `curl`

```bash
# Signup
curl -X POST http://localhost:4000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"alice","email":"alice@example.com","password":"SuperSecret123"}'

# Login
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"SuperSecret123"}'

# Create a thought
curl -X POST http://localhost:4000/thoughts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -d '{"message":"Hello world!","hearts":0}'

# List all thoughts
curl http://localhost:4000/thoughts
```

---

## ⚙️ Scripts

| Command         | Description                                  |
| --------------- | -------------------------------------------- |
| `npm run dev`   | Start server with nodemon (auto-reload)      |
| `npm start`     | Start server with Node                       |
| `npm run seed`  | Seed database with initial thoughts          |

---

## 📁 Project Structure

```
.
├── .env.example        # Sample environment variables
├── index.js            # Entry point for Express server
├── seed.js             # Script to seed MongoDB with data
├── models/
│   ├── Thought.js      # Mongoose model for thoughts
│   └── User.js         # Mongoose model for users
├── routes/
│   ├── auth.js         # Signup & login routes
│   └── thoughts.js     # CRUD routes for thoughts
├── package.json        # Project metadata & scripts
└── .gitignore
```

---

## 📦 Dependencies

- **express** – Web framework  
- **mongoose** – MongoDB ODM  
- **dotenv** – Env var loader  
- **bcrypt** – Password hashing  
- **jsonwebtoken** – JWT creation & verification  
- **express-list-endpoints** – Auto-generate endpoint list  
- **nodemon** – Dev server auto-reload  

---

## 🤝 Contributing

Pull requests are welcome! Please open an issue first to discuss your changes.

---

## 📜 License

This project is licensed under the [MIT License](https://opensource.org/licenses/MIT).