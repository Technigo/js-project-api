import cors from "cors"
import express from "express"
import listEndpoints from "express-list-endpoints"
import mongoose from "mongoose"
import dotenv from "dotenv"
import jwt from "jsonwebtoken"

// Load environment variables
dotenv.config()

// Import models
import Thought from "./models/Thought.js"
import User from "./models/User.js"

// Define the port - defaults to 8080 or uses environment variable
const port = process.env.PORT || 8080
const app = express()

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((error) => console.error("❌ MongoDB connection error:", error))

// Middlewares to enable CORS and JSON body parsing
app.use(cors())
app.use(express.json())

// =============================================
// AUTH MIDDLEWARE
// =============================================

// Middleware to verify JWT token (required auth)
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Access denied. No token provided." })
    }

    const token = authHeader.replace("Bearer ", "")
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    
    const user = await User.findById(decoded.userId)
    if (!user) {
      return res.status(401).json({ error: "Invalid token. User not found." })
    }

    req.user = user
    next()
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token." })
  }
}

// Optional auth: attaches user if token present, but doesn't require it
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.replace("Bearer ", "")
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      const user = await User.findById(decoded.userId)
      if (user) req.user = user
    }
  } catch (error) {
    // Token invalid - just continue without user
  }
  next()
}

// =============================================
// ROOT ENDPOINT
// =============================================

app.get("/", (req, res) => {
  res.json({ 
    message: "🌟 Welcome to Happy Thoughts API!",
    routes: listEndpoints(app)
  })
})

// =============================================
// AUTH ENDPOINTS
// =============================================

// POST /signup - Register a new user
app.post("/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    })
    if (existingUser) {
      const field = existingUser.email === email ? "email" : "username"
      return res.status(400).json({ 
        error: `An account with this ${field} already exists.`,
        field
      })
    }

    // Create and save new user
    const user = new User({ username, email, password })
    const savedUser = await user.save()

    // Generate token
    const token = jwt.sign(
      { userId: savedUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )

    res.status(201).json({
      user: savedUser,
      token
    })
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = {}
      Object.keys(error.errors).forEach(key => {
        errors[key] = error.errors[key].message
      })
      res.status(400).json({ error: "Validation failed", errors })
    } else {
      res.status(500).json({ error: "Failed to create account", message: error.message })
    }
  }
})

// POST /login - Login and get token
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." })
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." })
    }

    // Compare password
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." })
    }

    // Generate token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )

    res.json({
      user,
      token
    })
  } catch (error) {
    res.status(500).json({ error: "Login failed", message: error.message })
  }
})

// =============================================
// THOUGHT ENDPOINTS
// =============================================

// GET /thoughts - Return thoughts with filtering, sorting & pagination
app.get("/thoughts", async (req, res) => {
  try {
    const { sort, order, minHearts, page, limit: limitParam } = req.query
    
    // Build filter
    const filter = {}
    if (minHearts) {
      filter.hearts = { $gte: Number(minHearts) }
    }

    // Build sort option (default: newest first)
    let sortOption = { createdAt: -1 }
    if (sort === "hearts") {
      sortOption = { hearts: order === "asc" ? 1 : -1 }
    } else if (sort === "date") {
      sortOption = { createdAt: order === "asc" ? 1 : -1 }
    }

    // Pagination
    const pageNum = Math.max(1, Number(page) || 1)
    const perPage = Math.min(100, Math.max(1, Number(limitParam) || 20))
    const skip = (pageNum - 1) * perPage

    // Count total for pagination info
    const total = await Thought.countDocuments(filter)

    const thoughts = await Thought.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(perPage)
      .populate("author", "username")

    res.json({
      thoughts,
      pagination: {
        page: pageNum,
        limit: perPage,
        total,
        totalPages: Math.ceil(total / perPage)
      }
    })
  } catch (error) {
    res.status(500).json({ 
      error: "Failed to fetch thoughts",
      message: error.message 
    })
  }
})

// GET /thoughts/:id - Return a single thought (public)
app.get("/thoughts/:id", async (req, res) => {
  try {
    const { id } = req.params
    const thought = await Thought.findById(id).populate("author", "username")
    
    if (thought) {
      res.json(thought)
    } else {
      res.status(404).json({ error: "Thought not found" })
    }
  } catch (error) {
    res.status(400).json({ 
      error: "Invalid thought ID",
      message: error.message 
    })
  }
})

// POST /thoughts - Create a new thought (authenticated)
app.post("/thoughts", optionalAuth, async (req, res) => {
  try {
    const { message } = req.body
    
    const thoughtData = { message }
    // If user is logged in, link the thought to them
    if (req.user) {
      thoughtData.author = req.user._id
    }

    const thought = new Thought(thoughtData)
    const savedThought = await thought.save()

    // Populate author before returning
    const populated = await savedThought.populate("author", "username")
    
    res.status(201).json(populated)
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map(err => err.message)
      res.status(400).json({ 
        error: "Validation failed",
        messages: errors
      })
    } else {
      res.status(500).json({ 
        error: "Failed to create thought",
        message: error.message 
      })
    }
  }
})

// POST /thoughts/:id/like - Increment hearts count (public)
app.post("/thoughts/:id/like", async (req, res) => {
  try {
    const { id } = req.params
    
    const thought = await Thought.findByIdAndUpdate(
      id,
      { $inc: { hearts: 1 } },
      { new: true }
    ).populate("author", "username")
    
    if (thought) {
      res.json(thought)
    } else {
      res.status(404).json({ error: "Thought not found" })
    }
  } catch (error) {
    res.status(400).json({ 
      error: "Failed to like thought",
      message: error.message 
    })
  }
})

// PUT /thoughts/:id - Update a thought (authenticated, owner only)
app.put("/thoughts/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params
    const { message } = req.body

    // Check ownership
    const existing = await Thought.findById(id)
    if (!existing) {
      return res.status(404).json({ error: "Thought not found" })
    }
    if (existing.author && existing.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "You can only edit your own thoughts." })
    }
    
    const thought = await Thought.findByIdAndUpdate(
      id,
      { message },
      { new: true, runValidators: true }
    ).populate("author", "username")
    
    res.json(thought)
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map(err => err.message)
      res.status(400).json({ error: "Validation failed", messages: errors })
    } else {
      res.status(400).json({ error: "Failed to update thought", message: error.message })
    }
  }
})

// DELETE /thoughts/:id - Delete a thought (authenticated, owner only)
app.delete("/thoughts/:id", authenticate, async (req, res) => {
  try {
    const { id } = req.params
    
    // Check ownership
    const existing = await Thought.findById(id)
    if (!existing) {
      return res.status(404).json({ error: "Thought not found" })
    }
    if (existing.author && existing.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: "You can only delete your own thoughts." })
    }

    await Thought.findByIdAndDelete(id)
    
    res.json({ 
      success: true,
      message: "Thought deleted successfully",
      deletedThought: existing
    })
  } catch (error) {
    res.status(400).json({ 
      error: "Failed to delete thought",
      message: error.message 
    })
  }
})

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`)
})
