import nodemailer from "nodemailer";

let transporter = null;
let checked = false;

function getTransporter() {
    if (checked) return transporter;
    checked = true;

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
        console.warn("[mailer] SMTP sozlanmagan — e-mail yuborilmaydi, faqat DB ga saqlanadi.");
        return null;
    }

    transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT) || 587,
        secure: String(SMTP_SECURE) === "true",
        auth: { user: SMTP_USER, pass: SMTP_PASS },
    });

    return transporter;
}

const eur = (n) => "€ " + Number(n || 0).toLocaleString("nl-NL");

export function renderQuoteEmail({ lead, result, settings, lang = "nl" }) {
    const nl = lang !== "en";
    const brand = `${settings?.brandName || "OYNUR BOUW"} ${settings?.brandSuffix || "B.V."}`;

    const t = nl
        ? {
              title: "Uw indicatieve offerte",
              hi: `Beste ${lead.name},`,
              intro: "Bedankt voor uw aanvraag. Hieronder vindt u de indicatieve prijsberekening voor uw project.",
              service: "Dienst",
              area: "Oppervlakte / omvang",
              city: "Plaats",
              range: "Indicatieve prijsrange (excl. btw)",
              mid: "Verwachte investering (excl. btw)",
              incl: "Inclusief btw",
              duration: "Verwachte doorlooptijd",
              days: "werkdagen",
              breakdown: "Kostenopbouw",
              assumptions: "Uitgangspunten",
              next: "Wij nemen binnen één werkdag contact met u op voor een gratis inspectie ter plaatse en een bindende offerte.",
              regards: "Met vriendelijke groet,",
              disclaimer:
                  "Dit is een indicatieve berekening en geen bindende offerte. Aan deze berekening kunnen geen rechten worden ontleend.",
          }
        : {
              title: "Your indicative quotation",
              hi: `Dear ${lead.name},`,
              intro: "Thank you for your request. Below you will find the indicative price calculation for your project.",
              service: "Service",
              area: "Area / scope",
              city: "City",
              range: "Indicative price range (excl. VAT)",
              mid: "Expected investment (excl. VAT)",
              incl: "Including VAT",
              duration: "Expected lead time",
              days: "working days",
              breakdown: "Cost breakdown",
              assumptions: "Assumptions",
              next: "We will contact you within one working day for a free on-site inspection and a binding quotation.",
              regards: "Kind regards,",
              disclaimer: "This is an indicative calculation and not a binding quotation. No rights can be derived from it.",
          };

    const rows = (result.breakdown || [])
        .map(
            (b) =>
                `<tr><td style="padding:8px 0;color:#44403c;border-bottom:1px solid #f5f5f4">${
                    nl ? b.nl : b.en || b.nl
                }</td><td style="padding:8px 0;text-align:right;font-weight:700;color:#1c1917;border-bottom:1px solid #f5f5f4">${eur(
                    b.amount
                )}</td></tr>`
        )
        .join("");

    const assumptions = (result.assumptions || []).map((a) => `<li style="margin-bottom:6px">${a}</li>`).join("");

    const html = `<!doctype html>
<html><body style="margin:0;padding:0;background:#fafaf9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif">
  <div style="max-width:640px;margin:0 auto;padding:24px 16px">
    <div style="background:linear-gradient(135deg,#F26B21,#ea580c);border-radius:20px 20px 0 0;padding:32px 28px;text-align:center">
      <div style="font-size:26px;font-weight:800;color:#fff;letter-spacing:-0.5px">${brand}</div>
      <div style="margin-top:6px;font-size:14px;color:rgba(255,255,255,.9)">${t.title}</div>
    </div>
    <div style="background:#fff;padding:28px;border:1px solid #e7e5e4;border-top:0">
      <p style="margin:0 0 8px;font-size:16px;font-weight:700;color:#1c1917">${t.hi}</p>
      <p style="margin:0 0 24px;font-size:14px;line-height:1.65;color:#57534e">${t.intro}</p>

      <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:14px;padding:20px;margin-bottom:24px">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#c2410c;font-weight:700">${t.range}</div>
        <div style="font-size:30px;font-weight:800;color:#9a3412;margin-top:6px">${eur(result.priceLowExVat)} – ${eur(
        result.priceHighExVat
    )}</div>
        <div style="margin-top:10px;font-size:13px;color:#7c2d12">${t.mid}: <strong>${eur(
        result.priceMidExVat
    )}</strong> &nbsp;·&nbsp; ${t.incl} (${result.vatRate || 21}%): <strong>${eur(result.priceMidIncVat)}</strong></div>
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:24px">
        <tr><td style="padding:8px 0;color:#78716c">${t.service}</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#1c1917">${
        result.serviceLabel || lead.serviceSlug
    }</td></tr>
        <tr><td style="padding:8px 0;color:#78716c">${t.area}</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#1c1917">${
        lead.area || lead.rooms || "-"
    }</td></tr>
        <tr><td style="padding:8px 0;color:#78716c">${t.city}</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#1c1917">${
        lead.city || "-"
    }</td></tr>
        <tr><td style="padding:8px 0;color:#78716c">${t.duration}</td><td style="padding:8px 0;text-align:right;font-weight:600;color:#1c1917">${
        result.durationDays || "-"
    } ${t.days}</td></tr>
      </table>

      <div style="font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#1c1917;margin-bottom:8px">${
          t.breakdown
      }</div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:24px">${rows}</table>

      <div style="font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:1px;color:#1c1917;margin-bottom:8px">${
          t.assumptions
      }</div>
      <ul style="margin:0 0 24px;padding-left:18px;font-size:13px;line-height:1.6;color:#57534e">${assumptions}</ul>

      <div style="background:#f5f5f4;border-radius:12px;padding:16px;font-size:14px;line-height:1.6;color:#44403c">${t.next}</div>

      <p style="margin:24px 0 4px;font-size:14px;color:#57534e">${t.regards}</p>
      <p style="margin:0;font-size:14px;font-weight:700;color:#1c1917">${brand}</p>
      <p style="margin:4px 0 0;font-size:13px;color:#78716c">
        ${settings?.phone || ""} · ${settings?.email || ""}<br/>
        ${settings?.street || ""}, ${settings?.postcode || ""} ${settings?.city || ""}<br/>
        KVK ${settings?.kvk || "-"} · BTW ${settings?.btw || "-"}
      </p>
    </div>
    <div style="background:#1c1917;border-radius:0 0 20px 20px;padding:18px 28px;font-size:11px;line-height:1.6;color:#a8a29e;text-align:center">
      ${t.disclaimer}
    </div>
  </div>
</body></html>`;

    return { html, subject: nl ? `Uw indicatieve offerte — ${brand}` : `Your indicative quotation — ${brand}` };
}

export async function sendQuote({ lead, result, settings, lang }) {
    const tx = getTransporter();
    if (!tx) return { sent: false, reason: "smtp_not_configured" };

    const { html, subject } = renderQuoteEmail({ lead, result, settings, lang });
    const from = process.env.MAIL_FROM || process.env.SMTP_USER;
    const admin = process.env.MAIL_ADMIN || settings?.email;

    try {
        await tx.sendMail({ from, to: lead.email, subject, html });

        if (admin) {
            await tx.sendMail({
                from,
                to: admin,
                subject: `Nieuwe offerte-aanvraag — ${lead.name} (${lead.city || "-"})`,
                html: `<h2>Nieuwe aanvraag via de website</h2>
          <p><b>Naam:</b> ${lead.name}<br/>
          <b>E-mail:</b> ${lead.email}<br/>
          <b>Telefoon:</b> ${lead.phone || "-"}<br/>
          <b>Plaats:</b> ${lead.city || "-"}<br/>
          <b>Dienst:</b> ${result.serviceLabel || lead.serviceSlug}<br/>
          <b>Omvang:</b> ${lead.area || lead.rooms || "-"}<br/>
          <b>Richtprijs:</b> ${eur(result.priceLowExVat)} – ${eur(result.priceHighExVat)} excl. btw</p>
          <p><b>Bericht:</b><br/>${(lead.message || "-").replace(/\n/g, "<br/>")}</p>`,
            });
        }

        return { sent: true };
    } catch (err) {
        console.error("[mailer] yuborishda xato:", err?.message);
        return { sent: false, reason: err?.message };
    }
}

export async function sendContact({ lead, settings }) {
    const tx = getTransporter();
    if (!tx) return { sent: false, reason: "smtp_not_configured" };

    const from = process.env.MAIL_FROM || process.env.SMTP_USER;
    const admin = process.env.MAIL_ADMIN || settings?.email;
    if (!admin) return { sent: false, reason: "no_admin_email" };

    try {
        await tx.sendMail({
            from,
            to: admin,
            replyTo: lead.email,
            subject: `Contactformulier — ${lead.name}`,
            html: `<h2>Nieuw bericht via de website</h2>
        <p><b>Naam:</b> ${lead.name}<br/>
        <b>E-mail:</b> ${lead.email}<br/>
        <b>Telefoon:</b> ${lead.phone || "-"}</p>
        <p>${(lead.message || "").replace(/\n/g, "<br/>")}</p>`,
        });
        return { sent: true };
    } catch (err) {
        return { sent: false, reason: err?.message };
    }
}
