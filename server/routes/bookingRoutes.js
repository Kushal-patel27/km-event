import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { createBooking, getMyBookings, cancelMyBooking, getEventBookingsForOrganizer, getAllBookings, deleteBooking, getBookedSeats, downloadTicketPDF, downloadTicketPDFPublic, getAdminAllBookings, searchBookingByBookingId, searchBookingsByUser, searchBookingByTicketId } from "../controllers/bookingController.js";

const router = express.Router();

router.post("/", protect, createBooking);
router.get("/my", protect, getMyBookings);
router.post("/:bookingId/cancel", protect, cancelMyBooking);
router.get(
  "/event/:eventId",
  protect,
  getEventBookingsForOrganizer
);
router.get("/event/:eventId/seats", getBookedSeats); // Public endpoint to check seat availability
router.get("/public/:bookingId/ticket/:ticketIndex/pdf", downloadTicketPDFPublic); // Signed public PDF link for WhatsApp delivery
router.get("/:bookingId/ticket/:ticketIndex/pdf", protect, downloadTicketPDF); // Download ticket PDF

// Admin API endpoints
router.get("/admin/all-bookings", protect, getAdminAllBookings); // Get all bookings with pagination
router.get("/admin/search-booking", protect, searchBookingByBookingId); // Search by booking ID
router.get("/admin/search-ticket", protect, searchBookingByTicketId); // Search by ticket ID
router.get("/admin/search-user", protect, searchBookingsByUser); // Search by email/name

router.get('/all', protect, getAllBookings)
router.delete('/:id', protect, deleteBooking)

export default router;
