
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const fs = require("fs");
const os = require("os");
const path = require("path");

const createApp = require("../app");
const createDatabase = require("../database");

const tempDir = fs.mkdtempSync(
    path.join(os.tmpdir(), "chai-stall-test-")
);

const db = createDatabase(
    path.join(tempDir, "test.db")
);

const app = createApp(db);


test("Home page should load the frontend", async () => {
    const response = await request(app).get("/");
    assert.equal(response.status, 200);
    assert.match(response.headers["content-type"], /text\/html/);
    assert.match(response.text, /Chai Stall/);
});


test("Health check should confirm database connection", async () => {
    const response = await request(app).get("/health");

    assert.equal(response.status, 200);
    assert.equal(response.body.database, "connected");
});

test("Menu should be displayed", async () => {
    const response = await request(app).get("/menu");

    assert.equal(response.status, 200);
    assert.ok(response.body.length >= 3);
});

test("New menu item should be added", async () => {
    const response = await request(app)
        .post("/menu")
        .send({ name: "Special Chai", price: 35 });

    assert.equal(response.status, 201);
});

test("Customer should place an order", async () => {
    const response = await request(app)
        .post("/orders")
        .send({ item: "Special Chai" });

    assert.equal(response.status, 201);
});

after(() => {
    db.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
});
