const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const path = require("path");
const Expense = require("./models/expenseModel");

const User = require("./models/userModel");
const auth = require("./middleware/auth");
const connectDB = require("./utils/db");

const app = express();

const JWT_SECRET = "MYSECRETKEY123";
const PORT = 5000;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static("public"));


app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

connectDB()

app.get("/", (req, res) => {
  res.render("login", { error: null });
});

app.get("/signup", (req, res) => {
  res.render("signup", { error: null });
});

app.post("/signup", async (req, res) => {
  const { fullname, email, password } = req.body;

  const exists = await User.findOne({ email });
  if (exists) return res.render("signup", { error: "Email already exists!" });

  const hash = await bcrypt.hash(password, 10);

  await User.create({ fullname, email, password: hash });
  res.redirect("/");
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.render("login", { error: "User not found!" });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.render("login", { error: "Wrong password!" });

  const token = jwt.sign({ userID: user._id }, JWT_SECRET);

  res.cookie("token", token, { httpOnly: true });
  res.redirect("/dashboard");
});

app.get("/edit-expense/:id", auth, async (req, res) => {
  const expense = await Expense.findOne({
    _id: req.params.id,
    user: req.userID
  });

  res.render("edit", { expense });
});

app.post("/edit-expense/:id", auth, async (req, res) => {
  const { amount, category, note } = req.body;

  await Expense.updateOne(
    { _id: req.params.id, user: req.userID },
    { amount, category, note }
  );

  res.redirect("/dashboard");
});


app.post("/add-expense", auth, async (req, res) => {
  const { amount, category, note } = req.body;

  await Expense.create({
    user: req.userID,
    amount,
    category,
    note
  });

  res.redirect("/dashboard");
});

app.get("/delete-expense/:id", auth, async (req, res) => {
  const expenseId = req.params.id;

  await Expense.findOneAndDelete({
    _id: expenseId,
    user: req.userID 
  });

  res.redirect("/dashboard");
});


app.get("/dashboard", auth, async (req, res) => {
  const expenses = await Expense.find({ user: req.userID }).sort({ date: -1 });

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  res.render("dashboard", { expenses, total });
});



app.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
});

app.listen(PORT, () => {
  console.log(`✅ Server running → http://localhost:${PORT}`);
});
