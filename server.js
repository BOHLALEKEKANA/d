// Import required packages
const express = require('express');
const cors = require('cors');
const path = require('path');

// Create an Express application
const app = express();
const port = 3000;

// --- Middleware ---
// Enable CORS (Cross-Origin Resource Sharing) so your front-end can talk to this server
app.use(cors());
// Enable the server to understand JSON formatted request bodies
app.use(express.json());
// Serve static files (HTML, CSS, JS, images) from the current directory
app.use(express.static(__dirname));


// --- In-Memory Database ---
// We'll use a simple array to store bookings. In a real application, you would use a database like PostgreSQL or MongoDB.
const bookings = [
    // Some initial mock data to simulate existing bookings
    { roomType: "Standard Room", checkIn: "2025-11-05", checkOut: "2025-11-07" },
    { roomType: "Deluxe Room", checkIn: "2025-11-06", checkOut: "2025-11-08" },
];

// --- API Routes ---

// GET / - Serve the home page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// GET /api/bookings - Returns all current bookings
app.get('/api/bookings', (req, res) => {
    res.json(bookings);
});

// POST /api/bookings - Creates a new booking
app.post('/api/bookings', (req, res) => {
    const newBooking = req.body;

    // --- Availability Check Logic ---
    const isDateRangeAvailable = (checkIn, checkOut, roomType) => {
        const newCheckIn = new Date(checkIn);
        const newCheckOut = new Date(checkOut);

        for (const booking of bookings) {
            if (booking.roomType === roomType) {
                const bookedCheckIn = new Date(booking.checkIn);
                const bookedCheckOut = new Date(booking.checkOut);
                // Check for overlap
                if (newCheckIn < bookedCheckOut && newCheckOut > bookedCheckIn) {
                    return false; // Dates overlap, so it's not available
                }
            }
        }
        return true; // No overlap found, it's available
    };

    if (isDateRangeAvailable(newBooking.checkIn, newBooking.checkOut, newBooking.roomType)) {
        // If available, add the booking to our "database"
        bookings.push(newBooking);
        console.log('Booking successful:', newBooking);
        res.status(201).json({ message: 'Booking confirmed! We will send you a confirmation email.' });
    } else {
        // If not available, send a conflict error
        res.status(409).json({ message: `The ${newBooking.roomType} is not available for the selected dates. Please choose different dates.` });
    }
});

// Start the server and listen for requests on the specified port
app.listen(port, () => {
    console.log(`Wise Guest server listening at http://localhost:${port}`);
});

