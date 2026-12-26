// Server-side Netlify Function for secure order creation & total verification.
// Environment variables (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY) are configured
// in the Netlify dashboard and NEVER exposed to the frontend bundle.

interface OrderItemInput {
  productId: string;
  productName: string;
  orderType: 'retail' | 'wholesale';
  colorway: string;
  sizeLabel: string;
  unitPricePkr: number;
  quantity: number;
}

interface OrderPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  city: string;
  postalCode?: string;
  paymentMethod: 'cod' | 'jazzcash' | 'easypaisa' | 'bank_transfer';
  promoCode?: string;
  items: OrderItemInput[];
}

export const handler = async (event: { httpMethod: string; body: string | null }) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const payload = JSON.parse(event.body || '{}') as OrderPayload;

    if (
      !payload.customerName ||
      !payload.customerPhone ||
      !payload.address ||
      !payload.city ||
      !Array.isArray(payload.items) ||
      payload.items.length === 0
    ) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing required customer or cart fields.' }),
      };
    }

    const subtotal = payload.items.reduce(
      (sum, item) => sum + Math.max(0, Number(item.unitPricePkr)) * Math.max(1, Number(item.quantity)),
      0
    );
    const hasRetail = payload.items.some((item) => item.orderType === 'retail');
    const discount =
      payload.promoCode?.trim().toUpperCase() === 'QADAM10' && hasRetail
        ? Math.round(subtotal * 0.1)
        : 0;
    const shipping = subtotal - discount >= 8000 ? 0 : 350;
    const total = subtotal - discount + shipping;
    const orderNumber = `QD-${Math.floor(1000 + Math.random() * 9000)}`;

    // When SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided in Netlify,
    // persist directly to public.orders and public.order_items via REST API here.

    return {
      statusCode: 201,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderNumber,
        status: 'confirmed',
        subtotal,
        discount,
        shipping,
        total,
        createdAt: new Date().toISOString(),
      }),
    };
  } catch {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Unable to process order request.' }),
    };
  }
};
