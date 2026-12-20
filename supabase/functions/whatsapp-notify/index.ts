import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json'
    }
  });
}

function normalizePhone(raw = ''): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits || digits.length < 9) return '';
  if (digits.startsWith('60')) return digits;
  if (digits.startsWith('0')) return `6${digits}`;
  if (digits.startsWith('1') && digits.length <= 10) return `60${digits}`;
  return digits;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Method not allowed' }, 405);
  }

  const authHeader = req.headers.get('Authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return jsonResponse({ ok: false, error: 'Missing Authorization header' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authHeader } }
  });

  const {
    data: { user },
    error: authError
  } = await userClient.auth.getUser();

  if (authError || !user) {
    return jsonResponse({ ok: false, error: 'Unauthorized caller' }, 401);
  }

  let payload: {
    eventType?: string;
    message?: string;
    phones?: string[];
  };
  try {
    payload = await req.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);
  }

  const message = String(payload.message || '').trim();
  if (!message) {
    return jsonResponse({ ok: false, error: 'Message content is required' }, 400);
  }

  const rawTargets = Array.isArray(payload.phones) ? payload.phones : [];
  const defaultTarget = (Deno.env.get('WHATSAPP_DEFAULT_TARGET') || '').trim();
  const normalizedTargets = [
    ...new Set(
      rawTargets
        .map((p) => (String(p).includes('@g.us') ? String(p).trim() : normalizePhone(p)))
        .filter(Boolean)
    )
  ];

  if (normalizedTargets.length === 0 && defaultTarget) {
    normalizedTargets.push(defaultTarget);
  }

  const fonnteToken = (Deno.env.get('FONNTE_TOKEN') || '').trim();
  const metaToken = (Deno.env.get('META_WHATSAPP_TOKEN') || '').trim();
  const metaPhoneId = (Deno.env.get('META_PHONE_NUMBER_ID') || '').trim();
  const metaApiVersion = (Deno.env.get('META_API_VERSION') || 'v21.0').trim();

  // Standby mode when no WhatsApp API secret has been configured yet
  if (!fonnteToken && !(metaToken && metaPhoneId)) {
    return jsonResponse({
      ok: true,
      delivered: false,
      mode: 'standby',
      eventType: payload.eventType || 'leave',
      message:
        'WhatsApp Edge Function is deployed and ready. Add FONNTE_TOKEN (or META_WHATSAPP_TOKEN + META_PHONE_NUMBER_ID) in Supabase Edge Function Secrets to enable automatic background sending.'
    });
  }

  if (normalizedTargets.length === 0) {
    return jsonResponse({
      ok: true,
      delivered: false,
      mode: 'no_recipient_phone',
      message: 'No valid recipient phone number found for WhatsApp delivery.'
    });
  }

  // Option 1: Fonnte Gateway (supports personal numbers & WhatsApp groups)
  if (fonnteToken) {
    const formData = new FormData();
    formData.append('target', normalizedTargets.join(','));
    formData.append('message', message);
    formData.append('countryCode', '60');

    const res = await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: {
        Authorization: fonnteToken
      },
      body: formData
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.status === false) {
      return jsonResponse(
        {
          ok: false,
          delivered: false,
          mode: 'fonnte',
          error: data?.reason || `Fonnte returned HTTP ${res.status}`
        },
        502
      );
    }

    return jsonResponse({
      ok: true,
      delivered: true,
      mode: 'fonnte',
      targetsCount: normalizedTargets.length
    });
  }

  // Option 2: Official Meta WhatsApp Cloud API
  const results: Array<{ phone: string; ok: boolean; status: number }> = [];
  for (const phone of normalizedTargets) {
    if (phone.includes('@g.us')) continue;
    const res = await fetch(
      `https://graph.facebook.com/${metaApiVersion}/${metaPhoneId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${metaToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: phone,
          type: 'text',
          text: {
            preview_url: true,
            body: message
          }
        })
      }
    );
    results.push({ phone, ok: res.ok, status: res.status });
  }

  const deliveredCount = results.filter((r) => r.ok).length;
  return jsonResponse({
    ok: deliveredCount > 0,
    delivered: deliveredCount > 0,
    mode: 'meta',
    targetsCount: deliveredCount
  });
});
