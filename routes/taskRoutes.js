const express=require("express")
const router=express.Router()
const Task=require("../models/Task")
const User=require("../models/User")

router.get("/", async (req, res) => {
    try {
        const user = await User.findOne({ username: req.query.username });
        if (!user) return res.status(404).json({ msg: "User not found" });
        const tasks = await Task.find({ user: user._id });
        res.json(tasks);
    } catch (err) {
        console.error("Fetch tasks error:", err);
        res.status(500).json({ msg: "Server error" });
    }
});

router.post("/", async (req, res) => {
    try {
        const user = await User.findOne({ username: req.body.username });
        if (!user) return res.status(404).json({ msg: "User not found" });
        const task = new Task({ title: req.body.title, user: user._id });
        await task.save();
        res.json(task);
    } catch (err) {
        console.error("Add task error:", err);
        res.status(500).json({ msg: "Server error" });
    }
});

router.put("/:id", async (req, res) => {
    try {
        const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(task);
    } catch (err) {
        console.error("Update task error:", err);
        res.status(500).json({ msg: "Server error" });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        await Task.findByIdAndDelete(req.params.id);
        res.json({ msg: "deleted" });
    } catch (err) {
        console.error("Delete task error:", err);
        res.status(500).json({ msg: "Server error" });
    }
});

module.exports=router