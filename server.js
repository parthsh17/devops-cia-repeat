
const createApp = require("./app");
const createDatabase = require("./database");

const PORT = process.env.PORT || 5000;
const DB_PATH = process.env.DB_PATH || "./data/chai_stall.db";

const db = createDatabase(DB_PATH);
const app = createApp(db);

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Chai Stall running on port ${PORT}`);
    console.log(`SQLite database: ${DB_PATH}`);
});
