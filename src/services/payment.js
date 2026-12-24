// Mock gateway. Production: your server calls Midtrans Snap API with the Server Key
// and returns redirect_url; the app opens it in a WebView. The Server Key never ships in the app.
export async function createPayment(order) {
  return { token: `mock-${order.id}`, amount: order.total };
}
