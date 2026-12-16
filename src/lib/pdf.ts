import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { COMPANY_INFO, HOW_WE_BUILD_STEPS, SERVICES_LIST } from "@/lib/company";
import type { SeedProject } from "@/lib/seed-data";

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars) {
      if (current) lines.push(current.trim());
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  }
  if (current) lines.push(current.trim());
  return lines;
}

export async function generateCompanyBrochurePdf(): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const navy = rgb(0.043, 0.118, 0.212);
  const gold = rgb(0.961, 0.62, 0.043);
  const slate = rgb(0.28, 0.34, 0.42);
  const white = rgb(1, 1, 1);

  // Header Banner
  page.drawRectangle({ x: 0, y: 720, width: 595.28, height: 121.89, color: navy });
  page.drawRectangle({ x: 0, y: 714, width: 595.28, height: 6, color: gold });

  page.drawText(COMPANY_INFO.name.toUpperCase(), {
    x: 42,
    y: 786,
    size: 20,
    font: fontBold,
    color: white,
  });
  page.drawText(`${COMPANY_INFO.tagline}  |  ${COMPANY_INFO.establishedBadge}`, {
    x: 42,
    y: 760,
    size: 10.5,
    font: fontBold,
    color: gold,
  });
  page.drawText(`${COMPANY_INFO.address}  |  ${COMPANY_INFO.phone}`, {
    x: 42,
    y: 738,
    size: 9.5,
    font: fontRegular,
    color: rgb(0.82, 0.86, 0.92),
  });

  let y = 684;

  // Profile summary
  page.drawText("CORPORATE PROFILE & ENGINEERING CAPABILITIES", {
    x: 42,
    y,
    size: 13,
    font: fontBold,
    color: navy,
  });
  y -= 20;

  const introLines = wrapText(
    "Headquartered in Solapur, Surbhi Constructions Pvt. Ltd. delivers turnkey residential villas, Grade-A commercial complexes, industrial PEB warehouses, and structural civil engineering across Maharashtra with itemized fixed-price BOQs and a 5-year structural warranty.",
    86
  );
  for (const line of introLines) {
    page.drawText(line, { x: 42, y, size: 10, font: fontRegular, color: slate });
    y -= 15;
  }

  y -= 16;
  page.drawText("SPECIALIZED CONSTRUCTION SERVICES", {
    x: 42,
    y,
    size: 12,
    font: fontBold,
    color: navy,
  });
  y -= 18;

  for (const svc of SERVICES_LIST) {
    page.drawText(`${svc.number}. ${svc.title}`, {
      x: 46,
      y,
      size: 10,
      font: fontBold,
      color: navy,
    });
    y -= 14;
    const descLines = wrapText(svc.description, 88);
    for (const line of descLines.slice(0, 2)) {
      page.drawText(line, { x: 58, y, size: 9, font: fontRegular, color: slate });
      y -= 13;
    }
    y -= 6;
  }

  y -= 10;
  page.drawText("5-STEP EXECUTION LIFECYCLE", {
    x: 42,
    y,
    size: 12,
    font: fontBold,
    color: navy,
  });
  y -= 18;

  for (const step of HOW_WE_BUILD_STEPS) {
    page.drawText(`Step ${step.step}: ${step.title} — ${step.deliverable}`, {
      x: 46,
      y,
      size: 9.5,
      font: fontBold,
      color: slate,
    });
    y -= 15;
  }

  // Footer
  page.drawRectangle({ x: 0, y: 0, width: 595.28, height: 48, color: navy });
  page.drawText(
    `Email: ${COMPANY_INFO.email}   |   Instagram: ${COMPANY_INFO.instagramHandle}   |   Call: ${COMPANY_INFO.phone}`,
    {
      x: 42,
      y: 20,
      size: 9,
      font: fontRegular,
      color: white,
    }
  );

  return pdfDoc.save();
}

export async function generateProjectBrochurePdf(
  project: Pick<
    SeedProject,
    | "projectCode"
    | "title"
    | "category"
    | "subcategory"
    | "status"
    | "location"
    | "areaSqFt"
    | "duration"
    | "deliveryLabel"
    | "clientName"
    | "consultants"
    | "summary"
    | "description"
    | "highlights"
    | "specs"
  >
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const navy = rgb(0.043, 0.118, 0.212);
  const gold = rgb(0.961, 0.62, 0.043);
  const slate = rgb(0.28, 0.34, 0.42);
  const white = rgb(1, 1, 1);

  page.drawRectangle({ x: 0, y: 710, width: 595.28, height: 131.89, color: navy });
  page.drawRectangle({ x: 0, y: 704, width: 595.28, height: 6, color: gold });

  page.drawText(`${COMPANY_INFO.name.toUpperCase()}  •  PROJECT DOSSIER`, {
    x: 42,
    y: 798,
    size: 10,
    font: fontBold,
    color: gold,
  });

  const titleLines = wrapText(project.title, 48);
  let headerY = 772;
  for (const line of titleLines.slice(0, 2)) {
    page.drawText(line, {
      x: 42,
      y: headerY,
      size: 18,
      font: fontBold,
      color: white,
    });
    headerY -= 22;
  }

  page.drawText(
    `Code: ${project.projectCode}  |  ${project.category}  |  ${project.status} (${project.deliveryLabel})`,
    {
      x: 42,
      y: 722,
      size: 9.5,
      font: fontRegular,
      color: rgb(0.84, 0.88, 0.94),
    }
  );

  let y = 668;
  page.drawText("EXECUTIVE OVERVIEW", {
    x: 42,
    y,
    size: 12,
    font: fontBold,
    color: navy,
  });
  y -= 18;

  for (const line of wrapText(project.description || project.summary, 86)) {
    page.drawText(line, { x: 42, y, size: 10, font: fontRegular, color: slate });
    y -= 15;
  }

  y -= 18;
  page.drawText("TECHNICAL SPECIFICATIONS", {
    x: 42,
    y,
    size: 12,
    font: fontBold,
    color: navy,
  });
  y -= 18;

  const baseSpecs = [
    { label: "Location", value: project.location },
    { label: "Built-Up Area", value: `${project.areaSqFt.toLocaleString("en-IN")} Sq.Ft.` },
    { label: "Duration", value: project.duration },
    { label: "Client", value: project.clientName },
    { label: "Consultants", value: project.consultants },
    ...project.specs,
  ];

  const seen = new Set<string>();
  for (const spec of baseSpecs) {
    if (seen.has(spec.label.toLowerCase())) continue;
    seen.add(spec.label.toLowerCase());
    page.drawText(`${spec.label}:`, {
      x: 46,
      y,
      size: 10,
      font: fontBold,
      color: navy,
    });
    page.drawText(spec.value, {
      x: 185,
      y,
      size: 10,
      font: fontRegular,
      color: slate,
    });
    y -= 17;
  }

  if (project.highlights.length > 0) {
    y -= 14;
    page.drawText("ARCHITECTURAL & STRUCTURAL HIGHLIGHTS", {
      x: 42,
      y,
      size: 12,
      font: fontBold,
      color: navy,
    });
    y -= 18;
    for (const h of project.highlights) {
      for (const line of wrapText(`• ${h}`, 84)) {
        page.drawText(line, {
          x: 46,
          y,
          size: 9.8,
          font: fontRegular,
          color: slate,
        });
        y -= 15;
      }
      y -= 3;
    }
  }

  page.drawRectangle({ x: 0, y: 0, width: 595.28, height: 50, color: navy });
  page.drawText(
    `${COMPANY_INFO.name}  |  ${COMPANY_INFO.shortAddress}  |  ${COMPANY_INFO.phone}`,
    {
      x: 42,
      y: 21,
      size: 9,
      font: fontRegular,
      color: white,
    }
  );

  return pdfDoc.save();
}
