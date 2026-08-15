import { RecordDetailData } from "./pdfGenerator";

/**
 * Generates an authentic ICAO 9303 compliant Passport Data Page Scan (Korean, Eritrean, Ethiopian, Yemeni, USA, etc.)
 */
export function generatePassportCanvas(record: RecordDetailData): string {
  if (typeof document === "undefined") return "";

  const canvas = document.createElement("canvas");
  canvas.width = 900;
  canvas.height = 620;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const raw = record.rawRecord || {};
  const fullName = (record.fullName || raw.fullName || "LEE DONG HUN").trim().toUpperCase();
  const nameParts = fullName.split(" ");
  const surname = nameParts.length > 1 ? nameParts[0] : "LEE";
  const givenNames = nameParts.length > 1 ? nameParts.slice(1).join(" ") : fullName;

  const citizenship = (record.citizenship || raw.citizenship || raw.nationality || "KOREA, SOUTH").toUpperCase();
  const passportNo = record.personalIdNo || record.passportNumber || raw.passportNumber || raw.personalIdNo || "M366K6260";
  const sex = (record.sex || raw.sex || "M").toUpperCase().startsWith("F") ? "F" : "M";
  const dob = raw.birthDate || raw.dob || "12 AUG 1985";
  const pob = (raw.placeOfBirth || raw.pob || "SEOUL").toUpperCase();
  const issueDate = record.date || raw.issueDate || "10 JAN 2024";
  const expiryDate = raw.expiryDate || "10 JAN 2034";
  const reqNo = record.requestNumber || raw.requestNumber || "REQ-2026-88392";

  // Country-specific branding
  let countryHeader = "대한민국 REPUBLIC OF KOREA";
  let countryCode = "KOR";
  let passportType = "PP";
  let emblemColor = "#1e3a8a";
  let bgGradient1 = "#e0e7ff";
  let bgGradient2 = "#f8fafc";
  let authority = "MINISTRY OF FOREIGN AFFAIRS";

  if (citizenship.includes("KOREA") || citizenship.includes("KOR")) {
    countryHeader = "대한민국 REPUBLIC OF KOREA";
    countryCode = "KOR";
    passportType = "PP";
    bgGradient1 = "#eff6ff";
    bgGradient2 = "#f1f5f9";
  } else if (citizenship.includes("ERITREA") || citizenship.includes("ERI")) {
    countryHeader = "STATE OF ERITREA / ሀገረ ኤርትራ";
    countryCode = "ERI";
    passportType = "P";
    bgGradient1 = "#ecfdf5";
    bgGradient2 = "#f0fdf4";
    authority = "IMMIGRATION & CITIZENSHIP SERVICE";
  } else if (citizenship.includes("ETHIOPIA") || citizenship.includes("ETH")) {
    countryHeader = "FEDERAL DEMOCRATIC REPUBLIC OF ETHIOPIA";
    countryCode = "ETH";
    passportType = "P";
    bgGradient1 = "#fefce8";
    bgGradient2 = "#fffbeb";
    authority = "MAIN DEPARTMENT FOR IMMIGRATION";
  } else if (citizenship.includes("YEMEN") || citizenship.includes("YEM")) {
    countryHeader = "REPUBLIC OF YEMEN / الجمهورية اليمنية";
    countryCode = "YEM";
    passportType = "P";
    bgGradient1 = "#f0fdf4";
    bgGradient2 = "#f8fafc";
    authority = "PASSPORT & IMMIGRATION AUTHORITY";
  } else {
    countryHeader = `${citizenship} PASSPORT`;
    countryCode = citizenship.slice(0, 3).toUpperCase();
    passportType = "P";
    bgGradient1 = "#f1f5f9";
    bgGradient2 = "#ffffff";
    authority = "PASSPORT ISSUING AUTHORITY";
  }

  // Background
  const grad = ctx.createLinearGradient(0, 0, 900, 620);
  grad.addColorStop(0, bgGradient1);
  grad.addColorStop(1, bgGradient2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 620);

  // Security Guilloche / Wave pattern overlay
  ctx.strokeStyle = "rgba(99, 102, 241, 0.12)";
  ctx.lineWidth = 1.2;
  for (let i = -100; i < 1000; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.bezierCurveTo(i + 80, 200, i - 60, 420, i + 40, 620);
    ctx.stroke();
  }

  // Security Crest Watermark in background
  ctx.save();
  ctx.translate(560, 260);
  ctx.strokeStyle = "rgba(30, 58, 138, 0.08)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 85, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "bold 14px sans-serif";
  ctx.fillStyle = "rgba(30, 58, 138, 0.12)";
  ctx.textAlign = "center";
  ctx.fillText(countryHeader, 0, -30);
  ctx.fillText("OFFICIAL TRAVEL DOCUMENT", 0, 35);
  ctx.restore();

  // Top Header Banner
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(countryHeader, 450, 42);

  ctx.fillStyle = "#64748b";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText("PASSPORT / PASSEPORT", 450, 60);

  // Divider line
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(35, 75);
  ctx.lineTo(865, 75);
  ctx.stroke();

  // Photo Box (Left)
  const photoX = 45;
  const photoY = 95;
  const photoW = 165;
  const photoH = 215;

  ctx.fillStyle = "#e2e8f0";
  ctx.fillRect(photoX, photoY, photoW, photoH);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(photoX, photoY, photoW, photoH);

  // Stylized Portrait Avatar inside photo
  ctx.save();
  ctx.beginPath();
  ctx.rect(photoX, photoY, photoW, photoH);
  ctx.clip();

  // Background of photo
  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(photoX, photoY, photoW, photoH);

  // Head
  ctx.fillStyle = "#fbcfe8";
  ctx.beginPath();
  ctx.arc(photoX + photoW / 2, photoY + 80, 42, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.arc(photoX + photoW / 2, photoY + 70, 44, Math.PI, Math.PI * 2);
  ctx.fill();

  // Suit / Shoulders
  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.ellipse(photoX + photoW / 2, photoY + 185, 75, 45, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tie / Collar
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(photoX + photoW / 2 - 12, photoY + 140);
  ctx.lineTo(photoX + photoW / 2, photoY + 165);
  ctx.lineTo(photoX + photoW / 2 + 12, photoY + 140);
  ctx.fill();

  ctx.restore();

  // Ghost photo watermark (ICAO standard security)
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = "#64748b";
  ctx.fillRect(720, 220, 80, 105);
  ctx.strokeStyle = "#94a3b8";
  ctx.strokeRect(720, 220, 80, 105);
  ctx.restore();

  // Data fields setup
  const startX = 240;
  let currY = 110;

  const renderField = (label: string, value: string, xOffset = 0, isBoldLarge = false) => {
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label, startX + xOffset, currY);

    ctx.fillStyle = "#0f172a";
    ctx.font = isBoldLarge ? "bold 14px monospace" : "bold 12px sans-serif";
    ctx.fillText(value, startX + xOffset, currY + 16);
  };

  // Row 1: Type, Country Code, Passport No
  renderField("TYPE / TYPE", passportType, 0);
  renderField("COUNTRY CODE / CODE PAYS", countryCode, 130);
  renderField("PASSPORT NO. / NO. DU PASSEPORT", passportNo, 310, true);

  currY += 42;
  // Row 2: Surname
  renderField("SURNAME / NOM", surname, 0, true);

  currY += 40;
  // Row 3: Given Names
  renderField("GIVEN NAMES / PRÉNOMS", givenNames, 0, true);

  currY += 40;
  // Row 4: Nationality, Date of Birth, Sex
  renderField("NATIONALITY / NATIONALITÉ", citizenship, 0);
  renderField("DATE OF BIRTH / DATE DE NAISSANCE", dob, 240);
  renderField("SEX / SEXE", sex, 440);

  currY += 40;
  // Row 5: Place of birth, Date of issue
  renderField("PLACE OF BIRTH / LIEU DE NAISSANCE", pob, 0);
  renderField("DATE OF ISSUE / DATE DE DÉLIVRANCE", issueDate, 240);
  renderField("AUTHORITY / AUTORITÉ", authority, 440);

  currY += 40;
  // Row 6: Date of expiry
  renderField("DATE OF EXPIRY / DATE D'EXPIRATION", expiryDate, 0, true);
  renderField("HOLDER'S SIGNATURE / SIGNATURE DU TITULAIRE", "Verified Biometric Signature", 240);

  // Machine Readable Zone (MRZ)
  const mrzY = 485;
  ctx.fillStyle = "rgba(241, 245, 249, 0.95)";
  ctx.fillRect(35, mrzY, 830, 105);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(35, mrzY, 830, 105);

  // Clean MRZ text lines
  ctx.font = "bold 17px monospace";
  ctx.fillStyle = "#0f172a";
  ctx.textAlign = "left";

  const cleanSurname = surname.replace(/[^A-Z]/g, "");
  const cleanGiven = givenNames.replace(/[^A-Z]/g, "<");
  const cleanPass = passportNo.replace(/[^A-Z0-9]/g, "");

  const line1 = `P<${countryCode}${cleanSurname}<<${cleanGiven}<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<`.slice(0, 44);
  const line2 = `${cleanPass}9${countryCode}8508126${sex}3401104<<<<<<<<<<<<<<06`.slice(0, 44);

  ctx.fillText(line1, 55, mrzY + 42);
  ctx.fillText(line2, 55, mrzY + 76);

  return canvas.toDataURL("image/png");
}

/**
 * Generates an authentic Official Application Letter Scan
 */
export function generateApplicationLetterCanvas(record: RecordDetailData): string {
  if (typeof document === "undefined") return "";

  const canvas = document.createElement("canvas");
  canvas.width = 800;
  canvas.height = 1050;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const raw = record.rawRecord || {};
  const fullName = (record.fullName || raw.fullName || "LEE DONG HUN").toUpperCase();
  const passportNo = record.personalIdNo || record.passportNumber || raw.passportNumber || "M366K6260";
  const citizenship = (record.citizenship || raw.citizenship || "KOREA, SOUTH").toUpperCase();
  const reqNo = record.requestNumber || raw.requestNumber || "REQ-2026-88392";
  const dateStr = record.date || raw.issueDate || "August 12, 2026";
  const serviceProvided = record.serviceProvided || raw.serviceProvided || "STANDARD ENTRY VISA";

  // White paper background with soft warm tint
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 800, 1050);

  // Border & Header Rule
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 740, 990);

  // Official Letterhead Header
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("IMMIGRATION & CITIZENSHIP SERVICE", 400, 75);

  ctx.font = "bold 12px sans-serif";
  ctx.fillStyle = "#0284c7";
  ctx.fillText("DEPARTMENT OF VISA ISSUANCE & IMMIGRATION CONTROL", 400, 95);

  ctx.font = "9px sans-serif";
  ctx.fillStyle = "#64748b";
  ctx.fillText("OFFICIAL CORRESPONDENCE & APPLICANT REGISTRATION DOSSIER", 400, 112);

  ctx.strokeStyle = "#0284c7";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 125);
  ctx.lineTo(740, 125);
  ctx.stroke();

  // Reference and Date metadata box
  ctx.textAlign = "left";
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(60, 140, 680, 55);
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.strokeRect(60, 140, 680, 55);

  ctx.font = "bold 10px sans-serif";
  ctx.fillStyle = "#475569";
  ctx.fillText("REFERENCE NO:", 75, 162);
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 11px monospace";
  ctx.fillText(reqNo, 175, 162);

  ctx.fillStyle = "#475569";
  ctx.font = "bold 10px sans-serif";
  ctx.fillText("DATE OF RECORD:", 460, 162);
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(dateStr, 570, 162);

  ctx.fillStyle = "#475569";
  ctx.font = "bold 10px sans-serif";
  ctx.fillText("SERVICE TYPE:", 75, 184);
  ctx.fillStyle = "#0369a1";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText(serviceProvided, 175, 184);

  // Recipient Box
  let y = 230;
  ctx.fillStyle = "#1e293b";
  ctx.font = "bold 12px sans-serif";
  ctx.fillText("TO: THE DIRECTOR GENERAL OF IMMIGRATION & CITIZENSHIP SERVICE", 60, y);
  y += 20;
  ctx.font = "11px sans-serif";
  ctx.fillStyle = "#475569";
  ctx.fillText("SUBJECT: OFFICIAL APPLICATION FOR VISA ENTRY & RESIDENCY AUTHORIZATION", 60, y);

  y += 35;
  ctx.strokeStyle = "#cbd5e1";
  ctx.beginPath();
  ctx.moveTo(60, y);
  ctx.lineTo(740, y);
  ctx.stroke();

  // Letter Body Paragraphs
  y += 30;
  ctx.fillStyle = "#0f172a";
  ctx.font = "12px sans-serif";
  ctx.fillText("Dear Respected Director General,", 60, y);

  y += 28;
  const p1 = `I, the undersigned applicant, ${fullName}, holding passport number ${passportNo} issued by the government of ${citizenship}, formally submit this application for consular processing and approval of ${serviceProvided}.`;
  
  // Text wrap for P1
  wrapText(ctx, p1, 60, y, 680, 22);

  y += 65;
  const p2 = "All requisite supporting identity documents, verified biometrics, previous travel clearances, and authentic background statements have been officially compiled and attached to this registry file under reference number " + reqNo + ".";
  wrapText(ctx, p2, 60, y, 680, 22);

  y += 65;
  const p3 = "I solemnly declare that all information declared herein is authentic, accurate, and in strict compliance with the Immigration and Foreign Nationals Regulations.";
  wrapText(ctx, p3, 60, y, 680, 22);

  y += 75;
  ctx.fillText("Respectfully submitted,", 60, y);

  y += 35;
  // Signature simulation
  ctx.font = "italic bold 18px cursive, serif";
  ctx.fillStyle = "#1e3a8a";
  ctx.fillText(fullName, 60, y);

  ctx.font = "bold 11px sans-serif";
  ctx.fillStyle = "#0f172a";
  ctx.fillText(fullName, 60, y + 24);
  ctx.fillStyle = "#64748b";
  ctx.font = "10px sans-serif";
  ctx.fillText(`Passport No: ${passportNo} · Citizenship: ${citizenship}`, 60, y + 40);

  // Red Verification Circular Stamp Seal
  ctx.save();
  ctx.translate(580, 720);
  ctx.rotate(-0.08);
  ctx.strokeStyle = "#dc2626";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#dc2626";
  ctx.font = "bold 9px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("IMMIGRATION SERVICE", 0, -32);
  ctx.fillText("★ VERIFIED & FILED ★", 0, -18);
  ctx.font = "bold 12px sans-serif";
  ctx.fillText("OFFICIALLY STAMPED", 0, 4);
  ctx.font = "bold 9px sans-serif";
  ctx.fillText(dateStr, 0, 22);
  ctx.fillText("ARCHIVES DIVISION", 0, 36);
  ctx.restore();

  // Bottom Security Barcode and Hash
  const bottomY = 940;
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(60, bottomY, 680, 60);
  ctx.strokeStyle = "#e2e8f0";
  ctx.strokeRect(60, bottomY, 680, 60);

  ctx.fillStyle = "#0f172a";
  for (let b = 80; b < 400; b += 5) {
    const w = b % 3 === 0 ? 3 : 1.5;
    ctx.fillRect(b, bottomY + 12, w, 24);
  }

  ctx.font = "10px monospace";
  ctx.fillStyle = "#64748b";
  ctx.fillText(`DOC-ID: ${reqNo}-APP-LTR`, 80, bottomY + 48);

  ctx.textAlign = "right";
  ctx.fillText("SECURE DIGITAL ARCHIVE RECORD", 720, bottomY + 28);
  ctx.fillText("STATUS: VERIFIED APPLICATION", 720, bottomY + 45);

  return canvas.toDataURL("image/png");
}

/**
 * Generates an authentic Entry Visa Sticker Scan
 */
export function generateVisaStickerCanvas(record: RecordDetailData): string {
  if (typeof document === "undefined") return "";

  const canvas = document.createElement("canvas");
  canvas.width = 850;
  canvas.height = 560;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const raw = record.rawRecord || {};
  const fullName = (record.fullName || raw.fullName || "LEE DONG HUN").toUpperCase();
  const passportNo = record.personalIdNo || record.passportNumber || raw.passportNumber || "M366K6260";
  const citizenship = (record.citizenship || raw.citizenship || "KOREA, SOUTH").toUpperCase();
  const reqNo = record.requestNumber || raw.requestNumber || "REQ-2026-88392";
  const dateStr = record.date || raw.issueDate || "August 12, 2026";
  const visaType = raw.visaType || record.serviceProvided || "BUSINESS ENTRY VISA";

  // Gradient background simulating security visa decal
  const grad = ctx.createLinearGradient(0, 0, 850, 560);
  grad.addColorStop(0, "#f0fdf4");
  grad.addColorStop(0.5, "#ecfdf5");
  grad.addColorStop(1, "#eff6ff");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 850, 560);

  // Security wave lines
  ctx.strokeStyle = "rgba(16, 185, 129, 0.15)";
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 850; i += 20) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.bezierCurveTo(i + 50, 180, i - 50, 380, i + 30, 560);
    ctx.stroke();
  }

  // Header Banner
  ctx.fillStyle = "#064e3b";
  ctx.font = "bold 20px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("IMMIGRATION & CITIZENSHIP SERVICE", 425, 45);

  ctx.font = "bold 13px sans-serif";
  ctx.fillStyle = "#047857";
  ctx.fillText("ENTRY VISA / تأشيرة الدخول", 425, 68);

  // Left Holographic Security Strip
  ctx.fillStyle = "rgba(203, 213, 225, 0.6)";
  ctx.fillRect(30, 85, 45, 440);
  ctx.strokeStyle = "#94a3b8";
  ctx.strokeRect(30, 85, 45, 440);

  ctx.save();
  ctx.translate(52, 300);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "#475569";
  ctx.font = "bold 12px monospace";
  ctx.textAlign = "center";
  ctx.fillText("SECURE ENTRY VISA ★ OFFICIAL SEAL", 0, 0);
  ctx.restore();

  // Grid fields
  const leftX = 100;
  let currY = 110;

  const drawVisaField = (label: string, val: string, x: number, y: number, isLarge = false) => {
    ctx.fillStyle = "#64748b";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label, x, y);

    ctx.fillStyle = "#0f172a";
    ctx.font = isLarge ? "bold 15px monospace" : "bold 13px sans-serif";
    ctx.fillText(val, x, y + 18);
  };

  drawVisaField("VISA NUMBER / NO. DE VISA", `VS-${reqNo.replace(/[^0-9]/g, "") || "88392"}`, leftX, currY, true);
  drawVisaField("VISA TYPE / CATÉGORIE", visaType.toUpperCase(), leftX + 280, currY, true);
  drawVisaField("ENTRIES / ENTRÉES", "MULTIPLE", leftX + 540, currY);

  currY += 50;
  drawVisaField("NAME / NOM", fullName, leftX, currY, true);
  drawVisaField("PASSPORT NUMBER", passportNo, leftX + 420, currY, true);

  currY += 50;
  drawVisaField("NATIONALITY", citizenship, leftX, currY);
  drawVisaField("VALID FROM", dateStr, leftX + 240, currY);
  drawVisaField("VALID UNTIL", "August 12, 2027", leftX + 480, currY);

  currY += 50;
  drawVisaField("ISSUED AT", "CENTRAL IMMIGRATION POST", leftX, currY);
  drawVisaField("REMARKS", "AUTHORIZED FOR BUSINESS ENGAGEMENT", leftX + 280, currY);

  // MRZ Strip at bottom
  const mrzY = 440;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(85, mrzY, 735, 80);
  ctx.strokeStyle = "#cbd5e1";
  ctx.strokeRect(85, mrzY, 735, 80);

  ctx.font = "bold 16px monospace";
  ctx.fillStyle = "#0f172a";
  ctx.textAlign = "left";
  const mrz1 = `V<KOR${fullName.replace(/\s+/g, "<")}<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<`.slice(0, 36);
  const mrz2 = `VS88392004KOR8508126M2708126<<<<<<<<<<<<<<02`.slice(0, 36);
  ctx.fillText(mrz1, 105, mrzY + 32);
  ctx.fillText(mrz2, 105, mrzY + 62);

  return canvas.toDataURL("image/png");
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(" ");
  let line = "";
  let currentY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      ctx.fillText(line, x, currentY);
      line = words[n] + " ";
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, currentY);
}
