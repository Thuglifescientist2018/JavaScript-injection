const express = require('express');
const app = express();
app.use(express.json());
const path = require('path');
const fs = require('fs');

// Serve static files from the current directory
app.use(express.static(__dirname));


// Serve index.html for the root URL
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});
app.get("/newsletter", (req, res) => {
    res.sendFile(path.join(__dirname, 'newsletter.html'))
})
const subscribersFile = path.join(__dirname, 'subscribers.json');

app.post("/subscribe", (req, res) => {
    const email = req.body.email;
    if (!email) {
        return res.status(400).json({ status: "error", message: "Email is required" });
    }

    let subscribers = [];
    if (fs.existsSync(subscribersFile)) {
        try {
            const data = fs.readFileSync(subscribersFile, 'utf8');
            subscribers = JSON.parse(data);
        } catch (err) {
            return res.status(500).json({ status: "error", message: "Failed to read subscribers file" });
        }
    }

    subscribers.push(email);

    try {
        fs.writeFileSync(subscribersFile, JSON.stringify(subscribers, null, 2));
        res.json({ status: "ok", message: "Subscribed successfully" });
    } catch (err) {
        res.status(500).json({ status: "error", message: "Failed to save subscriber" });
    }
});
app.get("/view_subscribers", (req, res) => {
     res.sendFile(path.join(__dirname, 'subscribers.html'))
})
app.get("/subscribers", (req, res) => {
    const subscribersFile = path.join(__dirname, 'subscribers.json');
    if (fs.existsSync(subscribersFile)) {
        try {
            const data = fs.readFileSync(subscribersFile, 'utf8');
            const subscribers = JSON.parse(data);
            res.json(subscribers);
        } catch (err) {
            res.status(500).json({ status: "error", message: "Failed to read subscribers file" });
        }
    } else {
        res.json([]);
    }
});
app.post("/text", (req, res) => {
    const userInput = req.body.text;
    // Simulate injection vulnerability by evaluating user input (unsafe!)
    try {
        // WARNING: This is insecure and for demonstration only
        // Example: If user sends '2+2', it will evaluate to 4
        // If user sends 'process.exit()', it will terminate the server
        const result = eval(userInput);
        console.log({result})
        res.json({ status: "ok", result });
    } catch (err) {
        res.json({ status: "error", error: err.message });
    }
});


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
