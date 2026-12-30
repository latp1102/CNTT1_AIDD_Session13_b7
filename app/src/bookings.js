const VALID_STATUS_FILTERS = new Set(['all', 'booked', 'cancelled']);

/**
 * Filter bookings by status ('all', 'booked', or 'cancelled').
 */
export function filterBookingsByStatus(bookings, statusFilter = 'all') {
  if (!Array.isArray(bookings)) return [];
  const normalized = VALID_STATUS_FILTERS.has(statusFilter) ? statusFilter : 'all';
  if (normalized === 'all') return bookings;
  return bookings.filter((booking) => booking.status === normalized);
}

/**
 * Return a new bookings array with matching IDs marked as cancelled.
 */
export function markBookingsCancelled(bookings, cancelledIds) {
  if (!Array.isArray(bookings)) return [];
  const idSet = cancelledIds instanceof Set ? cancelledIds : new Set(cancelledIds);
  return bookings.map((item) => (idSet.has(item.id) ? {...item, status: 'cancelled'} : item));
}
