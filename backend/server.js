const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors')

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect("mongodb://localhost:27017/backend", {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log("Connected"))
.catch(() => console.log("Not Connected"));

const todoSchema = new mongoose.Schema({
    title: String,
    description: String
});

const Todo = mongoose.model("Todo", todoSchema);
app.post('/todo', async (req, res) => {
    const { title, description } = req.body;
    try {
        const newTodo = new Todo({ title, description });
        await newTodo.save();
        res.status(201).json({ message: "Todo created successfully", todo: newTodo });
    } catch (error) {
        res.status(500).json({ error: "Failed to save todo" });
    }
});

app.get('/todo', async (req, res) => {
    try {
        const todos = await Todo.find();
        res.status(200).json(todos);
    } catch (error) { 
        res.status(500).json({ error: "Failed to fetch todos" });
    }
});
app.put('/todo/:id', async (req, res) => {
    const { title, description } = req.body;
    const id = req.params.id;
    try {
        const updatedTodo = await Todo.findByIdAndUpdate(
            id,
            { title, description },
            {new:true}
        );
        if (updatedTodo) {
            res.status(200).json({ updatedTodo });
        }
    } catch (error) {  
        res.status(404).json({ error: "Failed" }); 
    }   
});
app.delete('/todo/:id', async (req, res) => {
    const id = req.params.id;
    try {
        await Todo.findByIdAndDelete(id);
        res.status(200).json({ message: "deleted successfully" });
    } catch (error) {
        res.status(404).json({ error: "Failed to delete" });
    }
});
port = 3000;
app.listen(port, () => {
    console.log("Server running on port:", port);
});
