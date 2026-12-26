// Professional HTML email templates for A 2 PUBLIC SCHOOL.
// Every email carries the school header and footer; the heading,
// colour and detail table change with the subject of the email.

const SCHOOL_NAME = "A 2 PUBLIC SCHOOL";
const ADDRESS = "Raja Bazaar, Bailey Road, Patna-800014";
const PHONE = "6206919573";
const EMAIL = "a2publicschoolpatna@gmail.com";

const TYPES = {
  admission_received: { heading: "Admission Application Received", accent: "#0e7a4f", icon: "&#9998;" },
  admission_confirmed: { heading: "Admission Confirmed", accent: "#0e7a4f", icon: "&#10003;" },
  admission_rejected: { heading: "Admission Application Update", accent: "#b45309", icon: "&#9432;" },
  fee_reminder: { heading: "Fee Reminder", accent: "#b45309", icon: "&#8377;" },
  fee_overdue: { heading: "Fee Overdue Reminder", accent: "#b91c1c", icon: "&#8377;" },
  fee_receipt: { heading: "Fee Receipt", accent: "#0e7a4f", icon: "&#10003;" },
  absent: { heading: "Absent Today", accent: "#b91c1c", icon: "&#9432;" },
  result: { heading: "Result Published", accent: "#0b2a4a", icon: "&#9733;" },
  exam_date: { heading: "Examination Date Sheet", accent: "#0b2a4a", icon: "&#128197;" },
  parent_otp: { heading: "Your Verification Code", accent: "#0b2a4a", icon: "&#128274;" },
  general: { heading: "School Update", accent: "#0b2a4a", icon: "&#9993;" },
};

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// rows: [[label, value], ...] shown as a clean detail table
export function buildEmail({ type, toName, intro, rows, note, text }) {
  const t = TYPES[type] || TYPES.general;
  const detailRows = (rows || [])
    .filter((r) => r[1] !== undefined && r[1] !== null && r[1] !== "")
    .map(
      (r) =>
        `<tr><td style="padding:9px 14px;border-bottom:1px solid #eef2f0;color:#5b6b62;font-size:14px;width:42%;">${esc(r[0])}</td>` +
        `<td style="padding:9px 14px;border-bottom:1px solid #eef2f0;color:#12261b;font-size:14px;font-weight:600;">${esc(r[1])}</td></tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#eef4f1;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef4f1;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(11,42,74,0.10);">
  <tr>
    <td style="background:linear-gradient(90deg,#0b2a4a,#0e7a4f);padding:26px 28px;text-align:center;">
      <div style="display:inline-block;width:52px;height:52px;line-height:52px;border-radius:50%;background:linear-gradient(135deg,#e9b949,#d4a017);color:#231a00;font-size:20px;font-weight:800;">A2</div>
      <div style="color:#ffffff;font-size:24px;font-weight:800;letter-spacing:0.5px;margin-top:10px;">${SCHOOL_NAME}</div>
      <div style="color:#cfe8da;font-size:13px;margin-top:4px;">${ADDRESS}</div>
      <div style="color:#cfe8da;font-size:13px;">Phone / WhatsApp: ${PHONE}</div>
    </td>
  </tr>
  <tr>
    <td style="padding:28px 28px 8px;">
      <div style="display:inline-block;background:${t.accent};color:#ffffff;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:700;">
        <span style="margin-right:6px;">${t.icon}</span>${esc(t.heading)}
      </div>
      <p style="color:#12261b;font-size:16px;line-height:1.6;margin:18px 0 0;">Namaste ${esc(toName || "Parent")},</p>
      <p style="color:#33463b;font-size:15px;line-height:1.7;margin:10px 0 0;">${esc(intro || "")}</p>
    </td>
  </tr>
  ${detailRows ? `<tr><td style="padding:18px 28px 4px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e3ece7;border-radius:12px;overflow:hidden;background:#fbfdfc;">
        ${detailRows}
      </table>
    </td></tr>` : ""}
  ${note ? `<tr><td style="padding:16px 28px 4px;">
      <p style="color:#33463b;font-size:14px;line-height:1.7;margin:0;background:#f4f9f6;border-left:4px solid ${t.accent};border-radius:8px;padding:12px 14px;">${esc(note)}</p>
    </td></tr>` : ""}
  <tr>
    <td style="padding:22px 28px 28px;">
      <p style="color:#33463b;font-size:14px;line-height:1.7;margin:0;">For any question, please call or WhatsApp us on <strong>${PHONE}</strong>, or reply to this email.</p>
      <p style="color:#12261b;font-size:14px;line-height:1.7;margin:16px 0 0;">With regards,<br><strong>${SCHOOL_NAME}</strong><br>${ADDRESS}</p>
    </td>
  </tr>
  <tr>
    <td style="background:#0b2a4a;padding:16px 28px;text-align:center;">
      <div style="color:#ffffff;font-size:13px;font-weight:700;">${SCHOOL_NAME}</div>
      <div style="color:#b9cddd;font-size:12px;margin-top:3px;">${ADDRESS} &nbsp;|&nbsp; ${PHONE} &nbsp;|&nbsp; ${EMAIL}</div>
      <div style="color:#8fa9c4;font-size:11px;margin-top:6px;">Quality education for every child - Nursery to Class 5</div>
    </td>
  </tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  // Plain-text fallback
  const plainRows = (rows || [])
    .filter((r) => r[1] !== undefined && r[1] !== null && r[1] !== "")
    .map((r) => r[0] + ": " + r[1])
    .join("\n");
  const plain =
    text ||
    `Namaste ${toName || "Parent"},\n\n${intro || ""}\n` +
      (plainRows ? "\n" + plainRows + "\n" : "") +
      (note ? "\n" + note + "\n" : "") +
      `\nFor any question, please call or WhatsApp us on ${PHONE}.\n\nWith regards,\n${SCHOOL_NAME}\n${ADDRESS}`;

  return { html, text: plain };
}
