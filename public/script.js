
const menuList = document.getElementById("menu-list");
const ordersList = document.getElementById("orders-list");
const menuCount = document.getElementById("menu-count");
const orderCount = document.getElementById("order-count");
const dbStatus = document.getElementById("db-status");
const toast = document.getElementById("toast");

const chaiEmojis = ["☕", "🍵", "🫖", "🥛", "🍂"];

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2600);
}

async function api(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            "Content-Type": "application/json"
        },
        ...options
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
    }

    return data;
}

async function loadMenu() {
    try {
        const menu = await api("/menu");

        menuCount.textContent = menu.length;

        if (menu.length === 0) {
            menuList.innerHTML =
                '<p class="empty-state">No menu items yet. Add your first item!</p>';
            return;
        }

        menuList.innerHTML = menu.map((item, index) => `
            <article class="menu-card">
                <div class="menu-art">${chaiEmojis[index % chaiEmojis.length]}</div>
                <h3>${escapeHTML(item.name)}</h3>
                <p>Freshly prepared, just for you.</p>
                <div class="menu-bottom">
                    <span class="price">₹${Number(item.price).toFixed(2)}</span>
                    <button class="order-button"
                        data-item="${escapeHTML(item.name)}">
                        Order now →
                    </button>
                </div>
            </article>
        `).join("");

        document.querySelectorAll(".order-button").forEach(button => {
            button.addEventListener("click", () => {
                placeOrder(button.dataset.item);
            });
        });
    } catch (error) {
        menuList.innerHTML =
            '<p class="empty-state">Could not load the menu. Please refresh.</p>';
        showToast(error.message);
    }
}

async function loadOrders() {
    try {
        const orders = await api("/orders");

        orderCount.textContent = orders.length;

        if (orders.length === 0) {
            ordersList.innerHTML =
                '<p class="empty-state">No orders yet. Your first order is waiting!</p>';
            return;
        }

        ordersList.innerHTML = orders.map(order => `
            <div class="order-row">
                <span class="order-number">#${order.id}</span>
                <span class="order-item">${escapeHTML(order.item)}</span>
                <span class="order-time">${formatDate(order.created_at)}</span>
            </div>
        `).join("");
    } catch (error) {
        ordersList.innerHTML =
            '<p class="empty-state">Could not load orders.</p>';
    }
}

async function checkHealth() {
    try {
        const health = await api("/health");
        dbStatus.textContent =
            health.database === "connected" ? "Connected" : "Offline";
    } catch {
        dbStatus.textContent = "Offline";
    }
}

async function placeOrder(item) {
    try {
        await api("/orders", {
            method: "POST",
            body: JSON.stringify({ item })
        });

        showToast(`${item} ordered successfully! ☕`);
        await loadOrders();
    } catch (error) {
        showToast(error.message);
    }
}

document.getElementById("show-add-form").addEventListener("click", () => {
    document.getElementById("add-panel").classList.toggle("hidden");
});

document.getElementById("add-menu-form").addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("item-name").value.trim();
    const price = Number(document.getElementById("item-price").value);

    try {
        await api("/menu", {
            method: "POST",
            body: JSON.stringify({ name, price })
        });

        event.target.reset();
        document.getElementById("add-panel").classList.add("hidden");

        showToast("New item added to your menu!");
        await loadMenu();
    } catch (error) {
        showToast(error.message);
    }
});

document.getElementById("refresh-orders").addEventListener("click", loadOrders);

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatDate(value) {
    if (!value) return "Just now";

    const date = new Date(value.replace(" ", "T") + "Z");

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

async function refreshDashboard() {
    await Promise.all([
        loadMenu(),
        loadOrders(),
        checkHealth()
    ]);
}

refreshDashboard();
