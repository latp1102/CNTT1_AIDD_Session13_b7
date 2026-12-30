import {describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {filterBookingsByStatus, markBookingsCancelled} from '../src/bookings.js';

describe('booking status filter helpers', () => {
  const sampleBookings = [
    {id: 1, title: 'Họp nhóm tuần', status: 'booked'},
    {id: 2, title: 'Demo cho khách', status: 'booked'},
    {id: 3, title: 'Review cũ', status: 'cancelled'},
  ];

  it('filters bookings by all, booked, and cancelled', () => {
    assert.deepEqual(
      filterBookingsByStatus(sampleBookings, 'all').map((b) => b.id),
      [1, 2, 3],
    );
    assert.deepEqual(
      filterBookingsByStatus(sampleBookings, 'booked').map((b) => b.id),
      [1, 2],
    );
    assert.deepEqual(
      filterBookingsByStatus(sampleBookings, 'cancelled').map((b) => b.id),
      [3],
    );
  });

  it('updates filtered results immediately after cancelling a booking', () => {
    const updated = markBookingsCancelled(sampleBookings, [1]);
    assert.deepEqual(
      filterBookingsByStatus(updated, 'booked').map((b) => b.id),
      [2],
    );
    assert.deepEqual(
      filterBookingsByStatus(updated, 'cancelled').map((b) => b.id),
      [1, 3],
    );
  });

  it('handles empty or unknown filter inputs safely', () => {
    assert.deepEqual(filterBookingsByStatus([], 'booked'), []);
    assert.deepEqual(filterBookingsByStatus(null, 'all'), []);
    assert.deepEqual(
      filterBookingsByStatus(sampleBookings, 'unknown').map((b) => b.id),
      [1, 2, 3],
    );
  });
});
