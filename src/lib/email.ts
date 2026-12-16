import { Resend } from "resend";
import { COMPANY_INFO } from "@/lib/company";
import { formatInrCurrency } from "@/lib/validations";

interface QuoteEmailInput {
  referenceCode: string;
  fullName: string;
  email: string;
  phone: string;
  serviceType: string;
  projectType: string;
  city: string;
  builtUpAreaSqFt?: number | null;
  floors?: number | null;
  finishGrade?: string | null;
  estimatedMinInr?: number | null;
  estimatedMaxInr?: number | null;
  preferredCallbackDate?: string | null;
  message: string;
  attachmentUrl?: string | null;
}

interface ApplicationEmailInput {
  referenceCode: string;
  type: "CAREER" | "VENDOR";
  fullName: string;
  email: string;
  phone: string;
  companyName?: string | null;
  roleOrCategory: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function dispatchEmail(payload: {
  to: string[];
  subject: string;
  html: string;
}): Promise<{ delivered: boolean; mode: "resend" | "console-fallback" }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    `Surbhi Constructions <no-reply@surbhiconstruction.com>`;

  if (!apiKey) {
    console.info("[Email Fallback - RESEND_API_KEY unset]", {
      from,
      to: payload.to,
      subject: payload.subject,
    });
    return { delivered: false, mode: "console-fallback" };
  }

  try {
    const resend = new Resend(apiKey);
    await resend.emails.send({
      from,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
    });
    return { delivered: true, mode: "resend" };
  } catch (err) {
    console.error("[Resend Email Dispatch Failed]", err);
    return { delivered: false, mode: "console-fallback" };
  }
}

export async function sendQuoteEmails(quote: QuoteEmailInput) {
  const adminEmail =
    process.env.ADMIN_ALERT_EMAIL?.trim() || COMPANY_INFO.email;

  const estimateSummary =
    quote.estimatedMinInr && quote.estimatedMaxInr
      ? `<p><strong>Locked Estimate Range:</strong> ${formatInrCurrency(quote.estimatedMinInr)} – ${formatInrCurrency(quote.estimatedMaxInr)} (${quote.builtUpAreaSqFt?.toLocaleString("en-IN") || "N/A"} sq.ft., ${quote.floors || 1} floor(s), ${quote.finishGrade || "Standard"} grade)</p>`
      : "";

  const clientHtml = `
    <div style="font-family: Arial, sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #0B1E36; color: #ffffff; padding: 24px 28px; border-bottom: 4px solid #F59E0B;">
        <h1 style="margin: 0; font-size: 20px; letter-spacing: 0.04em;">SURBHI CONSTRUCTIONS PVT. LTD.</h1>
        <p style="margin: 6px 0 0; color: #FCD34D; font-size: 13px;">${COMPANY_INFO.tagline}</p>
      </div>
      <div style="padding: 28px;">
        <p>Dear <strong>${escapeHtml(quote.fullName)}</strong>,</p>
        <p>Thank you for contacting <strong>${COMPANY_INFO.name}</strong>. We have logged your project consultation request with reference ID <strong>${escapeHtml(quote.referenceCode)}</strong>.</p>
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 16px; margin: 18px 0;">
          <p style="margin: 0 0 8px;"><strong>Service:</strong> ${escapeHtml(quote.serviceType)}</p>
          <p style="margin: 0 0 8px;"><strong>Project Type:</strong> ${escapeHtml(quote.projectType)}</p>
          <p style="margin: 0 0 8px;"><strong>Site Location:</strong> ${escapeHtml(quote.city)}</p>
          ${estimateSummary}
          ${quote.preferredCallbackDate ? `<p style="margin: 0;"><strong>Preferred Callback:</strong> ${escapeHtml(quote.preferredCallbackDate)}</p>` : ""}
        </div>
        <p>A senior civil engineer from our Solapur desk will reach out within 24 business hours. For urgent inquiries, call us at <strong>${COMPANY_INFO.phone}</strong>.</p>
        <p style="margin-top: 24px; font-size: 12px; color: #64748B;">${COMPANY_INFO.address}</p>
      </div>
    </div>
  `;

  const adminHtml = `
    <div style="font-family: Arial, sans-serif; color: #0f172a; max-width: 600px;">
      <h2>New Lead Received (${escapeHtml(quote.referenceCode)})</h2>
      <p><strong>Client:</strong> ${escapeHtml(quote.fullName)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(quote.phone)}</p>
      <p><strong>Email:</strong> ${escapeHtml(quote.email)}</p>
      <p><strong>Service / Discipline:</strong> ${escapeHtml(quote.serviceType)} (${escapeHtml(quote.projectType)})</p>
      <p><strong>Location:</strong> ${escapeHtml(quote.city)}</p>
      ${estimateSummary}
      <p><strong>Message:</strong><br/>${escapeHtml(quote.message)}</p>
      ${quote.attachmentUrl ? `<p><strong>Attachment:</strong> ${escapeHtml(quote.attachmentUrl)}</p>` : ""}
    </div>
  `;

  const [clientResult, adminResult] = await Promise.all([
    dispatchEmail({
      to: [quote.email],
      subject: `Quote Request Confirmed [${quote.referenceCode}] — Surbhi Constructions Pvt. Ltd.`,
      html: clientHtml,
    }),
    dispatchEmail({
      to: [adminEmail],
      subject: `New Construction Lead [${quote.referenceCode}] — ${quote.fullName} (${quote.city})`,
      html: adminHtml,
    }),
  ]);

  return { clientResult, adminResult };
}

export async function sendApplicationEmails(app: ApplicationEmailInput) {
  const adminEmail =
    process.env.ADMIN_ALERT_EMAIL?.trim() || COMPANY_INFO.email;
  const label = app.type === "CAREER" ? "Career Application" : "Vendor / Subcontractor Registration";

  const clientHtml = `
    <div style="font-family: Arial, sans-serif; color: #0f172a; max-width: 600px;">
      <div style="background: #0B1E36; color: #fff; padding: 20px 24px; border-bottom: 4px solid #F59E0B;">
        <h2 style="margin: 0;">${COMPANY_INFO.name}</h2>
      </div>
      <div style="padding: 24px;">
        <p>Dear <strong>${escapeHtml(app.fullName)}</strong>,</p>
        <p>We have received your <strong>${label}</strong> (Ref: <strong>${escapeHtml(app.referenceCode)}</strong>) for <strong>${escapeHtml(app.roleOrCategory)}</strong>.</p>
        <p>Our recruitment &amp; procurement panel will review your credentials and reach out if shortlisted.</p>
        <p style="font-size: 12px; color: #64748B;">${COMPANY_INFO.address} • ${COMPANY_INFO.phone}</p>
      </div>
    </div>
  `;

  const adminHtml = `
    <div style="font-family: Arial, sans-serif;">
      <h2>New ${label} (${escapeHtml(app.referenceCode)})</h2>
      <p><strong>Name:</strong> ${escapeHtml(app.fullName)}</p>
      ${app.companyName ? `<p><strong>Company:</strong> ${escapeHtml(app.companyName)}</p>` : ""}
      <p><strong>Category / Role:</strong> ${escapeHtml(app.roleOrCategory)}</p>
      <p><strong>Phone:</strong> ${escapeHtml(app.phone)} | <strong>Email:</strong> ${escapeHtml(app.email)}</p>
    </div>
  `;

  return Promise.all([
    dispatchEmail({
      to: [app.email],
      subject: `${label} Received [${app.referenceCode}] — Surbhi Constructions`,
      html: clientHtml,
    }),
    dispatchEmail({
      to: [adminEmail],
      subject: `New ${label} [${app.referenceCode}] — ${app.fullName}`,
      html: adminHtml,
    }),
  ]);
}
