const express = require('express');
const app = express();
app.use(express.json());
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

// Serve static files from the current directory
app.use(express.static(__dirname));


// Serve index.html for the root URL
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});
app.get("/newsletter", (req, res) => {
   
    // 1. Connect to database (creates file if not exists)
    const db = new sqlite3.Database('./demo.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database.');
    }
});
    db.all("SELECT * FROM users", (err, rows) => {
  if (err) {
    console.error(err.message);
  } else {
    console.log(rows);
  }
});

        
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
app.all("/signin", (req, res) => {
    if (req.method === 'POST') {
        const { username, password } = req.body;

        if (username && password) {
            const db = new sqlite3.Database('./demo.db', (err) => {
                if (err) {
                    console.error('Error opening database:', err.message);
                    return res.status(500).json({ status: "error", message: "Internal server error" });
                }
            });
            // // parameterized SQL (SAFE)
            // const sql = `SELECT * FROM users WHERE username = ? AND password = ?`;
            // db.get(sql, [username, password], (err, row) => {
            //     if (err) {
            //         console.error('Error querying database:', err.message);
            //         return res.status(500).json({ status: "error", message: "Internal server error" });
            //     }
            //     if (row) {
            //         const returnResponse = { status: "ok", message: "Sign-in successful.", username };
            //         console.log({returnResponse})
            //         return res.json(returnResponse);
            //     } else {
            //         const returnError = { status: "error", message: "Invalid username or password." };
            //         console.log({returnError})
            //         return res.status(401).json(returnError);
            //     }
            // });

            // db.close((err) => {
            //     if (err) {
            //         console.error('Error closing database:', err.message);
            //     }
            // });            // // SQL Injection Vulnerability (for demonstration purposes only - DO NOT USE IN PRODUCTION)
            // // This approach is vulnerable to SQL injection because it directly concatenates user input into the SQL query.
            // // An attacker could inject malicious SQL code through the username or password fields.
            const vulnerableSql = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
            db.get(vulnerableSql, (err, row) => {
                if (err) {
                    const returnError = { status: "error", message: "Internal server error" };
                    console.log({internalServerError: returnError, err, username, password})
                    return res.status(500).json(returnError);

                    // Handle error appropriately
                } else if (row) {
                    const returnResponse = { status: "ok", message: "Sign-in successful.", username, password };
                    console.log({returnResponse})
                    return res.status(200).json(returnResponse)
                    // Handle successful sign-in
                } else {
                    const returnError = { status: "error", message: "Invalid username or password.", username, password };
                    console.log({returnError})
                    return res.status(401).json(returnError);
                }
            });

        } else {
            const returnError = { status: "error", message: "Username and password are required for sign-in." };
            console.log({returnError})
            return res.status(400).json(returnError);
        }
    }
    if(req.method === 'GET') {

        res.sendFile(path.join(__dirname, 'signin.html'))
    }
})


const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
