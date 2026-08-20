require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const User = require("./models/User.js");
const Todo = require("./models/Todo.js");

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));

// MongoDB + Session
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");

    app.use(
      session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,

        store: MongoStore.create({
          client: mongoose.connection.getClient(),
        }),

        cookie: {
          httpOnly: true,
          maxAge: 1000 * 60 * 60 * 24,
        },
      })
    );

    function requireAuth(req, res, next) {
      // If there is no userId in the session, nobody is logged in.
      if (!req.session.userId) {
        return res.status(401).json({ message: "Please login" });
      }

      next(); // logged in - carry on
    }

    // Register
    app.post("/api/auth/register", async (req, res) => {
      try {
        const { username, email, password, confirmPassword } = req.body;

        if (!username || !email || !password || !confirmPassword) {
          return res.status(400).json({
            message: "All fields are required",
          });
        }

        if (password.length < 6) {
          return res.status(400).json({
            message: "Password must be at least 6 characters",
          });
        }

        if (password !== confirmPassword) {
          return res.status(400).json({
            message: "Password does not match",
          });
        }

        const existingEmail = await User.findOne({
          email: email.toLowerCase(),
        });

        if (existingEmail) {
          return res.status(400).json({
            message: "Email is already registered",
          });
        }

        const existingUsername = await User.findOne({
          username,
        });

        if (existingUsername) {
          return res.status(400).json({
            message: "Username is already taken",
          });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
          username,
          email: email.toLowerCase(),
          password: hashedPassword,
        });

        res.status(201).json({
          message: "Account created",
        });
      } catch (error) {
        console.log("Register Error:", error.message);

        res.status(500).json({
          message: "Something went wrong",
        });
      }
    });

    // Login
    app.post("/api/auth/login", async (req, res) => {
      try {
        const { email, password } = req.body;

        if (!email || !password) {
          return res.status(400).json({
            message: "All fields are required",
          });
        }

        const user = await User.findOne({
          email: email.toLowerCase(),
        });

        if (!user) {
          return res.status(400).json({
            message: "Invalid email or password",
          });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
          return res.status(400).json({
            message: "Invalid email or password",
          });
        }

        // Store student's ID in the session
        req.session.userId = user._id;

        res.status(200).json({
          message: "Logged in successfully",
        });
      } catch (error) {
        console.log("Login Error:", error.message);

        res.status(500).json({
          message: "Something went wrong",
        });
      }
    });

    app.get("/api/auth/me", requireAuth, async (req, res) => {
      try {
        const user = await User.findById(req.session.userId);

        if (!user) {
          return res.status(400).json({ message: "user not found" });
        }
        res.status(200).json({ username: user.username, email: user.email });
      } catch (error) {
        res.status(500).json({ message: "something went wrong" });
      }
    });

    app.get("/api/todos", requireAuth, async (req, res) => {
      try {
        const todos = await Todo.find({ user: req.session.userId }).sort({
          createdAt: -1,
        });
        res.status(200).json(todos);
      } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: error.message });
      }
    });

    app.put("/api/todo/:id", requireAuth, async (req, res) => {
      try {
        const { text } = req.body;
        console.log(text);
        if (!text || text.trim() === "") {
          return res.status(400).json({ message: "Todo text is required" });
        }
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
          return res.status(400).json({ message: "Invalid Todo id" });
        }

        const todo = await Todo.findOneAndUpdate(
          { _id: req.params.id, user: req.session.userId },
          { text: text.trim() },
          { new: true }
        );

        if (!todo) {
          return res.status(404).json({ message: "Todo not found" });
        }

        res.status(200).json({ message: "Todo edited successfully" });
      } catch (error) {
        res.status(500).json({ message: error.message });
      }
    });

    app.delete("/api/todo/:id", requireAuth, async (req, res) => {
      try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id))
          return res.status(400).json({ message: "Invalid Todo id" });

        const todo = await Todo.findOneAndDelete({
          _id: req.params.id,
          user: req.session.userId,
        });

        if (!todo) {
          return res.status(404).json({ message: "todo not found" });
        }

        res.status(200).json({ message: "todo deleted successfully" });
      } catch (error) {
        res.status(500).json({ message: "Something went wrong" });
      }
    });

    app.post("/api/auth/logout", (req, res) => {
      req.session.destroy(() => {
        res.json({ message: "Logged out" });
      });
    });

    app.post("/api/todos", requireAuth, async (req, res) => {
      try {
        const { text } = req.body;
        if (!text || text.trim() === "") {
          return res.status(400).json({ message: "todo is required" });
        }

        const todo = await Todo.create({
          text: text.trim(),
          user: req.session.userId,
        });

        res.status(200).json({ message: "Todo added successfully" });
      } catch (error) {
        console.log("error creating todo", error.message);
        res.status(500).json({ message: "something went wrong" });
      }
    });

    // Start Server
    const PORT = 3000;

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB Error:", error.message);
  });