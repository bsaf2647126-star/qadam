// Server-side Netlify Function for wholesale & distributor quote inquiries.

interface InquiryPayload {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  city: string;
  buyerType: 'retailer' | 'reseller' | 'distributor';
  estimatedPairs: number;
  notes?: string;
}

export const handler = async (event: { httpMethod: string; body: string | null }) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const payload = JSON.parse(event.body || '{}') as InquiryPayload;

    if (!payload.companyName || !payload.email || !payload.phone || !payload.city) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Company, email, phone, and city are required.' }),
      };
    }

    const pairs = Math.max(12, Number(payload.estimatedPairs) || 12);

    return {
      statusCode: 201,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: `INQ-${Date.now()}`,
        status: 'received',
        estimatedPairs: pairs,
        createdAt: new Date().toISOString(),
      }),
    };
  } catch {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Unable to record wholesale inquiry.' }),
    };
  }
};
