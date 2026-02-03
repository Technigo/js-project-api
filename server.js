import cors from "cors"; // Allows requests from other domains (frontend)
import express from "express"; // Web server framework
import mongoose from "mongoose"; // Database connection to MongoDB
import authenticateUser from "./middleware/auth.js"; // Middleware to protect routes
import userRoutes from "./routes/userRoutes.js"; // Routes for register/login

// Load environment variables from the .env file
import dotenv from "dotenv";
dotenv.config();

//DATABASE CONNECTION
const mongoUrl = process.env.MONGO_URL || "mongodb://localhost/HappyThoughts";
mongoose.connect(mongoUrl);

// Log when we have connected to the database
mongoose.connection.on("connected", () => {
  console.log(" Connected to MongoDB");
});

// Log if something goes wrong with the database connection
mongoose.connection.on("error", (err) => {
  console.log("MongoDB connection error:", err);
});
mongoose.Promise = Promise;

// THOUGHT-MODELL
// Defines what a "thought" looks like in the database
const Thought = mongoose.model("Thought", {
  message: {
    type: String,
    required: true,
    minlength: 3,
    maxlength: 140,
  },
  hearts: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: () => new Date(),
  },
});

// SERVER-SETUP
const port = process.env.PORT || 8080;
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

//  ROUTES
// API-dokumentation
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Happy Thoughts API",
    endpoints: [
      { method: "GET", path: "/", description: "API documentation" },
      { method: "GET", path: "/thoughts", description: "Get all thoughts" },
      {
        method: "GET",
        path: "/thoughts/random",
        description: "Get a random thought",
      },
      {
        method: "GET",
        path: "/thoughts/:id",
        description: "Get a specific thought by ID",
      },
      {
        method: "POST",
        path: "/thoughts",
        description: "Create a new thought (requires authentication)",
      },
      {
        method: "DELETE",
        path: "/thoughts/:id",
        description: "Delete a thought (requires authentication)",
      },
      {
        method: "PATCH",
        path: "/thoughts/:id",
        description: "Add a heart to a thought (requires authentication)",
      },
      {
        method: "PATCH",
        path: "/thoughts/:id/update",
        description: "Update message (requires authentication)",
      },
    ],
  });
});

// Get all thoughts
app.get("/thoughts", async (req, res) => {
  try {
    const results = await Thought.find();
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: "Could not fetch thoughts" });
  }
});

// Get a random thought
app.get("/thoughts/random", async (req, res) => {
  try {
    const thoughts = await Thought.find();
    if (thoughts.length === 0) {
      return res.status(404).json({ error: "No thoughts found" });
    }
    const randomIndex = Math.floor(Math.random() * thoughts.length);
    res.json(thoughts[randomIndex]);
  } catch (err) {
    res.status(500).json({ error: "Could not get random thought" });
  }
});

// Get a specific thought by ID
app.get("/thoughts/:id", async (req, res) => {
  try {
    const thought = await Thought.findById(req.params.id);
    if (thought) {
      res.json(thought);
    } else {
      res.status(404).json({ error: "Thought do not exist" });
    }
  } catch (error) {
    res.status(400).json({ error: "Invalid thought ID" });
  }
});

// Create a new thought – PROTECTED (requires login)
// authenticateUser runs FIRST and checks that the user has a valid token
app.post("/thoughts", authenticateUser, async (req, res) => {
  try {
    const newThought = new Thought({
      message: req.body.message,
      hearts: 0,
    });
    const savedThought = await newThought.save();
    res.status(201).json(savedThought);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete thought – PROTECTED (requires login)
app.delete("/thoughts/:id", authenticateUser, async (req, res) => {
  try {
    const deleted = await Thought.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: "Thought not found" });
    }
    res.status(200).json({ message: "Deleted", id: req.params.id });
  } catch (err) {
    res.status(400).json({ error: "Invalid ID" });
  }
});

// Add a heart to a thought – PROTECTED (requires login)
app.patch("/thoughts/:id", authenticateUser, async (req, res) => {
  try {
    const updatedThought = await Thought.findByIdAndUpdate(
      req.params.id,
      { $inc: { hearts: 1 } },
      { new: true },
    );
    if (!updatedThought) {
      return res.status(404).json({ error: "Thought not found" });
    }
    res.status(200).json(updatedThought);
  } catch {
    res.status(400).json({ error: "Unable to add heart to thought" });
  }
});

// User updates a thought – PROTECTED (requires login)
app.patch("/thoughts/:id/update", authenticateUser, async (req, res) => {
  try {
    const updatedThought = await Thought.findByIdAndUpdate(
      req.params.id,
      { message: req.body.message },
      { new: true },
    );
    if (!updatedThought) {
      return res.status(404).json({ error: "Thought not found" });
    }
    res.status(200).json(updatedThought);
  } catch {
    res.status(400).json({ error: "Unable to update message" });
  }
});

app.use(userRoutes);

// START SERVERN
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
