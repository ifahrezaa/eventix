import { getJSON, setJSON } from './storage';

const KEY = 'gigtix.orders';

const readAll = () => getJSON(KEY, []);

export async function listOrders(userId) {
  const all = await readAll();
  return all.filter((o) => o.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
}

export async function listAllOrders() {
  return (await readAll()).sort((a, b) => b.createdAt - a.createdAt);
}

export async function updateOrderStatus(id, status) {
  if (!['pending', 'paid', 'failed'].includes(status)) throw new Error('Status tidak valid');
  const all = await readAll();
  const index = all.findIndex((order) => order.id === id);
  if (index < 0) throw new Error('Order tidak ditemukan');
  all[index] = { ...all[index], status };
  await setJSON(KEY, all);
  return all[index];
}

export async function getOrder(id, userId) {
  return (await readAll()).find((o) => o.id === id && o.userId === userId) ?? null;
}

export async function saveOrder(order) {
  const all = await readAll();
  const i = all.findIndex((o) => o.id === order.id);
  if (i >= 0) all[i] = order;
  else all.push(order);
  await setJSON(KEY, all);
  return order;
}

export function buildOrder({ userId, event, items, buyer }) {
  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const count = items.reduce((sum, it) => sum + it.qty, 0);
  return {
    id: `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    userId,
    status: 'pending',
    createdAt: Date.now(),
    eventId: event.id,
    eventTitle: event.title,
    eventDate: event.date,
    eventIsoDate: event.isoDate,
    eventTime: event.time,
    eventLocation: event.location,
    eventImage: event.image,
    items,
    count,
    buyer,
    fee: count * 5000,
    total: subtotal + count * 5000,
  };
}
