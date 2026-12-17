
const express = require("express");
const path = require("path");

function createApp(db) {
    const app = express();

    app.use(express.json());

    // Serve the frontend
    app.use(express.static(path.join(__dirname, "public")));

    app.get("/health", (req, res) => {
        try {
            db.prepare("SELECT 1").get();
            res.json({
                application: "Chai Stall",
                database: "connected",
                status: "healthy"
            });
        } catch (error) {
            res.status(503).json({
                database: "disconnected"
            });
        }
    });

    app.get("/menu", (req, res) => {
        const menu = db.prepare(
            "SELECT * FROM menu ORDER BY id"
        ).all();

        res.json(menu);
    });

    app.post("/menu", (req, res) => {
        const { name, price } = req.body || {};

        if (
            !name ||
            price === undefined ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0
        ) {
            return res.status(400).json({
                error: "Valid name and price are required"
            });
        }

        const result = db.prepare(
            "INSERT INTO menu (name, price) VALUES (?, ?)"
        ).run(name.trim(), Number(price));

        res.status(201).json({
            message: "Menu item added successfully",
            id: result.lastInsertRowid
        });
    });

    app.get("/orders", (req, res) => {
        const orders = db.prepare(
            "SELECT * FROM orders ORDER BY id DESC"
        ).all();

        res.json(orders);
    });

    app.post("/orders", (req, res) => {
        const { item } = req.body || {};

        if (!item) {
            return res.status(400).json({
                error: "Order item is required"
            });
        }

        const existing = db.prepare(
            "SELECT id FROM menu WHERE name = ?"
        ).get(item);

        if (!existing) {
            return res.status(404).json({
                error: "Menu item not found"
            });
        }

        const result = db.prepare(
            "INSERT INTO orders (item) VALUES (?)"
        ).run(item);

        res.status(201).json({
            message: "Order placed successfully",
            orderId: result.lastInsertRowid
        });
    });

    return app;
}

module.exports = createApp;
