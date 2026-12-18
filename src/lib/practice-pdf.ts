import { moduleSpecs, invoiceItems, invoicePayments, invoiceTotals, money, type ModuleKey, type PracticeRecord } from "./practice";
import { formatDate, type DoctorProfile, type Patient } from "./workspace";

export async function exportPracticePdf(module: ModuleKey, record: PracticeRecord, doctor: DoctorProfile, patient?: Patient) {
  doctor = record.doctor || doctor;
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" }); const margin = 18; const width = 174; let y = 23;
  function text(value: string, size = 11, bold = false) {
    pdf.setFont("helvetica", bold ? "bold" : "normal"); pdf.setFontSize(size); pdf.setTextColor("#222222");
    const lines = pdf.splitTextToSize(value || " ", width) as string[];
    for (const line of lines) { if (y > 270) { pdf.addPage(); y = 23; } pdf.text(line, margin, y); y += size * .48; }
  }
  text(doctor.hospital, 20, true); y += 3; text(doctor.name, 12); text(doctor.address, 9); text([doctor.phone, doctor.email].filter(Boolean).join(" | "), 9);
  y += 5; pdf.setDrawColor("#ffd80c"); pdf.setLineWidth(1); pdf.line(margin, y, 192, y); y += 11;
  text(record.title, 18, true); y += 3; text(`${moduleSpecs[module].eyebrow} | ${formatDate(record.date)} | ${record.status}`, 9);
  if (patient) { y += 5; text(`Patient: ${patient.name} | ID ${patient.id}`, 11, true); }
  y += 8;
  if (module === "billing") {
    for (const item of invoiceItems(record)) { text(`${item.description} | ${item.quantity} x ${money(item.rate, record.data.currency)} = ${money(item.quantity * item.rate, record.data.currency)}`); y += 3; }
    const totals = invoiceTotals(record); y += 4;
    for (const key of ["subtotal", "discount", "tax", "total", "paid", "due"] as const) text(`${key[0].toUpperCase() + key.slice(1)}: ${money(totals[key], record.data.currency)}`, key === "total" || key === "due" ? 13 : 11, key === "total" || key === "due");
    if (invoicePayments(record).length) { y += 5; text("Recorded payments", 10, true); for (const payment of invoicePayments(record)) text(`${formatDate(payment.at)} | ${payment.method} | ${money(payment.amount, record.data.currency)}`, 9); }
    y += 6;
  }
  for (const field of moduleSpecs[module].fields) if (!field.private && record.data[field.key] && !(module === "billing" && ["tax", "discount", "currency"].includes(field.key))) { text(field.label.toUpperCase(), 8, true); y += 1; text(record.data[field.key]); y += 5; }
  if (record.attachment) { text(`Attachment: ${record.attachment.name}`, 9); y += 5; }
  if (record.shared) text("Shared to this patient's local demo profile.", 8);
  if (module === "billing") text("Local demonstration ledger. No payment was processed.", 8);
  for (let i = 1; i <= pdf.getNumberOfPages(); i++) { pdf.setPage(i); pdf.setFontSize(8); pdf.setTextColor("#888888"); pdf.text(`Prescribe | ${record.id} | Page ${i}`, 105, 287, { align: "center" }); }
  pdf.save(`${module}-${record.id.replace(/[^\w-]/g, "")}.pdf`);
}
