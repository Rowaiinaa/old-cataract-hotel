
// ==========================
// Light and Dark Theme
// ==========================

const themeToggle = document.getElementById("themeToggle");

const savedTheme = localStorage.getItem("theme");


// Apply the saved theme when the website opens

if (savedTheme === "dark") {

    document.body.classList.add("dark-mode");

    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';

}


// Change theme when the button is clicked

themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {

        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';

        localStorage.setItem("theme", "dark");

    } else {

        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';

        localStorage.setItem("theme", "light");

    }

});


// ==========================
// Mobile Navigation Menu
// ==========================

const menuToggle = document.getElementById("menuToggle");

const navLinks = document.getElementById("navLinks");

menuToggle.setAttribute("aria-expanded", "false");


// Open and close the mobile menu

menuToggle.addEventListener("click", function () {

    navLinks.classList.toggle("active");

    const isOpen = navLinks.classList.contains("active");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {

        menuToggle.innerHTML = '<i class="fa-solid fa-xmark"></i>';

    } else {

        menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';

    }

});


// Close the mobile menu after selecting a navigation link

document.querySelectorAll(".nav-links a").forEach(function (link) {

    link.addEventListener("click", function () {

        navLinks.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';

    });

});

// FAQ Section

const faqQuestions = document.querySelectorAll(".faq-question");

faqQuestions.forEach(function (question) {

    question.addEventListener("click", function () {

        const faqItem = question.parentElement;

        const isActive = faqItem.classList.contains("active");

        faqQuestions.forEach(function (otherQuestion) {

            otherQuestion.parentElement.classList.remove("active");

            otherQuestion.setAttribute("aria-expanded", "false");

        });

        if (!isActive) {

            faqItem.classList.add("active");

            question.setAttribute("aria-expanded", "true");

        }

    });

});

// ==========================
// Testimonials Slider
// ==========================

const reviewsTrack = document.getElementById("reviewsTrack");
const reviewDots = document.querySelectorAll("#reviewDots span");

let reviewIndex = 0;

function showReviews(index) {

    const viewport = reviewsTrack.parentElement;
    const card = reviewsTrack.children[0];

    const gap = parseFloat(getComputedStyle(reviewsTrack).gap) || 0;
    const cardWidth = card.offsetWidth + gap;

    const maxDistance = Math.max(
        0,
        reviewsTrack.scrollWidth - viewport.clientWidth
    );

    const reviewMax = Math.ceil(maxDistance / cardWidth);

    reviewIndex = Math.max(0, Math.min(index, reviewMax));

    const distance = Math.min(
        reviewIndex * cardWidth,
        maxDistance
    );

    reviewsTrack.style.transform =
        "translateX(-" + distance + "px)";

    reviewDots.forEach(function (dot, i) {

        dot.style.display = i <= reviewMax ? "" : "none";

        dot.classList.toggle("active", i === reviewIndex);

    });
}

if (reviewsTrack) {

    document.getElementById("reviewNext").addEventListener("click", function () {
        showReviews(reviewIndex + 1);
    });

    document.getElementById("reviewPrev").addEventListener("click", function () {
        showReviews(reviewIndex - 1);
    });

    reviewDots.forEach(function (dot, i) {
        dot.addEventListener("click", function () {
            showReviews(i);
        });
    });

    showReviews(0);

    window.addEventListener("resize", function () {
        showReviews(reviewIndex);
    });
}


// ==========================
// Explore Slider
// ==========================

const exploreImages = [
    { src: "images/hotel.jpg", title: "Aswan" },
    { src: "images/Garden.png", title: "Garden" },
    { src: "images/Balcony.jpeg", title: "Nile View" }
];

const exploreDots = document.querySelectorAll("#exploreDots span");

exploreDots.forEach(function (dot, i) {

    dot.addEventListener("click", function () {

        document.getElementById("exploreImg").src = exploreImages[i].src;
        document.getElementById("exploreTitle").textContent = exploreImages[i].title;

        exploreDots.forEach(function (d) { d.classList.remove("active"); });
        dot.classList.add("active");

    });

});


/* ---------- Fit the 1280px layout into narrower desktop windows ----------
   The desktop design is built at the Figma width (1280px). On windows between
   1001px and 1279px (laptops with 125%/150% scaling, DevTools open, ...) it used
   to overflow and show a horizontal scrollbar. Here we scale the whole page down
   so it fits the window exactly. At 1280px and wider nothing changes. */
(function () {
    var DESIGN_WIDTH = 1280;
    function fitPage() {
        var root = document.documentElement;
        root.style.zoom = "";
        var vw = root.clientWidth;
        if (window.innerWidth > 1000 && vw < DESIGN_WIDTH) {
            root.style.zoom = (vw / DESIGN_WIDTH).toFixed(4);
        }
    }
    fitPage();
    window.addEventListener("resize", fitPage);
})();


/* ---------- Landing page: featured rooms from the API ----------
   The 4 cards under "About Us" are loaded from MongoDB through
   GET /api/rooms?featured=true. The page must be opened through the
   Express server (http://127.0.0.1:3000) so the API is on the same origin. */
const FEATURED_ROOMS_URL = "/api/rooms?featured=true";
const FEATURED_COUNT = 4;
const FALLBACK_IMAGE = "images/hotel.jpg";

async function fetchFeaturedRooms() {
    const response = await fetch(FEATURED_ROOMS_URL);
    if (!response.ok) {
        throw new Error("Server error " + response.status);
    }
    const rooms = await response.json();
    return rooms.slice(0, FEATURED_COUNT);
}

function createRoomCard(room) {
    const card = document.createElement("div");
    card.className = "facility-card";

    const img = document.createElement("img");
    img.src = room.image;
    img.alt = room.name;
    img.onerror = function () {
        img.onerror = null;
        img.src = FALLBACK_IMAGE;
    };

    const title = document.createElement("h3");
    title.textContent = room.name;

    card.append(img, title);
    return card;
}

function renderFeaturedRooms(rooms) {
    const container = document.getElementById("featuredRooms");
    container.innerHTML = "";

    if (rooms.length === 0) {
        showError("No rooms available right now.");
        return;
    }

    rooms.forEach(function (room) {
        container.appendChild(createRoomCard(room));
    });
}

function showError(message) {
    const container = document.getElementById("featuredRooms");
    container.innerHTML = "";

    const box = document.createElement("p");
    box.className = "api-error";
    box.textContent = message;
    container.appendChild(box);
}

async function loadFeaturedRooms() {
    try {
        renderFeaturedRooms(await fetchFeaturedRooms());
    } catch (error) {
        console.error(error);
        showError("Could not load rooms. Please try again later.");
    }
}

loadFeaturedRooms();
