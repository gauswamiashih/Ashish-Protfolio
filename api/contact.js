import { Resend } from 'resend';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { name, email, message, botField } = req.body || {};

    // 1. Anti-Spam Honeypot validation
    if (botField) {
      return res.status(200).json({ success: true, message: 'Message received.' });
    }

    // 2. Input validation
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim();
    const cleanMessage = (message || '').trim();

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({ error: 'Name is required (at least 2 characters).' });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }

    if (!cleanMessage || cleanMessage.length < 10) {
      return res.status(400).json({ error: 'Message must be at least 10 characters long.' });
    }

    if (cleanMessage.length > 2000) {
      return res.status(400).json({ error: 'Message cannot exceed 2000 characters.' });
    }

    const now = new Date();
    const submissionDate = now.toLocaleString('en-US', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'full',
      timeStyle: 'medium',
    });

    let dbSaved = false;
    let emailSent = false;

    // 3. Save to Supabase (if Supabase env vars configured)
    const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseKey) {
      try {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const { error: dbError } = await supabase
          .from('contact_messages')
          .insert([
            {
              name: cleanName,
              email: cleanEmail,
              message: cleanMessage,
              status: 'new',
              created_at: now.toISOString(),
            },
          ]);

        if (dbError) {
          console.error('Supabase DB Insert Error:', dbError.message);
        } else {
          dbSaved = true;
        }
      } catch (dbErr) {
        console.error('Supabase execution error:', dbErr);
      }
    }

    // 4. Send Email Notification via Resend
    const resendApiKey = process.env.RESEND_API_KEY;
    const recipientEmail = process.env.CONTACT_EMAIL || process.env.VITE_CONTACT_EMAIL || 'gauswamiashish760@gmail.com';

    if (resendApiKey) {
      try {
        const resend = new Resend(resendApiKey);
        const fromEmail = process.env.FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';

        const { error: resendError } = await resend.emails.send({
          from: fromEmail,
          to: recipientEmail,
          reply_to: cleanEmail,
          subject: `New Portfolio Contact — ${cleanName}`,
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="utf-8">
              <title>New Portfolio Contact</title>
            </head>
            <body style="margin: 0; padding: 24px; background-color: #020408; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #f1f5f9;">
              <div style="max-width: 580px; margin: 0 auto; background: #0b1120; border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.5);">
                
                <div style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); padding: 24px 28px;">
                  <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff; letter-spacing: -0.02em;">New Contact Message</h1>
                  <p style="margin: 4px 0 0; color: rgba(255,255,255,0.85); font-size: 13px;">Received via Ashish Devpuri Portfolio</p>
                </div>

                <div style="padding: 28px;">
                  <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 18px; margin-bottom: 24px;">
                    <p style="margin: 0 0 10px; font-size: 14px;"><strong style="color: #94a3b8;">Visitor Name:</strong> <span style="color: #f1f5f9; font-weight: 600;">${cleanName}</span></p>
                    <p style="margin: 0 0 10px; font-size: 14px;"><strong style="color: #94a3b8;">Visitor Email:</strong> <a href="mailto:${cleanEmail}" style="color: #38bdf8; text-decoration: none;">${cleanEmail}</a></p>
                    <p style="margin: 0 0 10px; font-size: 14px;"><strong style="color: #94a3b8;">Submitted:</strong> <span style="color: #cbd5e1;">${submissionDate}</span></p>
                    <p style="margin: 0; font-size: 14px;"><strong style="color: #94a3b8;">Source:</strong> <span style="color: #10b981; font-weight: 600;">Portfolio Contact Form</span></p>
                  </div>

                  <h3 style="margin: 0 0 10px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.08em; color: #94a3b8;">Message Content:</h3>
                  <div style="background: rgba(15, 23, 42, 0.8); border-left: 4px solid #3b82f6; border-radius: 4px; padding: 18px; font-size: 15px; line-height: 1.65; color: #e2e8f0; white-space: pre-wrap;">
${cleanMessage}
                  </div>

                  <div style="margin-top: 28px; text-align: center;">
                    <a href="mailto:${cleanEmail}?subject=Re: Your message to Ashish Devpuri" style="display: inline-block; background: #3b82f6; color: #ffffff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 12px 24px; border-radius: 100px;">Reply to ${cleanName} ↗</a>
                  </div>
                </div>

                <div style="padding: 16px 28px; background: rgba(0,0,0,0.3); border-top: 1px solid rgba(255,255,255,0.05); text-align: center; font-size: 12px; color: #64748b;">
                  Gauswami Ashish Devpuri · B.Tech Computer Engineering Portfolio
                </div>

              </div>
            </body>
            </html>
          `,
        });

        if (resendError) {
          console.error('Resend Email Error:', resendError);
        } else {
          emailSent = true;
        }
      } catch (emailErr) {
        console.error('Resend dispatch exception:', emailErr);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Message sent successfully! I'll get back to you soon.",
      details: { dbSaved, emailSent },
    });
  } catch (err) {
    console.error('API Contact Handler Error:', err);
    return res.status(500).json({ error: 'Unable to send your message. Please try again.' });
  }
}
