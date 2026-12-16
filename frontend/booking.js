// Member 6: booking system connected to the API
let rooms = [];

const form = document.getElementById("bookingForm");
const roomSelect = document.getElementById("roomType");
const checkInInput = document.getElementById("checkIn");
const checkOutInput = document.getElementById("checkOut");
const guestsSelect = document.getElementById("guests");
const totalPrice = document.getElementById("totalPrice");
const nightlyPrice = document.getElementById("nightlyPrice");
const nightCount = document.getElementById("nightCount");
const priceDetails = document.getElementById("priceDetails");
const confirmationCard = document.getElementById("confirmationCard");

// Shared theme preference and mobile navigation used by the other pages.
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
}
themeToggle.addEventListener("click", function () {
    document.body.classList.toggle("dark-mode");
    const dark = document.body.classList.contains("dark-mode");
    themeToggle.innerHTML = dark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    localStorage.setItem("theme", dark ? "dark" : "light");
});
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.setAttribute("aria-expanded", "false");
menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("active");
    const open = navLinks.classList.contains("active");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
});
document.querySelectorAll(".nav-links a").forEach(link => link.addEventListener("click", () => {
    navLinks.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
}));

// Set the earliest selectable check-in date to today.
const today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
const todayString = today.toISOString().slice(0, 10);
checkInInput.min = todayString;
checkOutInput.min = todayString;

const formMessage = document.getElementById("formMessage");
const submitButton = form.querySelector("button[type=submit]");

// The selected room is the one whose MongoDB ID is in the dropdown
function getSelectedRoom() {
    return rooms.find(room => room._id === roomSelect.value);
}

// Guest choices follow the capacity of the selected room
function updateGuestOptions() {
    const room = getSelectedRoom();
    const previous = Number(guestsSelect.value) || 1;
    const max = room ? room.capacity : 1;
    guestsSelect.replaceChildren();
    for (let i = 1; i <= max; i++) {
        guestsSelect.add(new Option(i + (i === 1 ? " Guest" : " Guests"), i));
    }
    guestsSelect.value = Math.min(previous, max);
}

async function loadAvailableRooms() {
    try {
        const response = await fetch("/api/rooms?available=true");
        if (!response.ok) throw new Error();
        rooms = await response.json();
        rooms.forEach(function (room) {
            roomSelect.add(new Option(room.name + " — $" + room.price + " / night", room._id));
        });
        // Preselect the room sent by the details page (?roomId=...)
        const roomId = new URLSearchParams(window.location.search).get("roomId");
        if (rooms.some(room => room._id === roomId)) roomSelect.value = roomId;
        updateGuestOptions();
        calculateTotalPrice();
    } catch (error) {
        formMessage.textContent = "Could not load rooms. Please refresh the page.";
    }
}

function getNightCount() {
    if (!checkInInput.value || !checkOutInput.value) return 0;
    const start = new Date(checkInInput.value + "T00:00:00");
    const end = new Date(checkOutInput.value + "T00:00:00");
    return Math.round((end - start) / 86400000);
}

function calculateTotalPrice() {
    const room = getSelectedRoom();
    const nights = getNightCount();
    if (room) {
        nightlyPrice.textContent = "$" + room.price.toLocaleString("en-US");
    } else {
        nightlyPrice.textContent = "—";
    }
    nightCount.textContent = nights > 0 ? nights + (nights === 1 ? " night" : " nights") : "—";
    if (room && nights > 0) {
        const total = room.price * nights;
        totalPrice.textContent = "$" + total.toLocaleString("en-US");
        priceDetails.textContent = room.name + " × " + nights + (nights === 1 ? " night" : " nights");
    } else {
        totalPrice.textContent = "$0";
        priceDetails.textContent = "Select a room and valid dates to calculate your stay.";
    }
}

function clearErrors() {
    document.querySelectorAll(".field-error").forEach(el => el.textContent = "");
    document.querySelectorAll(".form-field input, .form-field select").forEach(el => el.classList.remove("invalid"));
    document.getElementById("formMessage").textContent = "";
}
function showError(fieldId, errorId, message) {
    document.getElementById(fieldId).classList.add("invalid");
    document.getElementById(errorId).textContent = message;
}

roomSelect.addEventListener("change", updateGuestOptions);
[roomSelect, checkInInput, checkOutInput, guestsSelect].forEach(el => el.addEventListener("change", calculateTotalPrice));
checkInInput.addEventListener("change", function () {
    checkOutInput.min = checkInInput.value || todayString;
    if (checkOutInput.value && checkOutInput.value <= checkInInput.value) {
        checkOutInput.value = "";
    }
    calculateTotalPrice();
});

function validateBookingForm() {
    clearErrors();
    let valid = true;
    function check(ok, fieldId, errorId, message) {
        if (!ok) { showError(fieldId, errorId, message); valid = false; }
    }
    const value = id => document.getElementById(id).value.trim();

    check(value("guestName").length >= 2, "guestName", "nameError", "Please enter your full name.");
    check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("guestEmail")), "guestEmail", "emailError", "Please enter a valid email address.");
    check(/^\+?[0-9 ]{8,16}$/.test(value("guestPhone")), "guestPhone", "phoneError", "Please enter a valid phone number.");
    check(roomSelect.value, "roomType", "roomError", "Please choose a room.");
    check(checkInInput.value >= todayString, "checkIn", "checkInError", "Choose today or a future check-in date.");
    check(checkOutInput.value > checkInInput.value, "checkOut", "checkOutError", "Check-out must be after check-in.");

    if (!valid) formMessage.textContent = "Please correct the highlighted fields before continuing.";
    return valid;
}

// Save the reservation in MongoDB
async function submitBooking(event) {
    event.preventDefault();
    if (!validateBookingForm()) return;

    submitButton.disabled = true;
    try {
        const response = await fetch("/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                roomId: roomSelect.value,
                guestName: document.getElementById("guestName").value.trim(),
                email: document.getElementById("guestEmail").value.trim(),
                phone: document.getElementById("guestPhone").value.trim(),
                checkIn: checkInInput.value,
                checkOut: checkOutInput.value,
                guests: Number(guestsSelect.value)
            })
        });
        const booking = await response.json();
        if (!response.ok) throw new Error(booking.message);
        showConfirmation(booking);
    } catch (error) {
        formMessage.textContent = error.message || "Booking failed. Please try again.";
    } finally {
        submitButton.disabled = false;
    }
}
form.addEventListener("submit", submitBooking);

// Runs only after the database has saved the booking
function showConfirmation(booking) {
    const name = booking.guestName;
    const nights = getNightCount();
    document.getElementById("confirmedName").textContent = name;
    const details = [
        ["Guest", name],
        ["Email", booking.email],
        ["Room", getSelectedRoom().name],
        ["Check-in", checkInInput.value],
        ["Check-out", checkOutInput.value],
        ["Guests", booking.guests],
        ["Duration", nights + (nights === 1 ? " night" : " nights")],
        ["Total", "$" + booking.totalPrice.toLocaleString("en-US")],
        ["Booking ID", booking._id]
    ];
   const confirmationDetails =
    document.getElementById("confirmationDetails");

confirmationDetails.textContent = "";

details.forEach(function (detail) {

    const paragraph = document.createElement("p");
    const label = document.createElement("span");
    const value = document.createElement("strong");

    label.textContent = detail[0];
    value.textContent = detail[1];

    paragraph.appendChild(label);
    paragraph.appendChild(value);

    confirmationDetails.appendChild(paragraph);

});
    form.hidden = true;
    confirmationCard.hidden = false;
    window.scrollTo({ top: document.querySelector(".booking-layout").offsetTop - 20, behavior: "smooth" });
}

document.getElementById("newBookingBtn").addEventListener("click", function () {
    form.reset();
    updateGuestOptions();
    form.hidden = false;
    confirmationCard.hidden = true;
    clearErrors();
    checkInInput.min = todayString;
    checkOutInput.min = todayString;
    calculateTotalPrice();
    window.scrollTo({ top: document.querySelector(".booking-layout").offsetTop - 20, behavior: "smooth" });
});

loadAvailableRooms();
