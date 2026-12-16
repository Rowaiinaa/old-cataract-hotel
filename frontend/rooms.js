// Member 4 — Rooms Listing and Details integration
const API_URL = "/api/rooms";

const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
}
themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    themeToggle.innerHTML = isDark
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem("theme", isDark ? "dark" : "light");
});

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.setAttribute("aria-expanded", "false");
menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("active");
    const isOpen = navLinks.classList.contains("active");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.innerHTML = isOpen
        ? '<i class="fa-solid fa-xmark"></i>'
        : '<i class="fa-solid fa-bars"></i>';
});
document.querySelectorAll(".nav-links a").forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    });
});

const roomsGrid = document.getElementById("roomsGrid");
const roomsStatus = document.getElementById("roomsStatus");
const noRooms = document.getElementById("noRooms");
const filterButtons = document.querySelectorAll(".filter-btn");
let currentCategory = "all";

function createRoomCard(room) {
    const card = document.createElement("article");
    card.className = "room-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "room-image";

    const image = document.createElement("img");
    image.src = room.image;
    image.alt = room.name || "Hotel room";
    image.loading = "lazy";
    image.onerror = function () {
        image.src = "images/hotel.jpg";
    };

    const tag = document.createElement("span");
    tag.className = "room-tag";
    tag.textContent = room.category || "Room";
    imageWrap.append(image, tag);

    const info = document.createElement("div");
    info.className = "room-info";

    const titleRow = document.createElement("div");
    titleRow.className = "room-title-row";

    const title = document.createElement("h3");
    title.textContent = room.name;

    const price = document.createElement("span");
    price.className = "room-price";
    price.append(document.createTextNode("$" + Number(room.price).toLocaleString("en-US") + " "));
    const perNight = document.createElement("small");
    perNight.textContent = "/ night";
    price.appendChild(perNight);
    titleRow.append(title, price);

    const description = document.createElement("p");
    description.className = "room-description";
    description.textContent = room.description;

    const facilities = document.createElement("ul");
    facilities.className = "room-facilities";

    const facts = [
        { icon: "fa-user-group", text: room.capacity + (Number(room.capacity) === 1 ? " Guest" : " Guests") },
        { icon: "fa-ruler-combined", text: room.size + " m²" },
        ...(Array.isArray(room.amenities) ? room.amenities.slice(0, 2).map((amenity, index) => ({
            icon: index === 0 ? "fa-star" : "fa-check",
            text: amenity
        })) : [])
    ];
    facts.forEach(function (fact) {
        const item = document.createElement("li");
        const icon = document.createElement("i");
        icon.className = "fa-solid " + fact.icon;
        const text = document.createElement("span");
        text.textContent = fact.text;
        item.append(icon, text);
        facilities.appendChild(item);
    });

    const detailsLink = document.createElement("a");
    detailsLink.className = "room-book-btn";
    detailsLink.href = "room-details.html?id=" + encodeURIComponent(room._id);
    detailsLink.append(
        document.createTextNode("View Details "),
        Object.assign(document.createElement("i"), { className: "fa-solid fa-arrow-right" })
    );

    info.append(titleRow, description, facilities, detailsLink);
    card.append(imageWrap, info);
    return card;
}

async function loadRooms(category = "all") {
    currentCategory = category;
    roomsGrid.replaceChildren();
    noRooms.hidden = true;
    roomsStatus.hidden = false;
    roomsStatus.textContent = "Loading rooms...";

    try {
        const query = category === "all" ? "" : "?category=" + encodeURIComponent(category);
        const response = await fetch(API_URL + query);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Could not load rooms.");
        }

        if (!Array.isArray(result) || result.length === 0) {
            roomsStatus.hidden = true;
            noRooms.hidden = false;
            noRooms.textContent = "No rooms found for this category.";
            return;
        }

        const fragment = document.createDocumentFragment();
        result.forEach(room => fragment.appendChild(createRoomCard(room)));
        roomsGrid.appendChild(fragment);
        roomsStatus.hidden = true;
    } catch (error) {
        roomsStatus.hidden = false;
        roomsStatus.textContent = error.message + " Please make sure the server and MongoDB are running, then refresh the page.";
    }
}

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        const selectedCategory = button.dataset.filter;
        filterButtons.forEach(function (item) {
            const active = item === button;
            item.classList.toggle("active", active);
            item.setAttribute("aria-pressed", String(active));
        });
        loadRooms(selectedCategory);
    });
});

loadRooms();
