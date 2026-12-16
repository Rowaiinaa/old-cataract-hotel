const images = {
    single: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1000&q=85",
    double: "https://images.unsplash.com/photo-1669664863985-ac4a81e7483e?auto=format&fit=crop&fm=jpg&q=85&w=1000",
    deluxe: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=85",
    suite: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85"
};

const rooms = [
    {
        name: "Classic Single Room",
        category: "single",
        description: "A calm and comfortable retreat, ideal for solo travellers.",
        price: 120,
        capacity: 1,
        size: 25,
        image: images.single,
        amenities: ["Single Bed", "Wi-Fi", "Air Conditioning"],
        available: true,
        featured: true
    },
    {
        name: "Deluxe Double Room",
        category: "double",
        description: "A spacious room with elegant details for a relaxing stay together.",
        price: 180,
        capacity: 2,
        size: 35,
        image: images.double,
        amenities: ["King Bed", "Wi-Fi", "Breakfast"],
        available: true,
        featured: true
    },
    {
        name: "Nile View Deluxe",
        category: "deluxe",
        description: "Enjoy extra space and beautiful views in a refined setting.",
        price: 240,
        capacity: 2,
        size: 45,
        image: images.deluxe,
        amenities: ["King Bed", "Nile View", "Wi-Fi"],
        available: true,
        featured: true
    },
    {
        name: "Royal Nile Suite",
        category: "suite",
        description: "A luxurious suite with a separate lounge and exceptional comfort.",
        price: 380,
        capacity: 3,
        size: 85,
        image: images.suite,
        amenities: ["Separate Lounge", "Nile View", "Room Service"],
        available: true,
        featured: true
    },
    {
        name: "Garden Single Room",
        category: "single",
        description: "A peaceful single room overlooking the hotel's beautiful gardens.",
        price: 140,
        capacity: 1,
        size: 28,
        image: images.single,
        amenities: ["Single Bed", "Garden View", "Wi-Fi", "Air Conditioning"],
        available: true,
        featured: false
    },
    {
        name: "Superior Double Room",
        category: "double",
        description: "An elegant double room offering modern comfort and classic decoration.",
        price: 200,
        capacity: 2,
        size: 38,
        image: images.double,
        amenities: ["King Bed", "Wi-Fi", "Breakfast", "Air Conditioning"],
        available: true,
        featured: false
    },
    {
        name: "Garden View Deluxe",
        category: "deluxe",
        description: "A refined deluxe room with generous space and relaxing garden views.",
        price: 220,
        capacity: 2,
        size: 42,
        image: images.deluxe,
        amenities: ["King Bed", "Garden View", "Wi-Fi", "Room Service"],
        available: true,
        featured: false
    },
    {
        name: "Premium Nile Deluxe",
        category: "deluxe",
        description: "A premium accommodation experience with panoramic views of the Nile.",
        price: 280,
        capacity: 2,
        size: 50,
        image: images.deluxe,
        amenities: ["King Bed", "Nile View", "Breakfast", "Wi-Fi", "Balcony"],
        available: true,
        featured: false
    },
    {
        name: "Cataract Heritage Suite",
        category: "suite",
        description: "A spacious heritage-inspired suite combining historic elegance with modern comfort.",
        price: 450,
        capacity: 3,
        size: 95,
        image: images.suite,
        amenities: ["King Bed", "Separate Lounge", "Nile View", "Room Service", "Wi-Fi"],
        available: true,
        featured: false
    },
    {
        name: "Presidential Palace Suite",
        category: "suite",
        description: "An exclusive suite featuring generous living spaces and panoramic Nile views.",
        price: 650,
        capacity: 4,
        size: 130,
        image: images.suite,
        amenities: ["King Bed", "Separate Lounge", "Nile View", "Balcony", "Breakfast", "Room Service"],
        available: true,
        featured: false
    }
];

module.exports = rooms;