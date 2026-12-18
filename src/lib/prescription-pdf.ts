import { formatDate, sectionNames, type Prescription } from "./workspace";

const fontFiles = new Map<string, Promise<string>>();
function fontData(weight: string) {
  if (!fontFiles.has(weight)) fontFiles.set(weight, (async () => {
    const response = await fetch(`/assets/fonts/BDOGrotesk-${weight}.ttf`);
    if (!response.ok) throw new Error("Font could not be loaded");
    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = "";
    for (let index = 0; index < bytes.length; index += 8192) binary += String.fromCharCode(...bytes.subarray(index, index + 8192));
    return btoa(binary);
  })());
  return fontFiles.get(weight)!;
}

export async function exportPrescription(record: Prescription) {
  const { jsPDF } = await import("jspdf");
  const { template: t, doctor: d, patient: p } = record;
  const pdf = new jsPDF({ unit: "mm", format: t.paper });
  const width = pdf.internal.pageSize.getWidth();
  const height = pdf.internal.pageSize.getHeight();
  const margin = t.margin;
  const contentWidth = width - margin * 2;
  let y = margin;
  let font = t.font === "serif" ? "times" : "helvetica";
  if (t.font === "grotesk") {
    try {
      const [regular, bold] = await Promise.all([fontData("Regular"), fontData("DemiBold")]);
      pdf.addFileToVFS("BDO-Regular.ttf", regular); pdf.addFont("BDO-Regular.ttf", "BDO", "normal");
      pdf.addFileToVFS("BDO-Bold.ttf", bold); pdf.addFont("BDO-Bold.ttf", "BDO", "bold");
      font = "BDO";
    } catch { /* Standard PDF fonts keep export available if a local font cannot load. */ }
  }
  const accent = t.accent;
  const footers: (() => void)[] = [];
  pdf.setProperties({ title: `Prescription - ${p.name || "Patient"} - ${record.id}`, author: d.name, subject: "Prescription" });
  function addDecorations() {
    if (t.layout === "hospital") { pdf.setFillColor(accent); pdf.rect(0, 0, width, 4, "F"); }
    if (t.layout === "sidebar") { pdf.setFillColor(accent); pdf.rect(0, 0, 5, height, "F"); }
    if (t.showBorder) { pdf.setDrawColor(accent); pdf.setLineWidth(.25); pdf.rect(5, 5, width - 10, height - 10); }
    if (t.watermark) { pdf.saveGraphicsState(); pdf.setGState(pdf.GState({ opacity: .04 })); pdf.setFont(font, "bold"); pdf.setFontSize(42); pdf.setTextColor("#111111"); pdf.text(t.watermark, width / 2, height / 2, { align: "center", angle: 25 }); pdf.restoreGraphicsState(); }
    const page = pdf.getNumberOfPages();
    footers.push(() => {
      pdf.setPage(page); pdf.setFont(font, "normal"); pdf.setFontSize(7); pdf.setTextColor("#777777");
      pdf.setDrawColor("#dddddd"); pdf.line(margin, height - 20, width - margin, height - 20);
      const lines = pdf.splitTextToSize(t.footer, contentWidth) as string[];
      pdf.text(lines.slice(0, 2), width / 2, height - 15, { align: "center" });
      pdf.text(`${record.id}  |  Page ${page}`, width / 2, height - 7, { align: "center" });
      if (record.demo) pdf.text("SAMPLE - Fictional demonstration content", margin, height - 24);
    });
  }
  function room(needed: number) { if (y + needed > height - 28) { pdf.addPage(); y = margin; addDecorations(); } }
  function text(value: string, size = t.fontSize, bold = false, color = "#222222", indent = 0) {
    pdf.setFont(font, bold ? "bold" : "normal"); pdf.setFontSize(size); pdf.setTextColor(color);
    const lines = pdf.splitTextToSize(value || " ", contentWidth - indent) as string[];
    const lineHeight = size * .48;
    for (const line of lines) { room(lineHeight); pdf.text(line, margin + indent, y); y += lineHeight; }
  }
  function section(title: string) { y += 5; room(14); text(title.toUpperCase(), 8, true, "#777777"); y += 1; }
  addDecorations();
  if (t.showLogo && !d.logo && t.align === "left") {
    const x = width - margin - 16;
    pdf.setFillColor(accent); pdf.roundedRect(x, y - 2, 16, 16, 4, 4, "F");
    pdf.setDrawColor(accent.toLowerCase() === "#ffd80c" ? "#111111" : "#ffffff"); pdf.setLineWidth(.65);
    pdf.line(x + 8, y + 2, x + 8, y + 10); pdf.line(x + 4, y + 6, x + 12, y + 6);
  }
  if (t.showLogo && d.logo) {
    try { const properties = pdf.getImageProperties(d.logo); const logoHeight = Math.min(15, 30 * properties.height / properties.width); pdf.addImage(d.logo, properties.fileType, margin, y, 30, logoHeight); y += logoHeight + 5; } catch { /* Unsupported images do not block exporting the prescription. */ }
  }
  if (t.layout === "hospital") text(d.hospital, 11, true);
  if (t.align === "center") {
    pdf.setFont(font, "bold"); pdf.setFontSize(t.headerSize); pdf.setTextColor("#171717");
    for (const line of pdf.splitTextToSize(d.name, contentWidth) as string[]) { room(t.headerSize * .5); pdf.text(line, width / 2, y, { align: "center" }); y += t.headerSize * .5; }
  } else text(d.name, t.headerSize, true);
  y += 2;
  text(`${d.qualification} | ${d.specialty}`, 10, false, "#666666");
  if (d.registration) text(`Registration: ${d.registration}`, 8, false, "#777777");
  y += 4;
  if (t.layout !== "hospital") text(d.hospital, 10, true);
  text(d.address, 9, false, "#777777");
  text([d.phone, d.email].filter(Boolean).join(" | "), 9, false, "#777777");
  y += 4; pdf.setDrawColor(accent); pdf.setLineWidth(.8); pdf.line(margin, y, width - margin, y); y += 9;
  text(`Patient: ${p.name || "Patient"}`, t.fontSize, true);
  text([p.age && `Age: ${p.age}`, p.gender, t.showPatientId && p.id && `Patient ID: ${p.id}`].filter(Boolean).join(" | "), 9, false, "#666666");
  text(`Date: ${formatDate(record.date)} | ${record.id}`, 9, false, "#666666");
  y += 6; text("Rx", 23, true);
  for (const key of t.sections) {
    if (key === "complaints" && record.complaints) { section(sectionNames[key]); text(record.complaints); }
    if (key === "diagnosis" && record.diagnosis) { section(sectionNames[key]); text(record.diagnosis); }
    if (key === "vitals") { const values = [record.vitals.bp && `BP: ${record.vitals.bp}`, record.vitals.pulse && `Pulse: ${record.vitals.pulse}`, record.vitals.temperature && `Temperature: ${record.vitals.temperature}`, record.vitals.weight && `Weight: ${record.vitals.weight}`].filter(Boolean); if (values.length) { section(sectionNames[key]); text(values.join(" | ")); } }
    if (key === "medicines" && record.medicines.some(m => m.name)) {
      section(sectionNames[key]);
      const columnX = [margin, margin + contentWidth * .42, margin + contentWidth * .6, margin + contentWidth * .82];
      const columnWidth = [contentWidth * .42, contentWidth * .18, contentWidth * .22, contentWidth * .18];
      function tableHeader() { pdf.setFont(font, "normal"); pdf.setFontSize(t.fontSize - 1); pdf.setTextColor("#555555"); ["Medication", "Dose", "Frequency", "Duration"].forEach((value, i) => pdf.text(value, columnX[i], y)); y += 3; pdf.setDrawColor(accent); pdf.setLineWidth(.4); pdf.line(margin, y, width - margin, y); y += 6; }
      room(18); tableHeader();
      for (const [index, med] of record.medicines.filter(m => m.name).entries()) {
        pdf.setFont(font, "normal"); pdf.setFontSize(t.fontSize);
        const cells = [`${index + 1}. ${med.name}`, med.dose || "-", med.frequency || "-", med.duration || "-"].map((value, i) => pdf.splitTextToSize(value, columnWidth[i] - 2) as string[]);
        const lineHeight = t.fontSize * .48;
        const count = Math.max(...cells.map(lines => lines.length));
        if (y + Math.min(count * lineHeight + 5, 25) > height - 28) { room(25); tableHeader(); }
        for (let line = 0; line < count; line++) {
          if (y + lineHeight > height - 28) { room(lineHeight); tableHeader(); }
          pdf.setFont(font, "normal"); pdf.setFontSize(t.fontSize); pdf.setTextColor("#222222");
          cells.forEach((lines, i) => { if (lines[line]) pdf.text(lines[line], columnX[i], y); }); y += lineHeight;
        }
        if (med.instruction) text(med.instruction, t.fontSize - 2, false, "#777777");
        y += 2; pdf.setDrawColor("#e6e6e6"); pdf.setLineWidth(.2); pdf.line(margin, y, width - margin, y); y += 6;
      }
    }
    if (key === "advice" && (record.advice || record.followUp)) { section(sectionNames[key]); if (record.advice) text(record.advice); if (record.followUp) { y += 3; text(`Follow-up: ${formatDate(record.followUp)}`, t.fontSize, true); } }
  }
  if (t.showSignature) { y += 16; room(25); const center = width - margin - 25; pdf.setFont("times", "italic"); pdf.setFontSize(13); pdf.setTextColor("#222222"); const lines = pdf.splitTextToSize(d.signature || d.name, 50) as string[]; for (const line of lines) { room(6); pdf.text(line, center, y, { align: "center" }); y += 6; } pdf.setDrawColor("#cccccc"); pdf.setLineWidth(.2); pdf.line(center - 25, y, center + 25, y); y += 5; pdf.setFont(font, "normal"); pdf.setFontSize(8); pdf.setTextColor("#777777"); pdf.text("Doctor's signature", center, y, { align: "center" }); }
  footers.forEach(draw => draw());
  pdf.save(`${record.id}-${(p.name || "patient").replace(/[^a-zA-Z0-9-]/g, "-")}.pdf`);
}
