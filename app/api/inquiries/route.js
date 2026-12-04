import { NextResponse } from "next/server";

import { SESSION_COOKIE_NAME, verifyCustomerSession } from "../../lib/customer-auth.js";
import { createInquiry } from "../../lib/inquiries.js";
import { INQUIRY_PHOTO_FIELD } from "../../lib/inquiry-photo-limits.js";
import { InquiryPhotoError } from "../../lib/inquiry-photos.js";
import { sendInquiryEmails } from "../../lib/inquiry-email.js";
import { isSameOriginRequest } from "../../lib/request-security.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(payload, status = 200) {
  return NextResponse.json(payload, {
    status,
    headers: {
      "Cache-Control": "private, no-store"
    }
  });
}

export async function POST(request) {
  if (!isSameOriginRequest(request)) {
    return json({ error: "Cross-origin request blocked.", code: "cross_origin" }, 403);
  }

  let body;
  let referenceFiles = [];

  try {
    if (request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data")) {
      if (Number(request.headers.get("content-length")) > 4_000_000) {
        return json({ code: "reference_photos_size" }, 413);
      }
      const form = await request.formData();
      body = JSON.parse(form.get("inquiry"));
      if (body?.kind !== "contact" || body.sourcePage !== "contact-us") throw new Error("Invalid photo inquiry");
      referenceFiles = form.getAll(INQUIRY_PHOTO_FIELD);
    } else {
      body = await request.json();
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("Invalid inquiry");
  } catch {
    return json({ error: "Invalid inquiry payload.", code: "invalid_json" }, 400);
  }

  try {
    // Anyone may send an enquiry. When the sender is signed in, the enquiry is
    // also linked to their account, using the id from the verified session
    // cookie and nothing the form sent.
    const session = verifyCustomerSession(request.cookies.get(SESSION_COOKIE_NAME)?.value);
    const result = await createInquiry(body, {
      customerId: session.isValid ? session.customerId : null,
      referenceFiles,
      sendEmails: (context) => sendInquiryEmails(context)
    });

    if (result.status === "created") {
      return json({ status: "created", inquiryId: result.inquiryId }, 201);
    }

    // The row is already saved in both of these; the atelier can still see the
    // enquiry in the admin workspace, so the customer is told it went through.
    if (result.status === "email_not_configured" || result.status === "email_failed") {
      return json({ status: "created", inquiryId: result.inquiryId, notified: false }, 201);
    }

    if (result.status === "duplicate") {
      return json({ status: "duplicate", inquiryId: result.inquiryId }, 200);
    }

    if (result.status === "invalid") {
      return json({
        status: "invalid",
        code: "invalid",
        error: "Please check the form details.",
        errors: result.errors || []
      }, 400);
    }

    if (result.status === "rate_limited") {
      return json({
        status: "rate_limited",
        code: "rate_limited",
        error: "Too many messages from this address. Please try again later."
      }, 429);
    }

    if (result.status === "not_configured") {
      return json({ status: "not_configured", code: "service_unavailable", error: "Service unavailable." }, 503);
    }

    return json({ error: "Your message could not be sent.", code: "send_failed" }, 500);
  } catch (error) {
    if (error instanceof InquiryPhotoError) {
      if (error.code === "reference_photos_upload_failed") return json({ code: error.code }, 503);
      return json({ code: error.code, errors: [{ field: INQUIRY_PHOTO_FIELD, code: error.code }] }, 400);
    }
    console.error("Inquiry submission failed", error);
    return json({ error: "Your message could not be sent.", code: "send_failed" }, 500);
  }
}
