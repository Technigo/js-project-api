import cors from "cors";
import express from "express";
import data from "./data.json";

const app = express();

// Add middlewares to enable cors and json body {parsing
app.use(cors());
app.use(express.json());

//My endpoints
app.get("/", (req, res) => {
  res.json({
    name: "Happy Thoughts API",
    endpoints: [
      { method: "GET", path: "/", description: "API docs" },
      { method: "GET", path: "/thoughts", description: "Get all thoughts" },
      {
        method: "GET",
        path: "/thoughts/:id",
        description: "Get single thought by id",
      },
    ],
  });
});

// My request to all thoughts
app.get("/thoughts", (req, res) => {
  res.json(data.thoughts);
});

//Id correct or no ?
app.get("/thoughts/:id", (req, res) => {
  const id = req.params.id;

  const thought = data.thoughts.find((t) => t._id === id);

  if (!thought) {
    return res.status(404).json({
      message: "not found",
      id,
    });
  }

  res.json(thought);
});

// Start the server
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
