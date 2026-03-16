const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const taskRoutes = require("./routes/taskRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

mongoose.connect("mongodb://127.0.0.1:27017/todoDB")
.then(()=> console.log("MongoDB Connected"))
.catch(err => console.log(err));

app.use("/api/tasks", taskRoutes);
app.use("/api/auth", authRoutes);

const PORT = 5000;

app.listen(PORT, ()=>{
    console.log("Server running on port 5000");
});