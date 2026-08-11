type ContactPayload = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  honeypot?: unknown;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isContactDeliveryConfigured() {
  return Boolean(
    process.env.RESEND_API_KEY &&
      process.env.CONTACT_TO_EMAIL &&
      process.env.CONTACT_FROM_EMAIL,
  );
}

function cleanText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json({ configured: isContactDeliveryConfigured() });
}

export async function POST(request: Request) {
  let payload: ContactPayload;

  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    return Response.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const name = cleanText(payload.name);
  const email = cleanText(payload.email);
  const message = cleanText(payload.message);
  const honeypot = cleanText(payload.honeypot);

  if (honeypot) {
    return Response.json({ ok: true });
  }

  if (name.length < 2 || name.length > 80) {
    return Response.json({ ok: false, message: "Please enter your name." }, { status: 400 });
  }

  if (!emailPattern.test(email) || email.length > 160) {
    return Response.json({ ok: false, message: "Please enter a valid email address." }, { status: 400 });
  }

  if (message.length < 10 || message.length > 4000) {
    return Response.json(
      { ok: false, message: "Your message must be between 10 and 4000 characters." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !to || !from) {
    return Response.json(
      { ok: false, code: "CONTACT_NOT_CONFIGURED", message: "The form is not configured yet. Please use the email link instead." },
      { status: 503 },
    );
  }

  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Portfolio enquiry from ${name}`,
        text: [`Name: ${name}`, `Email: ${email}`, "", message].join("\n"),
      }),
    });

    if (!resendResponse.ok) {
      return Response.json(
        { ok: false, message: "The message could not be sent. Please use the email link instead." },
        { status: 502 },
      );
    }

    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { ok: false, message: "The message could not be sent. Please use the email link instead." },
      { status: 502 },
    );
  }
}
