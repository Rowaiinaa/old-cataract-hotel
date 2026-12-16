# Old Cataract Hotel Booking

A hotel website where visitors browse rooms and make reservations, and staff manage the rooms.

## Team

|Full name|Student ID|Main contribution|
|-|-|-|
|Aly Amr ElSiginy|2406248749|Project setup and database|
|Esraa Osama AlHindawy|2406245630|Backend REST API|
|Dana Osama ElManakhly|2406244183|Landing page integration|
|Logine Mohamed Yakout|2406246574|Rooms listing and details pages|
|Ganna Ahmad AlGohary|2402249496|Room management page|
|Rowaina Atef Awny|2406241327|Booking system, testing and submission|

## Tech stack

* Front-end: HTML, CSS, JavaScript (fetch API)
* Back-end: Node.js, Express, MongoDB, Mongoose, dotenv

## How to run

1. Install [Node.js](https://nodejs.org) and [MongoDB Community Server](https://www.mongodb.com/try/download/community), and make sure MongoDB is running.
2. In `backend/`, copy `.env.example` to `.env`:

```
   PORT=3000
   MONGODB\_URI=mongodb://127.0.0.1:27017/hotel\_booking
   ```

3. Run:

```
   cd backend
   npm install
   npm run seed
   npm run dev
   ```

4. Open http://localhost:3000 (management page: http://localhost:3000/manage.html).

## API routes

|Method|Route|What it does|
|-|-|-|
|GET|/api/health|Server and database status|
|GET|/api/rooms|All rooms; filters: `category`, `available`, `featured`|
|GET|/api/rooms/:id|One room|
|POST|/api/rooms|Add a room|
|PUT|/api/rooms/:id|Edit a room|
|DELETE|/api/rooms/:id|Delete a room|
|GET|/api/bookings|All bookings|
|POST|/api/bookings|Create a booking|

## Screenshots

| Page | Light | Dark |
|---|---|---|
| Home | ![](screenshots/home-light.png) | ![](screenshots/home-dark.png) |
| Rooms | ![](screenshots/rooms-light.png) | ![](screenshots/rooms-dark.png) |
| Room details | ![](screenshots/roomdetails-light.png) | ![](screenshots/roomdetails-dark.png) |
| Booking | ![](screenshots/booking-light.png) | ![](screenshots/booking-dark.png) |
| Manage | ![](screenshots/manage-light.png) | ![](screenshots/manage-dark.png) |


