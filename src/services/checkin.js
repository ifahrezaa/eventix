import { listAllOrders, saveOrder } from './orders';

const PREFIX = 'GTX1';

export function makeTicketCode(orderId, ticketNumber) {
  return `${PREFIX}|${orderId}|${ticketNumber}`;
}

export function parseTicketCode(value) {
  const match = /^GTX1\|(ORD-[A-Z0-9-]+)\|([1-9]\d*)$/.exec(String(value || '').trim());
  if (!match) return null;
  return { orderId: match[1], ticketNumber: Number(match[2]) };
}

export function validateTicket(order, ticketNumber, eventId) {
  if (!order) return { ok: false, message: 'Tiket tidak ditemukan di perangkat ini.' };
  if (order.status !== 'paid') return { ok: false, message: 'Pesanan belum dibayar atau pembayarannya gagal.' };
  if (String(order.eventId) !== String(eventId)) return { ok: false, message: 'Tiket ini untuk event yang berbeda.' };
  if (!Number.isSafeInteger(ticketNumber) || ticketNumber < 1 || ticketNumber > order.count) {
    return { ok: false, message: 'Nomor tiket tidak valid.' };
  }
  if (order.checkIns?.some((entry) => entry.ticketNumber === ticketNumber)) {
    return { ok: false, message: 'Tiket ini sudah digunakan untuk masuk.' };
  }
  return { ok: true };
}

let checkInQueue = Promise.resolve();

export function checkInTicket(rawCode, eventId, staffId) {
  const task = checkInQueue.then(async () => {
    const code = parseTicketCode(rawCode);
    if (!code) return { ok: false, message: 'QR bukan tiket GigTix yang valid.' };
    const order = (await listAllOrders()).find((item) => item.id === code.orderId);
    const validation = validateTicket(order, code.ticketNumber, eventId);
    if (!validation.ok) return validation;

    const entry = { ticketNumber: code.ticketNumber, checkedInAt: Date.now(), staffId };
    await saveOrder({ ...order, checkIns: [...(order.checkIns || []), entry] });
    return {
      ok: true,
      message: 'Check-in berhasil. Silakan masuk.',
      orderId: order.id,
      eventTitle: order.eventTitle,
      buyerName: order.buyer?.name || 'Pengunjung',
      ticketNumber: code.ticketNumber,
      ticketCount: order.count,
    };
  });
  checkInQueue = task.then(() => undefined, () => undefined);
  return task;
}
