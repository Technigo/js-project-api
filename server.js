import cors from "cors";
import express from "express";
import thoughtsData from "./data.json";

// Defines the port the app will run on. Defaults to 8080, but can be overridden
// when starting the server. Example command to overwrite PORT env variable value:
// PORT=9000 npm start
const port = process.env.PORT || 8080;
const app = express();

// Add middlewares to enable cors and json body parsing
app.use(cors());
app.use(express.json());

// Start defining your routes here

//Documentation
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Happy Thoughts API",
    endpoints: [
      { method: "GET", path: "/", description: "API documentation" },
      { method: "GET", path: "/thoughts", description: "Get all thoughts" },
      {
        method: "GET",
        path: "/thoughts/:id",
        description: "Get a specific thought by ID",
      },
    ],
  });
});

//All Thoughts (optional sorting with ?sort=hearts)
app.get("/thoughts", (req, res) => {
  const sort = req.query.sort;
  const minHearts = req.query.minHearts;
  let results = [...thoughtsData]; //copy the array

  //Paginering
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || results.length;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  //Sort
  if (sort === "hearts") {
    results.sort((a, b) => b.hearts - a.hearts);
  }

  //filtering on least X hearts
  if (minHearts) {
    results = results.filter((t) => t.hearts >= Number(minHearts));
  }

  //Paginering
  results = results.slice(startIndex, endIndex);

  //Send it back as json
  res.json(results);
});

app.get("/thoughts/random", (req, res) => {
  const random = Math.floor(Math.random() * thoughtsData.length);
  res.json(thoughtsData[random]);
});

//Get thought from specific id
app.get("/thoughts/:id", (req, res) => {
  const id = req.params.id;
  const thought = thoughtsData.find((t) => t._id === id);
  if (thought) {
    res.json(thought);
  } else {
    //If the id dont exist this error message shows
    res.status(404).json({ error: "thought not found" });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
