// Professional fee receipt PDF for A 2 PUBLIC SCHOOL.
// Design: clean white receipt, navy/green/gold, compact student box,
// payment table, small Principal Signature line (no seal, no name).

const NAVY = [10, 37, 64];
const GREEN = [13, 110, 70];
const GOLD = [201, 162, 39];
const INK = [24, 32, 28];
const GREY = [110, 120, 114];
const LIGHT = [248, 251, 249];
const BORDER = [226, 235, 229];
const TOTAL_BG = [231, 246, 238];

// Amount in words, Indian numbering (thousand, lakh, crore).
export function amountInWords(amount) {
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  function twoDigits(n) {
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  }
  function threeDigits(n) {
    const h = Math.floor(n / 100);
    const rest = n % 100;
    return (h ? ones[h] + " Hundred" + (rest ? " " : "") : "") + (rest ? twoDigits(rest) : "");
  }
  let n = Math.round(Number(amount) || 0);
  if (n === 0) return "Rupees Zero Only";
  const parts = [];
  const crore = Math.floor(n / 10000000); n %= 10000000;
  const lakh = Math.floor(n / 100000); n %= 100000;
  const thousand = Math.floor(n / 1000); n %= 1000;
  if (crore) parts.push(twoDigits(crore) + " Crore");
  if (lakh) parts.push(twoDigits(lakh) + " Lakh");
  if (thousand) parts.push(twoDigits(thousand) + " Thousand");
  if (n) parts.push(threeDigits(n));
  return "Rupees " + parts.join(" ") + " Only";
}

export function formatRs(amount) {
  const n = Number(amount) || 0;
  return "Rs " + n.toLocaleString("en-IN");
}

function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (isNaN(d)) return String(value);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

// payment: { id, receiptNo, date, term, amount, lateFee, mode, utr }
// student: { name, className, rollNo, admissionNo/appNo, fatherName, motherName }
export async function downloadFeeReceiptPdf(payment, student, school) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
  const W = 210;
  const L = 18;          // left margin
  const R = W - 18;      // right margin
  const total = Number(payment.amount) || 0;
  const lateFee = Number(payment.lateFee) || 0;
  const tuition = Math.max(total - lateFee, 0);

  // Page border
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.4);
  doc.roundedRect(10, 10, W - 20, 277, 4, 4, "S");

  // Header: logo circle
  doc.setFillColor(...NAVY);
  doc.circle(L + 11, 32, 11, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "bold");
  doc.setFontSize(17);
  doc.text("A2", L + 11, 34.5, { align: "center" });

  // Header: school name and address
  doc.setTextColor(...NAVY);
  doc.setFont("times", "bold");
  doc.setFontSize(24);
  doc.text(school.name, L + 28, 30);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(...GREY);
  doc.text(school.address, L + 28, 37);
  doc.text("Phone / WhatsApp: " + school.phone, L + 28, 43);

  // Gold divider
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.7);
  doc.line(L, 52, R, 52);

  // Title
  doc.setTextColor(...GREEN);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.text("FEE RECEIPT", W / 2, 63, { align: "center" });

  // Receipt no / date / session
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  doc.setTextColor(...GREY);
  doc.text("Receipt No: " + (payment.receiptNo || "RCPT/" + payment.id), L, 74);
  doc.text("Date: " + formatDate(payment.date), W / 2, 74, { align: "center" });
  doc.text(school.session || "", R, 74, { align: "right" });

  // Compact student box, two columns
  const boxY = 80;
  const boxH = 34;
  doc.setFillColor(...LIGHT);
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.3);
  doc.roundedRect(L, boxY, R - L, boxH, 3, 3, "FD");
  const rows = [
    ["Student Name", student?.name || "-", "Roll Number", String(student?.rollNo ?? "-")],
    ["Class", student?.className || "-", "Admission No.", student?.admissionNo || student?.appNo || "-"],
    ["Father's Name", student?.fatherName || "-", "Mother's Name", student?.motherName || "-"],
  ];
  rows.forEach((row, i) => {
    const y = boxY + 9 + i * 10;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(...GREY);
    doc.text(row[0], L + 6, y);
    doc.text(row[2], L + 92, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(...INK);
    doc.text(String(row[1]), L + 42, y);
    doc.text(String(row[3]), L + 128, y);
  });

  // Payment table
  let y = boxY + boxH + 10;
  doc.setFillColor(...NAVY);
  doc.roundedRect(L, y, R - L, 10, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  doc.text("Particulars", L + 6, y + 7);
  doc.text("Amount", R - 6, y + 7, { align: "right" });
  y += 10;

  const items = [
    ["Tuition Fee - " + (payment.term || ""), tuition],
    ["Late Fee", lateFee],
  ];
  items.forEach(([label, value]) => {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...INK);
    doc.setFontSize(11);
    doc.text(label, L + 6, y + 7);
    doc.setFont("helvetica", "bold");
    doc.text(formatRs(value), R - 6, y + 7, { align: "right" });
    doc.setDrawColor(238, 242, 240);
    doc.setLineWidth(0.3);
    doc.line(L, y + 10, R, y + 10);
    y += 10;
  });

  // Total row
  doc.setFillColor(...TOTAL_BG);
  doc.rect(L, y, R - L, 11, "F");
  doc.setTextColor(...NAVY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Total Amount Paid", L + 6, y + 7.5);
  doc.setTextColor(...GREEN);
  doc.setFontSize(14);
  doc.text(formatRs(total), R - 6, y + 7.5, { align: "right" });
  y += 19;

  // Amount in words + mode + UTR
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...GREY);
  const modeLine = [amountInWords(total), "Mode: " + (payment.mode || "UPI")];
  if (payment.utr) modeLine.push("UTR: " + payment.utr);
  doc.text(modeLine.join("   |   "), L, y);
  y += 34;

  // Received with thanks (left) + small signature (right, no name, no seal)
  doc.setFont("times", "bolditalic");
  doc.setFontSize(12.5);
  doc.setTextColor(...GREEN);
  doc.text("Received with thanks.", L, y + 8);
  doc.setDrawColor(...INK);
  doc.setLineWidth(0.4);
  doc.line(R - 48, y + 8, R, y + 8);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...GREY);
  doc.text("Principal Signature", R, y + 14, { align: "right" });

  // Footer
  doc.setTextColor(...NAVY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text(
    school.name + "  |  " + school.address + "  |  " + school.phone,
    W / 2, 272, { align: "center" }
  );
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...GREY);
  doc.setFontSize(9);
  doc.text("This is a computer-generated receipt. Please keep it safe.", W / 2, 278, { align: "center" });

  const fileName = "Fee-Receipt-" + String(payment.receiptNo || payment.id).replace(/[^\w-]+/g, "-") + ".pdf";
  doc.save(fileName);
}
