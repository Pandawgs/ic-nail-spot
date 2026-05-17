import { serve } from "std/server"

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')

serve(async (req) => {
  // 1. Handle CORS and OPTIONS requests (Prevents errors from browser/monitoring pings)
  if (req.method === 'OPTIONS') {
    return new Response('ok', { 
      headers: { 
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      } 
    })
  }

  try {
    // 2. Parse the request body sent by the Supabase Webhook
    const { record } = await req.json()

    if (!record) {
      return new Response(JSON.stringify({ error: "No record found" }), { status: 400 })
    }

    // 3. Format the date to look professional (e.g., "Thursday, May 14 at 09:30 AM")
    const formattedDate = new Date(record.appointment_date).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

    // 4. Send the request to Resend API
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'IC Nail Spot <onboarding@resend.dev>',
        // to: 'Lcscstd22@gmail.com',
        to: 'frnndjsprng@gmail.com', 
        subject: `✨ New Booking: ${record.customer_name}`,
        html: `
          <div style="background-color: #f4f4f7; padding: 50px 20px; font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
            <div style="max-width: 500px; margin: 0 auto; background-color: #ffffff; border-radius: 24px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.08);">
              
              <!-- Poster Header -->
              <div style="background: linear-gradient(135deg, #2c3e50 0%, #000000 100%); padding: 40px 30px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 300; letter-spacing: 4px; text-transform: uppercase;">IC Nail Spot</h1>
                <div style="height: 2px; width: 40px; background-color: #ff758c; margin: 20px auto;"></div>
                <p style="color: #ff758c; margin: 0; font-size: 14px; font-weight: 600; letter-spacing: 1px;">APPOINTMENT CONFIRMED</p>
              </div>

              <!-- Content Area -->
              <div style="padding: 40px 35px;">
                <div style="margin-bottom: 30px;">
                  <p style="font-size: 11px; color: #999; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 10px;">Customer Profile</p>
                  <h2 style="margin: 0; font-size: 22px; color: #111; font-weight: 600;">${record.customer_name}</h2>
                  <p style="margin: 5px 0 0 0; color: #555; font-size: 15px;">Instagram: <span style="color: #ff758c;">@${record.instagram_handle}</span></p>
                </div>

                <div style="background-color: #fafafa; border-radius: 16px; padding: 25px; border: 1px solid #f0f0f0;">
                  <div style="margin-bottom: 20px;">
                    <p style="font-size: 10px; color: #bbb; text-transform: uppercase; margin-bottom: 5px;">Selected Service</p>
                    <p style="margin: 0; font-size: 16px; font-weight: 500; color: #333;">💅 ${record.service_name}</p>
                  </div>
                  <div>
                    <p style="font-size: 10px; color: #bbb; text-transform: uppercase; margin-bottom: 5px;">Scheduled Time</p>
                    <p style="margin: 0; font-size: 16px; font-weight: 500; color: #333;">📅 ${formattedDate}</p>
                  </div>
                </div>

                <div style="margin-top: 40px; text-align: center;">
                  <a href="http://localhost:3000/admin" 
                    style="background-color: #000; color: #fff; padding: 18px 35px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 13px; display: inline-block; letter-spacing: 1px;">
                    MANAGE APPOINTMENT
                  </a>
                </div>
              </div>

              <!-- Footer Area -->
              <div style="background-color: #fafafa; padding: 20px; text-align: center; border-top: 1px solid #f0f0f0;">
                <p style="font-size: 10px; color: #ccc; margin: 0; letter-spacing: 1px;">DESIGNED BY FERNANDO PARUNGAO</p>
              </div>
            </div>
          </div>
        `,
      }),
    })

    const resendData = await res.json()
    console.log("Resend Success:", resendData)

    return new Response(JSON.stringify(resendData), { 
      status: 200, 
      headers: { 'Content-Type': 'application/json' } 
    })

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error"
    console.error("Function Error:", errorMessage)
    
    return new Response(JSON.stringify({ error: errorMessage }), { 
      status: 500, 
      headers: { 'Content-Type': 'application/json' } 
    })
  }
})