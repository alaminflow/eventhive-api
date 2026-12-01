export interface ICreateBookingPayload {
  event_id: number;
  tickets_booked: number;
}

export interface IInsertBookingPayload {
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
}
