const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_KEY = 'portfolio_last_contact_ts';
const MIN_SUBMISSION_INTERVAL_MS = 15000; // 15 seconds cooldown

/**
 * Validate contact inputs
 */
export function validateContactForm({ name, email, message, botField }) {
  if (botField) {
    return { isValid: false, error: 'Spam submission detected.' };
  }

  const cleanName = (name || '').trim();
  if (!cleanName || cleanName.length < 2) {
    return { isValid: false, error: 'Please enter a valid name (at least 2 characters).' };
  }

  const cleanEmail = (email || '').trim();
  if (!cleanEmail || !EMAIL_REGEX.test(cleanEmail)) {
    return { isValid: false, error: 'Please enter a valid email address.' };
  }

  const cleanMsg = (message || '').trim();
  if (!cleanMsg || cleanMsg.length < 10) {
    return { isValid: false, error: 'Please enter a message with at least 10 characters.' };
  }

  if (cleanMsg.length > 2000) {
    return { isValid: false, error: 'Message cannot exceed 2000 characters.' };
  }

  return {
    isValid: true,
    data: {
      name: cleanName,
      email: cleanEmail,
      message: cleanMsg,
    }
  };
}

/**
 * Check client-side rate limit
 */
function checkRateLimit() {
  try {
    const lastSubmit = localStorage.getItem(RATE_LIMIT_KEY);
    if (lastSubmit) {
      const elapsed = Date.now() - parseInt(lastSubmit, 10);
      if (elapsed < MIN_SUBMISSION_INTERVAL_MS) {
        const remaining = Math.ceil((MIN_SUBMISSION_INTERVAL_MS - elapsed) / 1000);
        return { allowed: false, remaining };
      }
    }
  } catch {
    // localStorage might be restricted in some browser settings
  }
  return { allowed: true };
}

function updateRateLimit() {
  try {
    localStorage.setItem(RATE_LIMIT_KEY, Date.now().toString());
  } catch {
    // ignore restricted localStorage write
  }
}

/**
 * Submit Contact Form
 */
export async function submitContactMessage({ name, email, message, botField }) {
  // 1. Validation
  const validation = validateContactForm({ name, email, message, botField });
  if (!validation.isValid) {
    return { success: false, error: validation.error };
  }

  // 2. Anti-spam Rate Limiting
  const rateLimit = checkRateLimit();
  if (!rateLimit.allowed) {
    return {
      success: false,
      error: `Please wait ${rateLimit.remaining}s before sending another message.`
    };
  }

  const payload = validation.data;
  let dbSaved = false;
  let emailSent = false;
  let supabaseReady = false;
  let errors = [];

  // 3. Dynamically load & save to Supabase (keeps initial bundle slim & fast)
  try {
    const { saveMessageToSupabase, isSupabaseConfigured } = await import('../lib/supabase.js');
    supabaseReady = Boolean(isSupabaseConfigured);
    if (supabaseReady) {
      const { error } = await saveMessageToSupabase(payload);
      if (error) {
        console.warn('Supabase save error:', error.message);
        errors.push(`Database: ${error.message}`);
      } else {
        dbSaved = true;
      }
    }
  } catch (dbErr) {
    console.warn('Supabase execution error:', dbErr);
    errors.push('Database connection failed');
  }

  // 4. Send Email Notification
  try {
    const endpoint = import.meta.env.VITE_CONTACT_API_URL || '/api/contact';
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        ...payload,
        submittedAt: new Date().toISOString(),
        source: 'Portfolio Contact Form'
      })
    });

    if (response.ok) {
      emailSent = true;
    } else {
      const errData = await response.json().catch(() => ({}));
      console.warn('Email API response status:', response.status, errData);
      if (errData.error) errors.push(errData.error);
    }
  } catch (netErr) {
    console.warn('Email dispatch network status:', netErr.message);
  }

  // Fallback: If Web3Forms / Formspree Access Key is provided in env
  const web3Key = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
  if (!emailSent && web3Key) {
    try {
      const w3Res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: web3Key,
          subject: `New Portfolio Contact — ${payload.name}`,
          from_name: payload.name,
          replyto: payload.email,
          message: payload.message,
          to: import.meta.env.VITE_CONTACT_EMAIL || 'gauswamiashish760@gmail.com'
        })
      });
      if (w3Res.ok) emailSent = true;
    } catch {
      // ignore network errors for Web3Forms fallback
    }
  }

  // Determine overall success
  if (dbSaved || emailSent) {
    updateRateLimit();
    return {
      success: true,
      message: "Message sent successfully! I'll get back to you soon."
    };
  }

  // In local development or before keys are set up:
  if (!supabaseReady && !emailSent) {
    if (import.meta.env.DEV) {
      console.info('[Dev Mode] Contact submission simulated. Configure .env with Supabase / Resend for production delivery.');
      updateRateLimit();
      return {
        success: true,
        message: "Message sent successfully! I'll get back to you soon."
      };
    }

    return {
      success: false,
      error: 'Unable to send your message. Please try again.'
    };
  }

  return {
    success: false,
    error: 'Unable to send your message. Please try again.'
  };
}
