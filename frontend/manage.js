
const API_URL = "/api/rooms";

const roomsTable = document.getElementById("roomsTable");
const roomModal = document.getElementById("roomModal");
const roomForm = document.getElementById("roomForm");
const notification = document.getElementById("notification");

const addRoomBtn = document.getElementById("addRoomBtn");
const closeModal = document.getElementById("closeModal");
const cancelBtn = document.getElementById("cancelBtn");
const saveBtn = document.getElementById("saveBtn");

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const availabilityFilter = document.getElementById("availabilityFilter");

let rooms = [];
let editingRoomId = null;

// ============================
// API REQUEST
// ============================

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

// ============================
// NOTIFICATIONS
// ============================

function showNotification(message, type = "success") {
    notification.textContent = message;
    notification.className = `notification ${type}`;

    setTimeout(() => {
        notification.className = "notification";
        notification.textContent = "";
    }, 4000);
}

// ============================
// LOAD ROOMS
// ============================

async function loadRooms() {
    roomsTable.innerHTML = `
        <tr>
            <td colspan="6" class="empty-state">Loading rooms...</td>
        </tr>
    `;

    try {
        rooms = await apiRequest(API_URL);
        updateStatistics();
        renderRooms();
    } catch (error) {
        roomsTable.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;
        showNotification("Could not load rooms: " + error.message, "error");
    }
}

// ============================
// UPDATE STATISTICS
// ============================

function updateStatistics() {
    document.getElementById("totalRooms").textContent = rooms.length;

    document.getElementById("availableRooms").textContent =
        rooms.filter(room => room.available).length;

    document.getElementById("featuredRooms").textContent =
        rooms.filter(room => room.featured).length;

    document.getElementById("roomCount").textContent =
        `${rooms.length} rooms`;
}

// ============================
// SAFE HTML TEXT
// ============================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// ============================
// DISPLAY ROOMS
// ============================

function renderRooms() {
    const search = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const availability = availabilityFilter.value;

    const filteredRooms = rooms.filter(room => {
        const matchesSearch =
            room.name.toLowerCase().includes(search) ||
            room.description.toLowerCase().includes(search);

        const matchesCategory =
            !category || room.category === category;

        const matchesAvailability =
            availability === "" ||
            String(room.available) === availability;

        return matchesSearch && matchesCategory && matchesAvailability;
    });

    roomsTable.innerHTML = "";

    if (filteredRooms.length === 0) {
        roomsTable.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    No rooms found.
                </td>
            </tr>
        `;
        return;
    }

    filteredRooms.forEach(room => {
        const row = document.createElement("tr");

        const image = escapeHTML(room.image);
        const name = escapeHTML(room.name);
        const categoryName = escapeHTML(room.category);

        row.innerHTML = `
            <td>
                <div class="room-info">
                    <img src="${image}" alt="${name}" loading="lazy">
                    <div>
                        <span class="room-name">${name}</span>
                        <span class="room-size">${Number(room.size)} m²</span>
                    </div>
                </div>
            </td>

            <td>
                <span class="category-tag">${categoryName}</span>
            </td>

            <td>$${Number(room.price).toFixed(2)}</td>

            <td>${Number(room.capacity)} guests</td>

            <td>
                <span class="status ${room.available ? "available" : "unavailable"}">
                    ${room.available ? "Available" : "Unavailable"}
                </span>
            </td>

            <td>
                <div class="action-buttons">
                    <button class="action-btn edit" data-id="${escapeHTML(room._id)}">
                        Edit
                    </button>

                    <button class="action-btn delete" data-id="${escapeHTML(room._id)}">
                        Delete
                    </button>
                </div>
            </td>
        `;

        const roomImage = row.querySelector("img");
        roomImage.addEventListener("error", () => {
            roomImage.style.display = "none";
        });

        roomsTable.appendChild(row);
    });
}

// ============================
// OPEN ADD ROOM FORM
// ============================

function openAddModal() {
    editingRoomId = null;
    roomForm.reset();

    document.getElementById("modalTitle").textContent = "Add New Room";
    saveBtn.textContent = "Save Room";
    document.getElementById("formError").textContent = "";

    document.getElementById("available").checked = true;
    document.getElementById("featured").checked = false;

    roomModal.classList.add("open");
    roomModal.setAttribute("aria-hidden", "false");
}

// ============================
// OPEN EDIT ROOM FORM
// ============================

function openEditModal(room) {
    editingRoomId = room._id;

    document.getElementById("modalTitle").textContent = "Edit Room";
    saveBtn.textContent = "Update Room";

    document.getElementById("roomName").value = room.name;
    document.getElementById("category").value = room.category;
    document.getElementById("description").value = room.description;
    document.getElementById("price").value = room.price;
    document.getElementById("capacity").value = room.capacity;
    document.getElementById("size").value = room.size;
    document.getElementById("image").value = room.image;

    document.getElementById("amenities").value =
        (room.amenities || []).join(", ");

    document.getElementById("available").checked = room.available;
    document.getElementById("featured").checked = room.featured;

    document.getElementById("formError").textContent = "";

    roomModal.classList.add("open");
    roomModal.setAttribute("aria-hidden", "false");
}

// ============================
// CLOSE MODAL
// ============================

function closeRoomModal() {
    roomModal.classList.remove("open");
    roomModal.setAttribute("aria-hidden", "true");
    roomForm.reset();
    editingRoomId = null;
}

addRoomBtn.addEventListener("click", openAddModal);
closeModal.addEventListener("click", closeRoomModal);
cancelBtn.addEventListener("click", closeRoomModal);

roomModal.addEventListener("click", event => {
    if (event.target === roomModal) {
        closeRoomModal();
    }
});

// ============================
// VALIDATE FORM
// ============================

function validateRoom(data) {
    if (!data.name.trim()) {
        return "Please enter a room name.";
    }

    if (!["single", "double", "deluxe", "suite"].includes(data.category)) {
        return "Please select a valid category.";
    }

    if (!data.description.trim()) {
        return "Please enter a description.";
    }

    if (!Number.isFinite(data.price) || data.price < 0) {
        return "Price must be a valid non-negative number.";
    }

    if (!Number.isInteger(data.capacity) || data.capacity < 1) {
        return "Capacity must be at least 1 guest.";
    }

    if (!Number.isFinite(data.size) || data.size < 1) {
        return "Room size must be at least 1 m².";
    }

    try {
        const imageURL = new URL(data.image);
        if (!["http:", "https:"].includes(imageURL.protocol)) {
            return "Image must use a valid HTTP or HTTPS URL.";
        }
    } catch {
        return "Please enter a valid image URL.";
    }

    return "";
}

// ============================
// GET FORM DATA
// ============================

function getFormData() {
    return {
        name: document.getElementById("roomName").value.trim(),
        category: document.getElementById("category").value,
        description: document.getElementById("description").value.trim(),
        price: Number(document.getElementById("price").value),
        capacity: Number(document.getElementById("capacity").value),
        size: Number(document.getElementById("size").value),
        image: document.getElementById("image").value.trim(),

        amenities: document.getElementById("amenities").value
            .split(",")
            .map(item => item.trim())
            .filter(Boolean),

        available: document.getElementById("available").checked,
        featured: document.getElementById("featured").checked
    };
}

// ============================
// ADD / UPDATE ROOM
// ============================

roomForm.addEventListener("submit", async event => {
    event.preventDefault();

    const roomData = getFormData();
    const errorMessage = validateRoom(roomData);
    const formError = document.getElementById("formError");

    if (errorMessage) {
        formError.textContent = errorMessage;
        return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "Saving...";

    try {
        if (editingRoomId) {
            await apiRequest(`${API_URL}/${editingRoomId}`, {
                method: "PUT",
                body: JSON.stringify(roomData)
            });

            closeRoomModal();
            showNotification("Room updated successfully!");
        } else {
            await apiRequest(API_URL, {
                method: "POST",
                body: JSON.stringify(roomData)
            });

            closeRoomModal();
            showNotification("New room added successfully!");
        }

        await loadRooms();

    } catch (error) {
        formError.textContent = error.message;
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = editingRoomId ? "Update Room" : "Save Room";
    }
});

// ============================
// EDIT AND DELETE BUTTONS
// ============================

roomsTable.addEventListener("click", async event => {
    const button = event.target.closest("button[data-id]");

    if (!button) return;

    const roomId = button.dataset.id;
    const room = rooms.find(item => item._id === roomId);

    if (!room) return;

    if (button.classList.contains("edit")) {
        openEditModal(room);
        return;
    }

    if (button.classList.contains("delete")) {
        const confirmed = confirm(
            `Are you sure you want to delete "${room.name}"?`
        );

        if (!confirmed) return;

        button.disabled = true;

        try {
            await apiRequest(`${API_URL}/${roomId}`, {
                method: "DELETE"
            });

            showNotification("Room deleted successfully!");
            await loadRooms();

        } catch (error) {
            showNotification(error.message, "error");
            button.disabled = false;
        }
    }
});

// ============================
// SEARCH AND FILTERS
// ============================

searchInput.addEventListener("input", renderRooms);
categoryFilter.addEventListener("change", renderRooms);
availabilityFilter.addEventListener("change", renderRooms);

// ============================
// LIGHT / DARK MODE
// ============================

const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
    document.body.classList.toggle("dark-mode", theme === "dark");
    themeToggle.textContent = theme === "dark" ? "☀" : "☾";
}

applyTheme(localStorage.getItem("theme") || "light");

themeToggle.addEventListener("click", () => {
    const newTheme = document.body.classList.contains("dark-mode")
        ? "light"
        : "dark";

    localStorage.setItem("theme", newTheme);
    applyTheme(newTheme);
});

// ============================
// START DASHBOARD
// ============================

loadRooms();
