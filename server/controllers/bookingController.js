import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import User from "../models/User.js";
import mongoose from "mongoose";
import crypto from "crypto";
import generateQR, { generateBookingQRCode } from "../utils/generateQR.js";
import { ADMIN_ROLE_SET } from "../models/User.js";
import SystemConfig from "../models/SystemConfig.js";
import FeatureToggle from "../models/FeatureToggle.js";
import { sendBookingConfirmationEmail } from "../utils/emailService.js";
import { generateTicketPDF } from "../utils/generateTicketPDF.js";
import { sendBookingConfirmationWhatsApp } from "../utils/whatsappService.js";
import { notifyNextInLine } from "./waitlistController.js";
import OrganizerSubscription from "../models/OrganizerSubscription.js";
import Commission from "../models/Commission.js";
import Coupon from "../models/Coupon.js";
import generateUniqueBookingId from "../utils/generateBookingId.js";

const CANCELLATION_STATUSES = new Set(["cancelled", "refunded"]);

async function restoreTicketsAndNotifyWaitlist(booking) {
  if (!booking?.event) return;

  const eventId = booking.event?._id || booking.event;
  const event = await Event.findById(eventId);
  if (!event) return;

  const quantity = Number(booking.quantity) || 0;
  if (quantity <= 0) return;

  if (Array.isArray(event.ticketTypes) && event.ticketTypes.length > 0 && booking.ticketType?.name) {
    const ticketType = event.ticketTypes.find((t) => t.name === booking.ticketType.name);
    if (ticketType) {
      ticketType.available = (ticketType.available ?? 0) + quantity;
    }

    const aggregatedAvailable = event.ticketTypes.reduce((sum, t) => sum + (t?.available ?? 0), 0);
    const aggregatedTotal = event.ticketTypes.reduce((sum, t) => sum + (t?.quantity ?? 0), 0);
    event.availableTickets = Math.max(0, aggregatedAvailable);
    event.totalTickets = Math.max(0, aggregatedTotal);
  } else if (typeof event.availableTickets === "number") {
    event.availableTickets = Math.max(0, event.availableTickets + quantity);
  }

  await event.save();

  try {
    const ticketTypeName = booking.ticketType?.name || "General";
    await notifyNextInLine(event._id, ticketTypeName, quantity);
  } catch (waitlistError) {
    console.error("Error notifying waitlist:", waitlistError);
  }
}

async function reduceTicketsForReactivation(booking) {
  if (!booking?.event) {
    return { ok: false, message: "Event not found" };
  }

  const eventId = booking.event?._id || booking.event;
  const event = await Event.findById(eventId);
  if (!event) {
    return { ok: false, message: "Event not found" };
  }

  const quantity = Number(booking.quantity) || 0;
  if (quantity <= 0) {
    return { ok: true };
  }

  if (Array.isArray(event.ticketTypes) && event.ticketTypes.length > 0 && booking.ticketType?.name) {
    const ticketType = event.ticketTypes.find((t) => t.name === booking.ticketType.name);
    if (ticketType) {
      if ((ticketType.available ?? 0) < quantity) {
        return {
          ok: false,
          message: `Not enough tickets available. Only ${ticketType.available ?? 0} ${ticketType.name} tickets remaining.`
        };
      }
      ticketType.available = Math.max(0, (ticketType.available ?? 0) - quantity);
    }

    const aggregatedAvailable = event.ticketTypes.reduce((sum, t) => sum + (t?.available ?? 0), 0);
    const aggregatedTotal = event.ticketTypes.reduce((sum, t) => sum + (t?.quantity ?? 0), 0);
    event.availableTickets = Math.max(0, aggregatedAvailable);
    event.totalTickets = Math.max(0, aggregatedTotal);
  } else if (typeof event.availableTickets === "number") {
    if (event.availableTickets < quantity) {
      return {
        ok: false,
        message: `Not enough tickets available. Only ${event.availableTickets} tickets remaining.`
      };
    }
    event.availableTickets = Math.max(0, event.availableTickets - quantity);
  }

  await event.save();
  return { ok: true };
}

async function updateCommissionForStatusTransition({ booking, status, previousStatus }) {
  const wasActive = !CANCELLATION_STATUSES.has(previousStatus);
  const isNowActive = !CANCELLATION_STATUSES.has(status);

  if (!wasActive && isNowActive) {
    let commission = await Commission.findOne({ booking: booking._id });
    if (commission) {
      commission.status = "pending";
      commission.updatedAt = new Date();
      await commission.save();
      return;
    }

    try {
      const eventId = booking.event?._id || booking.event;
      const event = await Event.findById(eventId);
      if (!event) return;

      const organizerSubscription = await OrganizerSubscription.findOne({ organizer: event.organizer });
      const defaultCommissionPercentage = 30;
      const commissionPercentage = organizerSubscription?.currentCommissionPercentage ?? defaultCommissionPercentage;

      const quantity = Number(booking.quantity) || 1;
      const ticketPrice = booking.ticketType?.price || (booking.totalAmount / quantity);
      const subtotal = booking.totalAmount;
      const commissionAmount = (subtotal * commissionPercentage) / 100;
      const organizerAmount = subtotal - commissionAmount;

      commission = new Commission({
        booking: booking._id,
        event: eventId,
        organizer: event.organizer,
        ticketPrice,
        quantity,
        subtotal,
        commissionPercentage,
        commissionAmount,
        organizerAmount,
        platformAmount: commissionAmount,
        status: "pending",
      });
      await commission.save();
    } catch (commissionError) {
      console.error("[BOOKING] Error restoring commission:", commissionError.message);
    }
    return;
  }

  if (wasActive && !isNowActive) {
    const commission = await Commission.findOne({ booking: booking._id });
    if (commission && commission.status === "pending") {
      commission.status = "processed";
      commission.notes = `Booking ${status} - Commission voided`;
      commission.updatedAt = new Date();
      await commission.save();
    }
  }
}

function getTicketLinkSecret() {
  return process.env.BOOKING_TICKET_LINK_SECRET || process.env.JWT_SECRET || "km_event_ticket_secret";
}

function signTicketLink({ bookingId, ticketIndex, expiresAtMs }) {
  const payload = `${bookingId}:${ticketIndex}:${expiresAtMs}`;
  return crypto
    .createHmac("sha256", getTicketLinkSecret())
    .update(payload)
    .digest("hex");
}

function buildSignedTicketPdfUrl({ bookingId, ticketIndex, expiryHours = 72 }) {
  const expiresAtMs = Date.now() + expiryHours * 60 * 60 * 1000;
  const sig = signTicketLink({ bookingId, ticketIndex, expiresAtMs });
  const backendBaseUrl = process.env.BACKEND_PUBLIC_URL || process.env.API_URL || "http://localhost:5000";

  return `${backendBaseUrl}/api/bookings/public/${bookingId}/ticket/${ticketIndex}/pdf?exp=${expiresAtMs}&sig=${sig}`;
}

function verifySignedTicketLink({ bookingId, ticketIndex, exp, sig }) {
  if (!bookingId || ticketIndex === undefined || !exp || !sig) return false;
  const expiresAtMs = Number(exp);
  if (!Number.isFinite(expiresAtMs) || Date.now() > expiresAtMs) return false;

  const expectedSig = signTicketLink({ bookingId, ticketIndex, expiresAtMs });
  const providedBuffer = Buffer.from(String(sig));
  const expectedBuffer = Buffer.from(expectedSig);

  if (providedBuffer.length !== expectedBuffer.length) return false;
  return crypto.timingSafeEqual(providedBuffer, expectedBuffer);
}

function generateUniqueTicketId() {
  // Generate a short ticket ID like A1B2C3D4 (8 characters)
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  const randomBytes = crypto.randomBytes(4);
  for (let i = 0; i < 8; i++) {
    result += chars[randomBytes[i % 4] % chars.length];
  }
  return result;
}

function escapeRegex(value = "") {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getEventScopeFilterForUser(user) {
  if (!user) return { event: { $in: [] } };

  if (user.role === "super_admin" || user.role === "admin") {
    return {};
  }

  const assignedEventIds = Array.isArray(user.assignedEvents)
    ? user.assignedEvents.filter(Boolean)
    : [];

  if (assignedEventIds.length > 0) {
    return { event: { $in: assignedEventIds } };
  }

  const organizerEvents = await Event.find({ organizer: user._id }).select("_id").lean();
  const organizerEventIds = organizerEvents.map((event) => event._id);

  return { event: { $in: organizerEventIds } };
}

export const createBooking = async (req, res) => {
  const { eventId, quantity, ticketTypeId, seats, coupon } = req.body;

  try {
    // Ensure user is authenticated
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const event = await Event.findById(eventId);
    if (!event)
      return res.status(404).json({ message: "Event not found" });

    const requestedQuantity = Number(quantity) || 0;
    if (requestedQuantity <= 0) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    try {
      const systemConfig = await SystemConfig.findById("system_config");
      const maxPerUser = Number(systemConfig?.ticketLimits?.maxPerUser);
      // Check max tickets PER BOOKING, not cumulative across all bookings
      if (Number.isFinite(maxPerUser) && maxPerUser > 0) {
        console.log(`[BOOKING] Max tickets per booking: ${maxPerUser}, requested: ${requestedQuantity}`);
        if (requestedQuantity > maxPerUser) {
          console.log(`[BOOKING] BOOKING LIMIT EXCEEDED: ${requestedQuantity} > ${maxPerUser}`);
          return res.status(400).json({
            message: `Maximum ${maxPerUser} tickets allowed per booking.`
          });
        }
      }
    } catch (limitError) {
      console.error('[BOOKING] Error checking max tickets per booking:', limitError.message);
    }

    // Check if ticketing feature is enabled for this event
    try {
      const featureToggle = await FeatureToggle.findOne({ eventId: eventId });
      if (featureToggle && featureToggle.features?.ticketing?.enabled === false) {
        return res.status(403).json({ 
          message: "Ticketing is disabled for this event",
          feature: "ticketing"
        });
      }
    } catch (featureError) {
      console.error('[BOOKING] Error checking ticketing feature:', featureError.message);
      // Continue if feature check fails
    }

    const hasTicketTypes = Array.isArray(event.ticketTypes) && event.ticketTypes.length > 0;
    const totalAvailableFromTypes = hasTicketTypes
      ? event.ticketTypes.reduce((sum, t) => sum + (t?.available ?? 0), 0)
      : null;

    // Handle ticket type selection
    let ticketTypeData = null;
    let price = event.price;

    if (hasTicketTypes) {
      if (!ticketTypeId) {
        return res.status(400).json({ message: "Ticket type is required" });
      }

      if (totalAvailableFromTypes < requestedQuantity) {
        return res.status(400).json({ message: `Only ${totalAvailableFromTypes} tickets available` });
      }

      const selectedType = event.ticketTypes.id(ticketTypeId);
      if (!selectedType) {
        return res.status(400).json({ message: "Invalid ticket type" });
      }
      if (selectedType.available < requestedQuantity) {
        return res.status(400).json({ message: `Only ${selectedType.available} tickets available for ${selectedType.name}` });
      }

      price = selectedType.price;
      ticketTypeData = {
        name: selectedType.name,
        price: selectedType.price,
        description: selectedType.description || ''
      };
      // Reduce ticket type availability for the selected bucket now
      selectedType.available = Math.max(0, selectedType.available - requestedQuantity);
    } else {
      if (event.availableTickets < requestedQuantity)
        return res.status(400).json({ message: "Not enough tickets" });
    }

    // If seats are provided, validate them
    if (seats && Array.isArray(seats)) {
      // Check if number of seats matches quantity
      if (seats.length !== requestedQuantity) {
        return res.status(400).json({ 
          message: `Number of seats (${seats.length}) must match quantity (${requestedQuantity})` 
        });
      }

      // Check for duplicate seats in this booking
      const uniqueSeats = new Set(seats);
      if (uniqueSeats.size !== seats.length) {
        return res.status(400).json({ message: "Duplicate seats selected" });
      }

      // Check if event has capacity and seats are within range
      if (event.capacity && isFinite(event.capacity)) {
        const invalidSeats = seats.filter(s => s < 1 || s > event.capacity);
        if (invalidSeats.length > 0) {
          return res.status(400).json({ 
            message: `Invalid seat numbers: ${invalidSeats.join(', ')}` 
          });
        }

        // Check if any seats are already booked
        const existingBookings = await Booking.find({ 
          event: eventId,
          seats: { $exists: true, $ne: [] },
          status: { $nin: ["cancelled", "refunded"] }
        });

        const bookedSeats = new Set();
        existingBookings.forEach(booking => {
          if (Array.isArray(booking.seats)) {
            booking.seats.forEach(seat => bookedSeats.add(seat));
          }
        });

        const conflictingSeats = seats.filter(s => bookedSeats.has(s));
        if (conflictingSeats.length > 0) {
          return res.status(400).json({ 
            message: `Seats already booked: ${conflictingSeats.join(', ')}` 
          });
        }
      }
    }

    const totalAmount = requestedQuantity * price;

    // Check if payments feature is enabled for this event
    try {
      const featureToggle = await FeatureToggle.findOne({ eventId: eventId });
      if (featureToggle && featureToggle.features?.payments?.enabled === false) {
        return res.status(403).json({ 
          message: "Payment processing is disabled for this event",
          feature: "payments"
        });
      }
    } catch (featureError) {
      console.error('[BOOKING] Error checking payments feature:', featureError.message);
      // Continue if feature check fails
    }

    // Generate unique ticket IDs
    const ticketIds = [];
    for (let i = 0; i < requestedQuantity; i++) {
      ticketIds.push(generateUniqueTicketId());
    }

    // Generate unique Booking ID
    const bookingId = await generateUniqueBookingId();

    // ==================== HANDLE COUPON ====================
    let finalAmount = totalAmount;
    let discountAmount = 0;
    let couponData = null;

    if (coupon && coupon.couponId) {
      try {
        const couponRecord = await Coupon.findById(coupon.couponId);
        
        if (couponRecord && couponRecord.canBeUsed()) {
          // Check if coupon applies to this event
          if (
            couponRecord.applicableEventIds &&
            couponRecord.applicableEventIds.length > 0 &&
            !couponRecord.applicableEventIds.includes(eventId)
          ) {
            console.warn(`[COUPON] Coupon ${coupon.code} not applicable to event ${eventId}`);
          } else {
            // Calculate discount
            discountAmount = couponRecord.calculateDiscount(totalAmount);
            finalAmount = Math.max(0, totalAmount - discountAmount);

            // Increment coupon usage
            couponRecord.usageCount = (couponRecord.usageCount || 0) + 1;
            await couponRecord.save();

            // Track coupon in booking
            couponData = {
              couponId: couponRecord._id,
              code: couponRecord.code,
              discountType: couponRecord.discountType,
              discountValue: couponRecord.discountValue,
              discountAmount: discountAmount,
              appliedAt: new Date()
            };

            console.log(`[COUPON] Applied ${couponRecord.code} - Discount: ₹${discountAmount}, Final Amount: ₹${finalAmount}`);
          }
        }
      } catch (couponError) {
        console.error('[COUPON ERROR]', couponError.message);
        // Don't fail booking if coupon application fails
      }
    }

    const bookingData = {
      bookingId,
      user: req.user._id,
      userEmail: req.user.email,
      userName: req.user.name,
      userPhone: req.body.phone || '',
      event: eventId,
      quantity: requestedQuantity,
      totalAmount: finalAmount, // Use final amount after discount
      originalAmount: totalAmount, // Keep original amount for reference
      discountAmount: discountAmount,
      finalAmount: finalAmount,
      ...(couponData && { coupon: couponData }),
      ticketIds,
      paymentStatus: "completed",
      ...(ticketTypeData && { ticketType: ticketTypeData })
    };

    // Add seats if provided
    if (seats && Array.isArray(seats) && seats.length > 0) {
      bookingData.seats = seats.map(s => Number(s));
    }

    const booking = await Booking.create(bookingData);

    // Reduce tickets and keep aggregate fields in sync
    if (hasTicketTypes) {
      const aggregatedAvailable = event.ticketTypes.reduce((sum, t) => sum + (t?.available ?? 0), 0);
      const aggregatedTotal = event.ticketTypes.reduce((sum, t) => sum + (t?.quantity ?? 0), 0);
      event.availableTickets = Math.max(0, aggregatedAvailable);
      event.totalTickets = Math.max(0, aggregatedTotal);
    } else {
      event.availableTickets = Math.max(0, event.availableTickets - requestedQuantity);
    }
    await event.save();

    // Check system config for QR code generation
    let qrEnabled = true; // default: enabled
    try {
      // First check event-specific feature toggle
      const featureToggle = await FeatureToggle.findOne({ eventId: eventId });
      if (featureToggle && featureToggle.features?.qrCheckIn?.enabled === false) {
        qrEnabled = false;
        console.log(`[QR BOOKING] QR Code generation DISABLED for event ${eventId} via feature toggle`);
      } else {
        // Fall back to system config if feature toggle doesn't disable it
        const systemConfig = await SystemConfig.findById("system_config");
        
        if (systemConfig) {
          // Explicitly check the boolean value
          const isQrEnabled = systemConfig.qrCodeRules?.enabled;
          if (isQrEnabled === false) {
            qrEnabled = false;
            console.log(`[QR BOOKING] QR Code generation DISABLED via system config`);
          } else if (isQrEnabled === true) {
            qrEnabled = true;
            console.log(`[QR BOOKING] QR Code generation ENABLED`);
          } else {
            console.log(`[QR BOOKING] qrCodeRules.enabled not explicitly set, defaulting to: true`);
          }
        } else {
          console.log(`[QR BOOKING] No SystemConfig found, defaulting to: true`);
        }
      }
    } catch (configError) {
      console.error('[QR BOOKING ERROR]', configError.message);
      // Continue with default (enabled) if config fetch fails
    }

    // Generate unique QR codes only if enabled (one per ticket with ticket ID + Booking ID)
    const qrCodes = [];
    if (qrEnabled) {
      // Generate main QR code with Booking ID
      const bookingQRCode = await generateBookingQRCode(booking.bookingId, eventId.toString());
      
      for (let i = 0; i < quantity; i++) {
        const ticketId = ticketIds[i];
        const qrData = JSON.stringify({
          bookingId: booking.bookingId,
          ticketId: ticketId,
          bid: booking._id.toString(),
          idx: i + 1,
          evt: eventId.toString(),
          seat: seats && seats[i] ? seats[i] : null,
      });
        const image = await generateQR(qrData);
        qrCodes.push({ id: ticketId, image });
      }
    }

    booking.qrCodes = qrCodes;
    booking.qrCode = qrCodes.length > 0 ? qrCodes[0].image : undefined; // legacy: first QR as string
    await booking.save();

    console.log(`[BOOKING] QR Code generation: ${qrEnabled ? 'ENABLED' : 'DISABLED'} - Generated ${qrCodes.length} QR codes for Booking ID: ${booking.bookingId}`);

    // ==================== CREATE COMMISSION ====================
    // Fetch organizer's subscription and create commission
    try {
      const organizerSubscription = await OrganizerSubscription.findOne({ organizer: event.organizer });
      const defaultCommissionPercentage = 30;
      const commissionPercentage = organizerSubscription?.currentCommissionPercentage ?? defaultCommissionPercentage;
      
      // Use final amount (after any coupon discount) for commission calculation
      const subtotal = finalAmount;
      const commissionAmount = (subtotal * commissionPercentage) / 100;
      const organizerAmount = subtotal - commissionAmount;

      // Create commission record
      const commission = new Commission({
        booking: booking._id,
        event: eventId,
        organizer: event.organizer,
        ticketPrice: price,
        quantity: quantity,
        subtotal: subtotal,
        commissionPercentage: commissionPercentage,
        commissionAmount: commissionAmount,
        organizerAmount: organizerAmount,
        platformAmount: commissionAmount,
        status: "pending"
      });

      await commission.save();

      // Update booking with commission info
      booking.commission = {
        commissionPercentage: commissionPercentage,
        commissionAmount: commissionAmount,
        organizerAmount: organizerAmount,
        platformAmount: commissionAmount
      };
      booking.commissionId = commission._id;
      await booking.save();

      // ==================== UPDATE SUBSCRIPTION STATISTICS ====================
      if (organizerSubscription) {
        organizerSubscription.totalTicketsSold = (organizerSubscription.totalTicketsSold || 0) + quantity;
        organizerSubscription.totalRevenue = (organizerSubscription.totalRevenue || 0) + subtotal;
        organizerSubscription.totalCommissionDeducted = (organizerSubscription.totalCommissionDeducted || 0) + commissionAmount;
        organizerSubscription.totalNetPayout = (organizerSubscription.totalNetPayout || 0) + organizerAmount;
        organizerSubscription.pendingPayout = (organizerSubscription.pendingPayout || 0) + organizerAmount;
        await organizerSubscription.save();

        console.log(`[SUBSCRIPTION] Updated statistics for organizer ${event.organizer} - Revenue: ₹${organizerSubscription.totalRevenue}, Commission: ₹${organizerSubscription.totalCommissionDeducted}, Net: ₹${organizerSubscription.totalNetPayout}`);
      } else {
        console.log(`[COMMISSION] No subscription found for organizer ${event.organizer}; using default ${defaultCommissionPercentage}% rate`);
      }

      console.log(`[COMMISSION] Created for booking ${booking._id} - ${commissionPercentage}% rate - Amount: ₹${commissionAmount}`);
    } catch (commissionError) {
      console.error('[COMMISSION ERROR]', commissionError.message);
      // Don't block booking creation if commission fails
    }

    // ==================== POPULATE BOOKING DATA ====================
    const populatedBooking = await Booking.findById(booking._id)
      .populate('event', 'title location date image')
      .populate('user', 'name email whatsappNumber');

    // Check if email/SMS feature is enabled for this event
    let emailEnabled = true;
    try {
      const featureToggle = await FeatureToggle.findOne({ eventId: eventId });
      console.log(`[BOOKING] Checking email feature for event ${eventId}`);
      console.log(`[BOOKING] Feature toggle found:`, featureToggle ? 'Yes' : 'No');
      if (featureToggle) {
        console.log(`[BOOKING] emailSms feature:`, JSON.stringify(featureToggle.features?.emailSms));
      }
      
      if (featureToggle && featureToggle.features?.emailSms?.enabled === false) {
        emailEnabled = false;
        console.log(`[BOOKING] Email/SMS DISABLED for event ${eventId}`);
      } else {
        console.log(`[BOOKING] Email/SMS ENABLED for event ${eventId}`);
      }
    } catch (featureError) {
      console.error('[BOOKING] Error checking feature toggle:', featureError.message);
      // Continue with default (enabled) if feature check fails
    }

    console.log(`[BOOKING] Final emailEnabled value: ${emailEnabled}`);

    const ticketLinks = populatedBooking.ticketIds.map((_, idx) =>
      buildSignedTicketPdfUrl({
        bookingId: populatedBooking._id.toString(),
        ticketIndex: idx,
        expiryHours: 72,
      })
    );

    // Send booking confirmation email only if feature is enabled
    if (emailEnabled) {
      const eventDateObj = new Date(populatedBooking.event.date);
      const eventTime = eventDateObj.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });

      sendBookingConfirmationEmail({
        recipientEmail: populatedBooking.user.email,
        recipientName: populatedBooking.user.name || "Guest",
        eventName: populatedBooking.event.title,
        eventDate: populatedBooking.event.date,
        eventTime: eventTime,
        venue: populatedBooking.event.location,
        ticketIds: populatedBooking.ticketIds,
        ticketType: populatedBooking.ticketType?.name || 'Standard',
        seats: populatedBooking.seats,
        quantity: populatedBooking.quantity,
        totalAmount: populatedBooking.totalAmount,
        bookingDate: populatedBooking.createdAt,
        bookingId: populatedBooking._id.toString(),
        qrCodes: populatedBooking.qrCodes
      }).then((emailSent) => {
        if (emailSent) {
          console.log('[BOOKING] Confirmation email sent successfully');
          return;
        }

        console.error('[BOOKING] Confirmation email was not sent');
      }).catch(emailError => {
        console.error('[BOOKING] Failed to send email:', emailError.message);
      });
    } else {
      console.log('[BOOKING] Skipping email - Email/SMS feature disabled for this event');
    }

    // Prefer profile WhatsApp number, fallback to number entered on booking form.
    const whatsappNumber = populatedBooking.user?.whatsappNumber || populatedBooking.userPhone || req.body.phone || null;
    if (whatsappNumber) {
      if (!populatedBooking.user?.whatsappNumber) {
        // Best-effort sync so future bookings automatically use the same number.
        User.findByIdAndUpdate(req.user._id, { whatsappNumber }).catch(() => {});
      }

      const whatsappSent = await sendBookingConfirmationWhatsApp({
        whatsappNumber,
        recipientName: populatedBooking.user?.name || "Guest",
        eventName: populatedBooking.event?.title,
        eventDate: populatedBooking.event?.date,
        venue: populatedBooking.event?.location,
        bookingId: populatedBooking.bookingId || populatedBooking._id.toString(),
        ticketIds: populatedBooking.ticketIds,
        ticketLinks,
      });
      
      if (whatsappSent) {
        console.log('[BOOKING] WhatsApp confirmation sent successfully');
      } else {
        console.log('[BOOKING] WhatsApp confirmation failed (check logs above for details)');
      }
    } else {
      console.log('[BOOKING] Skipping WhatsApp confirmation - no valid WhatsApp/contact number found');
    }

    // Return booking with qrCheckIn status for frontend
    const bookingResponse = booking.toObject();
    bookingResponse.qrCheckInEnabled = qrEnabled;
    res.status(201).json(bookingResponse);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("event", "title location date image category price totalTickets availableTickets ticketTypes");

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const cancelMyBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    const booking = await Booking.findOne({
      _id: bookingId,
      user: req.user._id,
    }).populate("event", "_id title date");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (CANCELLATION_STATUSES.has(booking.status)) {
      return res.status(400).json({ message: "Booking is already cancelled/refunded" });
    }

    if ((booking.scans || []).length > 0) {
      return res.status(400).json({ message: "Cannot cancel booking after ticket usage" });
    }

    const eventDate = booking.event?.date ? new Date(booking.event.date) : null;
    if (eventDate && Number.isFinite(eventDate.getTime()) && eventDate <= new Date()) {
      return res.status(400).json({ message: "Cannot cancel booking after event start time" });
    }

    const previousStatus = booking.status;

    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    booking.cancelledBy = req.user._id;
    booking.cancelReason = typeof reason === "string" ? reason.trim() : "Cancelled by user";
    await booking.save();

    await restoreTicketsAndNotifyWaitlist(booking);
    await updateCommissionForStatusTransition({
      booking,
      previousStatus,
      status: booking.status,
    });

    const updatedBooking = await Booking.findById(booking._id)
      .populate("event", "title location date image category price totalTickets availableTickets ticketTypes");

    return res.json({
      message: "Booking cancelled successfully",
      booking: updatedBooking,
      ticketsRestored: true,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const eventAdminUpdateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({ message: "Invalid booking ID" });
    }

    if (!["pending", "confirmed", "cancelled", "refunded"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const eventScopeFilter = await getEventScopeFilterForUser(req.user);
    const booking = await Booking.findOne({
      _id: bookingId,
      ...eventScopeFilter,
    }).populate("event");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found or does not belong to your events" });
    }

    const previousStatus = booking.status;
    const wasActive = !CANCELLATION_STATUSES.has(previousStatus);
    const isNowActive = !CANCELLATION_STATUSES.has(status);

    if (previousStatus !== status) {
      if (wasActive && !isNowActive) {
        await restoreTicketsAndNotifyWaitlist(booking);
      } else if (!wasActive && isNowActive) {
        const reductionResult = await reduceTicketsForReactivation(booking);
        if (!reductionResult.ok) {
          return res.status(400).json({ message: reductionResult.message });
        }
      }

      await updateCommissionForStatusTransition({ booking, previousStatus, status });
    }

    const updatePayload = {
      status,
      updatedAt: new Date(),
    };

    if (status === "cancelled") {
      updatePayload.cancelledAt = new Date();
      updatePayload.cancelledBy = req.user._id;
      updatePayload.cancelReason = "Cancelled by organizer/event admin";
    } else if (status === "confirmed" || status === "pending") {
      updatePayload.cancelledAt = null;
      updatePayload.cancelledBy = null;
      updatePayload.cancelReason = "";
    }

    const updatedBooking = await Booking.findByIdAndUpdate(
      bookingId,
      updatePayload,
      { new: true }
    ).populate("event");

    return res.json({
      message: "Booking status updated successfully",
      booking: updatedBooking,
      ticketsAdjusted: previousStatus !== status && wasActive !== isNowActive,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const getEventBookingsForOrganizer = async (req, res) => {
  try {
    const { eventId } = req.params;

    const bookings = await Booking.find({ event: eventId })
      .populate("user", "name email")
      .populate("event", "title");

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    if (!req.user || !ADMIN_ROLE_SET.has(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' })
    }

    const role = req.user.role;

    // Super admin sees all
    if (role === 'super_admin') {
      const bookings = await Booking.find()
        .populate('user', 'name email role')
        .populate('event', 'title location date price organizer');
      return res.json(bookings);
    }

    // Event admin: only bookings for their assigned events
    if (role === 'event_admin') {
      if (!req.user.assignedEvents || req.user.assignedEvents.length === 0) {
        return res.json([]);
      }
      const bookings = await Booking.find({ event: { $in: req.user.assignedEvents } })
        .populate('user', 'name email role')
        .populate('event', 'title location date price organizer');
      return res.json(bookings);
    }

    // Staff admin: only bookings for their assigned events
    if (role === 'staff_admin') {
      if (!req.user.assignedEvents || req.user.assignedEvents.length === 0) {
        return res.json([]);
      }
      const bookings = await Booking.find({ event: { $in: req.user.assignedEvents } })
        .populate('user', 'name email role')
        .populate('event', 'title location date price organizer');
      return res.json(bookings);
    }

    // Legacy admin: see all events they own
    const ownedEvents = await Event.find({ organizer: req.user._id }).select('_id');
    const ownedIds = ownedEvents.map(e => e._id);
    if (ownedIds.length === 0) return res.json([]);

    const bookings = await Booking.find({ event: { $in: ownedIds } })
      .populate('user', 'name email role')
      .populate('event', 'title location date price organizer');
    return res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

export const deleteBooking = async (req, res) => {
  try {
    if (!req.user || !ADMIN_ROLE_SET.has(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' })
    }
    const { id } = req.params
    const booking = await Booking.findById(id)
    if (!booking) return res.status(404).json({ message: 'Booking not found' })

    // Restore tickets to the event if it still exists
    if (booking.event) {
      const event = await Event.findById(booking.event)
      if (event && typeof event.availableTickets === 'number') {
        event.availableTickets = Math.max(0, event.availableTickets + (Number(booking.quantity) || 0))
        
        // If booking had a ticket type, restore to that specific type
        if (booking.ticketType && Array.isArray(event.ticketTypes)) {
          const ticketType = event.ticketTypes.find(t => t.name === booking.ticketType.name);
          if (ticketType) {
            ticketType.available += booking.quantity;
          }
        }
        
        await event.save()

        // Notify waitlist - tickets are now available
        try {
          const ticketTypeName = booking.ticketType?.name || 'General';
          await notifyNextInLine(event._id, ticketTypeName, booking.quantity);
        } catch (waitlistError) {
          console.error('Error notifying waitlist:', waitlistError);
          // Don't fail the deletion if waitlist notification fails
        }
      }
    }

    await Booking.deleteOne({ _id: id })
    res.json({ message: 'Booking deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

// Get booked seats for a specific event
export const getBookedSeats = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    // Find all bookings for this event that have seats
    const bookings = await Booking.find({ 
      event: eventId,
      seats: { $exists: true, $ne: [] },
      status: { $nin: ["cancelled", "refunded"] }
    }).select('seats');

    // Collect all booked seat numbers
    const bookedSeats = [];
    bookings.forEach(booking => {
      if (Array.isArray(booking.seats)) {
        bookedSeats.push(...booking.seats);
      }
    });

    res.json({ 
      eventId, 
      bookedSeats,
      totalBooked: bookedSeats.length 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Download ticket PDF
export const downloadTicketPDF = async (req, res) => {
  try {
    const { bookingId, ticketIndex } = req.params;

    const booking = await Booking.findById(bookingId)
      .populate('event', 'title location date')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Verify ownership
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const index = parseInt(ticketIndex);
    if (index < 0 || index >= booking.quantity) {
      return res.status(400).json({ message: "Invalid ticket index" });
    }

    const eventDateObj = new Date(booking.event.date);
    const eventTime = eventDateObj.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    const ticketData = {
      recipientName: booking.user.name,
      eventName: booking.event.title,
      eventDate: booking.event.date,
      eventTime: eventTime,
      venue: booking.event.location,
      ticketId: booking.ticketIds[index] || 'N/A',
      ticketType: booking.ticketType?.name || 'Standard',
      seat: booking.seats && booking.seats[index] ? booking.seats[index] : null,
      bookingId: booking._id.toString(),
      bookingDate: booking.createdAt,
      qrCode: booking.qrCodes && booking.qrCodes[index] ? booking.qrCodes[index].image : null
    };

    const pdfBuffer = await generateTicketPDF(ticketData);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Ticket_${ticketData.ticketId}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('[DOWNLOAD PDF ERROR]', error);
    res.status(500).json({ message: error.message });
  }
};

// Download ticket PDF via signed public link (for WhatsApp delivery)
export const downloadTicketPDFPublic = async (req, res) => {
  try {
    const { bookingId, ticketIndex } = req.params;
    const { exp, sig } = req.query;

    const index = parseInt(ticketIndex, 10);
    if (Number.isNaN(index) || index < 0) {
      return res.status(400).json({ message: "Invalid ticket index" });
    }

    const validSignature = verifySignedTicketLink({
      bookingId,
      ticketIndex: index,
      exp,
      sig,
    });

    if (!validSignature) {
      return res.status(403).json({ message: "Invalid or expired ticket link" });
    }

    const booking = await Booking.findById(bookingId)
      .populate('event', 'title location date')
      .populate('user', 'name email');

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (index >= booking.quantity) {
      return res.status(400).json({ message: "Invalid ticket index" });
    }

    const eventDateObj = new Date(booking.event.date);
    const eventTime = eventDateObj.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });

    const ticketData = {
      recipientName: booking.user.name,
      eventName: booking.event.title,
      eventDate: booking.event.date,
      eventTime,
      venue: booking.event.location,
      ticketId: booking.ticketIds[index] || 'N/A',
      ticketType: booking.ticketType?.name || 'Standard',
      seat: booking.seats && booking.seats[index] ? booking.seats[index] : null,
      bookingId: booking._id.toString(),
      bookingDate: booking.createdAt,
      qrCode: booking.qrCodes && booking.qrCodes[index] ? booking.qrCodes[index].image : null
    };

    const pdfBuffer = await generateTicketPDF(ticketData);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Ticket_${ticketData.ticketId}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    console.error('[DOWNLOAD PUBLIC PDF ERROR]', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Admin API: Get all bookings with pagination
 */
export const getAdminAllBookings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, eventId } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const filter = {};
    if (status) filter.status = status;
    if (eventId) filter.event = eventId;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('user', 'name email')
        .populate('event', 'title date location')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Booking.countDocuments(filter),
    ]);

    const formattedBookings = bookings.map(booking => ({
      _id: booking._id,
      bookingId: booking.bookingId,
      userName: booking.userName || booking.user?.name || 'N/A',
      userEmail: booking.userEmail || booking.user?.email || 'N/A',
      userPhone: booking.userPhone || '-',
      eventTitle: booking.event?.title || 'N/A',
      ticketType: booking.ticketType,
      quantity: booking.quantity,
      totalAmount: booking.totalAmount,
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      date: booking.createdAt,
      ticketIds: booking.ticketIds || [],
    }));

    res.json({
      bookings: formattedBookings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Admin API: Search booking by Booking ID
 */
export const searchBookingByBookingId = async (req, res) => {
  try {
    const { bookingId } = req.query;

    if (!bookingId || bookingId.trim() === '') {
      return res.status(400).json({ message: 'Booking ID is required' });
    }

    const booking = await Booking.findOne({ bookingId })
      .populate('user', 'name email phone')
      .populate('event', 'title date location')
      .lean();

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const formattedBooking = {
      _id: booking._id,
      bookingId: booking.bookingId,
      userName: booking.userName || booking.user?.name || 'N/A',
      userEmail: booking.userEmail || booking.user?.email || 'N/A',
      userPhone: booking.userPhone || '-',
      eventTitle: booking.event?.title || 'N/A',
      event: {
        _id: booking.event?._id,
        title: booking.event?.title || 'N/A',
        date: booking.event?.date,
        location: booking.event?.location,
      },
      ticketType: booking.ticketType,
      quantity: booking.quantity,
      seats: booking.seats || [],
      ticketIds: booking.ticketIds || [],
      totalAmount: booking.totalAmount,
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      date: booking.createdAt,
      createdAt: booking.createdAt,
      qrCode: booking.qrCode,
      qrCodes: booking.qrCodes || [],
    };

    res.json({
      booking: formattedBooking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Admin API: Search bookings by email or name
 */
export const searchBookingsByUser = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    if (!search || search.trim() === '') {
      return res.status(400).json({ message: 'Search term is required' });
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const filter = {
      $or: [
        { userEmail: { $regex: search, $options: 'i' } },
        { userName: { $regex: search, $options: 'i' } },
      ],
    };

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('event', 'title date location')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Booking.countDocuments(filter),
    ]);

    const formattedBookings = bookings.map(booking => ({
      _id: booking._id,
      bookingId: booking.bookingId,
      userName: booking.userName,
      userEmail: booking.userEmail,
      userPhone: booking.userPhone || '-',
      eventTitle: booking.event?.title || 'N/A',
      ticketType: booking.ticketType,
      quantity: booking.quantity,
      totalAmount: booking.totalAmount,
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      date: booking.createdAt,
      ticketIds: booking.ticketIds || [],
    }));

    res.json({
      bookings: formattedBookings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Admin API: Search booking by Ticket ID
 */
export const searchBookingByTicketId = async (req, res) => {
  try {
    const { ticketId } = req.query;

    if (!ticketId || ticketId.trim() === '') {
      return res.status(400).json({ message: 'Ticket ID is required' });
    }

    const normalizedTicketId = ticketId.trim().toUpperCase();
    const ticketIdPattern = new RegExp(`^${escapeRegex(normalizedTicketId)}$`, 'i');

    const booking = await Booking.findOne({ ticketIds: { $regex: ticketIdPattern } })
      .populate('user', 'name email phone')
      .populate('event', 'title date location')
      .lean();

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found for this ticket ID' });
    }

    const formattedBooking = {
      _id: booking._id,
      bookingId: booking.bookingId,
      userName: booking.userName || booking.user?.name || 'N/A',
      userEmail: booking.userEmail || booking.user?.email || 'N/A',
      userPhone: booking.userPhone || '-',
      eventTitle: booking.event?.title || 'N/A',
      event: {
        _id: booking.event?._id,
        title: booking.event?.title || 'N/A',
        date: booking.event?.date,
        location: booking.event?.location,
      },
      ticketType: booking.ticketType,
      quantity: booking.quantity,
      seats: booking.seats || [],
      ticketIds: booking.ticketIds || [],
      totalAmount: booking.totalAmount,
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      date: booking.createdAt,
      createdAt: booking.createdAt,
      qrCode: booking.qrCode,
      qrCodes: booking.qrCodes || [],
      foundTicketId: normalizedTicketId,
    };

    res.json({
      booking: formattedBooking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Event Admin API: Search booking by Booking ID (only from their events)
 */
export const eventAdminSearchBookingByBookingId = async (req, res) => {
  try {
    const { bookingId } = req.query;

    if (!bookingId || bookingId.trim() === '') {
      return res.status(400).json({ message: 'Booking ID is required' });
    }

    const eventScopeFilter = await getEventScopeFilterForUser(req.user);
    const normalizedBookingId = bookingId.trim().toUpperCase();
    const bookingIdPattern = new RegExp(`^${escapeRegex(normalizedBookingId)}$`, 'i');

    // Find booking that belongs to one of the event admin's accessible events.
    const booking = await Booking.findOne({
      ...eventScopeFilter,
      bookingId: { $regex: bookingIdPattern },
    })
      .populate('user', 'name email phone')
      .populate('event', 'title date location')
      .lean();

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found or does not belong to your events' });
    }

    const formattedBooking = {
      _id: booking._id,
      bookingId: booking.bookingId,
      userName: booking.userName || booking.user?.name || 'N/A',
      userEmail: booking.userEmail || booking.user?.email || 'N/A',
      userPhone: booking.userPhone || '-',
      eventTitle: booking.event?.title || 'N/A',
      event: {
        _id: booking.event?._id,
        title: booking.event?.title || 'N/A',
        date: booking.event?.date,
        location: booking.event?.location,
      },
      ticketType: booking.ticketType,
      quantity: booking.quantity,
      seats: booking.seats || [],
      ticketIds: booking.ticketIds || [],
      totalAmount: booking.totalAmount,
      originalAmount: booking.originalAmount || booking.totalAmount,
      discountAmount: booking.discountAmount || 0,
      finalAmount: booking.finalAmount || booking.totalAmount,
      coupon: booking.coupon || null,
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      date: booking.createdAt,
      createdAt: booking.createdAt,
      qrCode: booking.qrCode,
      qrCodes: booking.qrCodes || [],
    };

    res.json({
      booking: formattedBooking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Event Admin API: Search bookings by email or name (only from their events)
 */
export const eventAdminSearchBookingsByUser = async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;

    if (!search || search.trim() === '') {
      return res.status(400).json({ message: 'Search term is required' });
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const eventScopeFilter = await getEventScopeFilterForUser(req.user);
    const normalizedSearch = search.trim();
    const escapedSearch = escapeRegex(normalizedSearch);
    const searchRegex = new RegExp(escapedSearch, 'i');
    const matchingUserIds = await User.find({
      $or: [
        { email: { $regex: searchRegex } },
        { name: { $regex: searchRegex } },
      ],
    }).distinct('_id');

    const filter = {
      ...eventScopeFilter,
      $or: [
        { userEmail: { $regex: searchRegex } },
        { userName: { $regex: searchRegex } },
        ...(matchingUserIds.length > 0 ? [{ user: { $in: matchingUserIds } }] : []),
      ],
    };

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate('event', 'title date location')
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(limitNum)
        .skip(skip)
        .lean(),
      Booking.countDocuments(filter),
    ]);

    const formattedBookings = bookings.map((booking) => ({
      _id: booking._id,
      bookingId: booking.bookingId,
      userName: booking.userName,
      userEmail: booking.userEmail,
      userPhone: booking.userPhone || '-',
      eventTitle: booking.event?.title || 'N/A',
      ticketType: booking.ticketType,
      quantity: booking.quantity,
      totalAmount: booking.totalAmount,
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      date: booking.createdAt,
      ticketIds: booking.ticketIds || [],
    }));

    res.json({
      bookings: formattedBookings,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Event Admin API: Search booking by Ticket ID (only from their events)
 */
export const eventAdminSearchBookingByTicketId = async (req, res) => {
  try {
    const { ticketId } = req.query;

    if (!ticketId || ticketId.trim() === '') {
      return res.status(400).json({ message: 'Ticket ID is required' });
    }

    const eventScopeFilter = await getEventScopeFilterForUser(req.user);
    const normalizedTicketId = ticketId.trim().toUpperCase();
    const ticketIdPattern = new RegExp(`^${escapeRegex(normalizedTicketId)}$`, 'i');

    // Find booking that belongs to one of the event admin's accessible events.
    const booking = await Booking.findOne({
      ...eventScopeFilter,
      ticketIds: { $regex: ticketIdPattern },
    })
      .populate('user', 'name email phone')
      .populate('event', 'title date location')
      .lean();

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found for this ticket ID or does not belong to your events' });
    }

    const formattedBooking = {
      _id: booking._id,
      bookingId: booking.bookingId,
      userName: booking.userName || booking.user?.name || 'N/A',
      userEmail: booking.userEmail || booking.user?.email || 'N/A',
      userPhone: booking.userPhone || '-',
      eventTitle: booking.event?.title || 'N/A',
      event: {
        _id: booking.event?._id,
        title: booking.event?.title || 'N/A',
        date: booking.event?.date,
        location: booking.event?.location,
      },
      ticketType: booking.ticketType,
      quantity: booking.quantity,
      seats: booking.seats || [],
      ticketIds: booking.ticketIds || [],
      totalAmount: booking.totalAmount,
      originalAmount: booking.originalAmount || booking.totalAmount,
      discountAmount: booking.discountAmount || 0,
      finalAmount: booking.finalAmount || booking.totalAmount,
      coupon: booking.coupon || null,
      paymentStatus: booking.paymentStatus,
      status: booking.status,
      date: booking.createdAt,
      createdAt: booking.createdAt,
      qrCode: booking.qrCode,
      qrCodes: booking.qrCodes || [],
      foundTicketId: normalizedTicketId,
    };

    res.json({
      booking: formattedBooking,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

