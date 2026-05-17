'use server';
export async function getQrPhImage() {
  const secretKey = process.env.PAYMONGO_SECRET_KEY;
  const qrId = "code_DD9cDTdbc3Nd6W2WWM1hccm1"; // Your ID

  const response = await fetch(`https://api.paymongo.com/v1/qr_codes/${qrId}`, {
    method: 'GET',
    headers: {
      'Authorization': `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`,
    },
  });

  const result = await response.json();
  // This returns the actual .png URL from PayMongo's servers
  return result.data.attributes.image_url;
}

export async function createCheckoutSession(bookingData: {
  price: number;
  serviceName: string;
  customerName: string;
  instagram: string;
  appointmentDate: string;
}) {
  const { price, serviceName, customerName, instagram, appointmentDate } = bookingData;
  const secretKey = process.env.PAYMONGO_SECRET_KEY;
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

  if (!secretKey) return { error: "Server Error: API Key missing." };

  // PayMongo requires amounts in centavos (e.g., ₱150.00 = 15000)
  // We use Math.round to ensure no floating point issues
  const amountInCentavos = Math.round(price * 100);

  const authHeader = `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`;

  try {
    const response = await fetch('https://api.paymongo.com/v1/checkout_sessions', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': authHeader,
      },
      body: JSON.stringify({
        data: {
          attributes: {
            show_description: true,
            show_line_items: true,
            payment_method_types: ['gcash'], 
            line_items: [
              {
                currency: 'PHP',
                amount: amountInCentavos,
                description: `IC Nail Spot: ${serviceName}`,
                name: serviceName,
                quantity: 1,
              },
            ],
            success_url: `${baseUrl}/success`,
            cancel_url: `${baseUrl}/booking`,
            description: `Booking for ${customerName}`,
            metadata: {
              customer_name: customerName,
              instagram_handle: instagram,
              appointment_date: appointmentDate,
            },
          },
        },
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      console.error('PayMongo API Error:', result.errors);
      return { error: result.errors?.[0]?.detail || "Payment failed to initialize." };
    }

    return { url: result.data.attributes.checkout_url };
  } catch (error) {
    console.error('Fetch error:', error);
    return { error: 'Connection to PayMongo failed.' };
  }
  
}