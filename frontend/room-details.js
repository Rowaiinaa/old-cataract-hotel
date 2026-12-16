// Member 4 — Load one room using its MongoDB document ID.
const API_URL = "/api/rooms";
const detailsStatus = document.getElementById("detailsStatus");
const detailsCard = document.getElementById("roomDetails");

const themeToggle = document.getElementById("themeToggle");
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
}
themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");
    const dark = document.body.classList.contains("dark-mode");
    themeToggle.innerHTML = dark
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem("theme", dark ? "dark" : "light");
});

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.setAttribute("aria-expanded", "false");
menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("active");
    const open = navLinks.classList.contains("active");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.innerHTML = open
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
});
document.querySelectorAll(".nav-links a").forEach(link => link.addEventListener("click", () => {
    navLinks.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
}));

function showError(message) {
    detailsStatus.hidden = false;
    detailsStatus.textContent = message;
    detailsCard.hidden = true;
}

async function loadRoomDetails() {
    const roomId = new URLSearchParams(window.location.search).get("id");
    if (!roomId) {
        showError("No room was selected. Please return to the rooms page and choose a room.");
        return;
    }

    try {
        const response = await fetch(API_URL + "/" + encodeURIComponent(roomId));
        const room = await response.json();

        if (!response.ok) {
            throw new Error(response.status === 404
                ? "This room could not be found. It may have been removed."
                : (room.message || "Unable to load this room."));
        }

        document.title = room.name + " | Old Cataract";
        const image = document.getElementById("detailsImage");
        image.src = room.image;
        image.alt = room.name;
        image.onerror = () => { image.src = "images/hotel.jpg"; };

        document.getElementById("detailsCategory").textContent = room.category;
        document.getElementById("detailsName").textContent = room.name;
        document.getElementById("detailsDescription").textContent = room.description;
        document.getElementById("detailsPrice").textContent =
            "$" + Number(room.price).toLocaleString("en-US") + " / night";
        document.getElementById("detailsCapacity").textContent = room.capacity + (Number(room.capacity) === 1 ? " guest" : " guests");
        document.getElementById("detailsSize").textContent = room.size;
        document.getElementById("detailsAvailability").textContent =
            room.available ? "Available for booking" : "Currently unavailable";

        const amenitiesList = document.getElementById("detailsAmenities");
        amenitiesList.replaceChildren();
        (Array.isArray(room.amenities) ? room.amenities : []).forEach(amenity => {
            const item = document.createElement("li");
            const icon = document.createElement("i");
            icon.className = "fa-solid fa-check";
            const label = document.createElement("span");
            label.textContent = amenity;
            item.append(icon, label);
            amenitiesList.appendChild(item);
        });
        if (!room.amenities || room.amenities.length === 0) {
            const item = document.createElement("li");
            item.textContent = "No amenities listed.";
            amenitiesList.appendChild(item);
        }

        const bookLink = document.getElementById("bookSelectedRoom");
        bookLink.href = "booking.html?roomId=" + encodeURIComponent(room._id) +
            "&category=" + encodeURIComponent(room.category);
        if (!room.available) {
            bookLink.setAttribute("aria-disabled", "true");
            bookLink.classList.add("disabled");
            bookLink.href = "#";
            bookLink.addEventListener("click", event => event.preventDefault());
        }

        detailsStatus.hidden = true;
        detailsCard.hidden = false;
    } catch (error) {
        showError(error.message + " Please check your connection and try again.");
    }
}

loadRoomDetails();
