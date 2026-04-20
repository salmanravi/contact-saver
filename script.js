const platformConfigs = {
  shopee: {
    label: "Shopee",
    fields: [
      { key: "username", label: "Username", repeatSingle: false, sample: "salmanravi\ntokosalman\nsalmanstore" },
      { key: "kategori", label: "Kategori", repeatSingle: true, sample: "FASHION\nHOMELIVING\nFMCG" },
      { key: "affiliateId", label: "ID Affiliate", repeatSingle: true, sample: "11377330205\n11399980337\n11311340145" },
      { key: "namaCm", label: "Nama CM", repeatSingle: true, sample: "SALMAN" }
    ]
  },
  tiktok: {
    label: "TikTok",
    fields: [
      { key: "username", label: "Username", repeatSingle: false, sample: "salmanravi\ntokosalman\nsalmanstore" },
      { key: "program", label: "Program", repeatSingle: true, sample: "COMMUNITY\nREGULER\nTOP" },
      { key: "kategori", label: "Kategori", repeatSingle: true, sample: "FASHION\nHOMELIVING\nFMCG" },
      { key: "namaCm", label: "Nama CM", repeatSingle: true, sample: "SALMAN" }
    ]
  },
  youtube: {
    label: "YouTube",
    fields: [
      { key: "username", label: "Username", repeatSingle: false, sample: "salmanravi\ntokosalman\nsalmanstore" },
      { key: "ucId", label: "UC ID", repeatSingle: true, sample: "UC1234567890A\nUC1234567890B\nUC1234567890C" },
      { key: "namaCm", label: "Nama CM", repeatSingle: true, sample: "SALMAN" }
    ]
  }
};

const phoneField = { key: "phone", label: "Nomor HP", repeatSingle: false, sample: "62895331369479\n6289603970737\n+628111223344" };

const fieldContainer = document.getElementById("fieldContainer");
const platformButtons = document.querySelectorAll("[data-platform]");
const nameSeparatorInput = document.getElementById("nameSeparator");
const previewBtn = document.getElementById("previewBtn");
const downloadBtn = document.getElementById("downloadBtn");
const filenameInput = document.getElementById("filename");
const previewBody = document.getElementById("previewBody");
const message = document.getElementById("message");
const totalValid = document.getElementById("totalValid");
const totalInvalid = document.getElementById("totalInvalid");
const nameFormatPreview = document.getElementById("nameFormatPreview");
const platformHint = document.getElementById("platformHint");

let currentPlatform = "shopee";

function normalizePhone(phone) {
  const cleaned = phone.replace(/[^\d+]/g, "");

  if (!cleaned) {
    return "";
  }

  if (cleaned.startsWith("+")) {
    return cleaned;
  }

  if (cleaned.startsWith("0")) {
    return `+62${cleaned.slice(1)}`;
  }

  if (cleaned.startsWith("62")) {
    return `+${cleaned}`;
  }

  return `+${cleaned}`;
}

function escapeVcfText(value) {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function buildStructuredName(name) {
  const trimmed = name.trim();
  const safeName = escapeVcfText(trimmed);

  return {
    formatted: safeName,
    structured: `${safeName};;;;`
  };
}

function getNameSeparator() {
  return nameSeparatorInput.value;
}

function getActiveFields() {
  return [...platformConfigs[currentPlatform].fields, phoneField];
}

function buildNameParts(record) {
  return platformConfigs[currentPlatform].fields.map((field) => record[field.key] || "");
}

function updateNameFormatPreview() {
  const labels = platformConfigs[currentPlatform].fields.map((field) => field.label);
  nameFormatPreview.textContent = labels.join(getNameSeparator());
}

function buildContactName(parts) {
  return parts.filter(Boolean).join(getNameSeparator());
}

function getLines(value) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== "");
}

function pickValue(lines, index, repeatSingle = false) {
  if (!lines.length) {
    return "";
  }

  if (lines[index]) {
    return lines[index];
  }

  if (repeatSingle && lines.length === 1) {
    return lines[0];
  }

  return "";
}

function buildFieldMarkup(field) {
  const inputId = `${field.key}Input`;
  return `
    <div>
      <label class="label" for="${inputId}">${field.label}</label>
      <textarea id="${inputId}" class="input mini-area" spellcheck="false">${field.sample}</textarea>
    </div>
  `;
}

function renderFields() {
  fieldContainer.innerHTML = getActiveFields().map(buildFieldMarkup).join("");

  const repeatableLabels = platformConfigs[currentPlatform].fields
    .filter((field) => field.repeatSingle)
    .map((field) => field.label.toLowerCase());

  if (!repeatableLabels.length) {
    platformHint.innerHTML = "Isi satu baris untuk satu kontak sesuai platform yang dipilih.";
  } else {
    platformHint.innerHTML = `Isi satu baris untuk satu kontak. Jika <code>${repeatableLabels.join("</code>, <code>")}</code> hanya satu baris, nilainya akan dipakai untuk semua kontak.`;
  }

  updateNameFormatPreview();
}

function collectFieldInputs() {
  const entries = {};

  for (const field of getActiveFields()) {
    entries[field.key] = getLines(document.getElementById(`${field.key}Input`).value);
  }

  return entries;
}

function parseLines() {
  const inputMap = collectFieldInputs();
  const activeFields = getActiveFields();
  const totalRows = Math.max(...activeFields.map((field) => inputMap[field.key].length), 0);

  return Array.from({ length: totalRows }, (_, index) => {
    const record = {};

    for (const field of activeFields) {
      record[field.key] = pickValue(inputMap[field.key], index, field.repeatSingle);
    }

    const phoneRaw = record.phone;
    const phone = normalizePhone(phoneRaw);
    const name = buildContactName(buildNameParts(record));
    const hasUsername = Boolean(record.username);
    const hasPhone = Boolean(phoneRaw);
    const isValid = Boolean(name && phone && hasUsername && hasPhone);

    let error = "";
    if (!hasUsername) {
      error = "Username kosong.";
    } else if (!hasPhone) {
      error = "Nomor HP kosong.";
    } else if (!phone) {
      error = "Nomor HP tidak valid.";
    }

    return {
      row: index + 1,
      ...record,
      phone,
      phoneRaw,
      name,
      isValid,
      error
    };
  });
}

function renderPreview(records) {
  totalValid.textContent = records.filter((item) => item.isValid).length;
  totalInvalid.textContent = records.filter((item) => !item.isValid).length;

  if (!records.length) {
    previewBody.innerHTML = '<tr><td colspan="4" class="empty">Tidak ada data untuk diproses.</td></tr>';
    return;
  }

  previewBody.innerHTML = records.map((item) => `
    <tr>
      <td>${item.row}</td>
      <td>${item.name || "-"}</td>
      <td>${item.phone || item.phoneRaw || "-"}</td>
      <td>
        <span class="badge ${item.isValid ? "ok" : "bad"}">
          ${item.isValid ? "Valid" : item.error}
        </span>
      </td>
    </tr>
  `).join("");

  if (records.some((item) => !item.isValid)) {
    setMessage("Sebagian baris masih bermasalah. Data valid tetap bisa diunduh.", "info");
    return;
  }

  setMessage("Semua kontak valid dan siap diunduh sebagai file VCF.", "success");
}

function setMessage(text, type) {
  message.className = `message ${type}`;
  message.textContent = text;
}

function buildVcf(records) {
  return records
    .filter((item) => item.isValid)
    .map((item) => {
      const nameParts = buildStructuredName(item.name);
      const safePhone = escapeVcfText(item.phone);

      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${nameParts.structured}`,
        `FN:${nameParts.formatted}`,
        `TEL;TYPE=CELL:${safePhone}`,
        "END:VCARD"
      ].join("\r\n");
    })
    .join("\r\n\r\n") + "\r\n";
}

function ensureFilename(name) {
  const trimmed = name.trim();

  if (!trimmed) {
    return "kontak-bulk.vcf";
  }

  return trimmed.toLowerCase().endsWith(".vcf") ? trimmed : `${trimmed}.vcf`;
}

function downloadVcf() {
  const records = parseLines();
  if (!records.length) {
    previewBody.innerHTML = '<tr><td colspan="4" class="empty">Tidak ada data untuk diproses.</td></tr>';
    setMessage("Masukkan minimal satu baris data kontak.", "error");
    return;
  }

  renderPreview(records);

  const validRecords = records.filter((item) => item.isValid);
  if (!validRecords.length) {
    setMessage("Belum ada kontak valid untuk diunduh.", "error");
    return;
  }

  const blob = new Blob([buildVcf(validRecords)], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = ensureFilename(filenameInput.value);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setMessage(`File ${link.download} berhasil dibuat dengan ${validRecords.length} kontak.`, "success");
}

function updatePlatformButtonState() {
  for (const button of platformButtons) {
    const isActive = button.dataset.platform === currentPlatform;
    button.classList.toggle("active", isActive);
  }
}

function switchPlatform(platformKey) {
  currentPlatform = platformKey;
  updatePlatformButtonState();
  renderFields();
  previewBody.innerHTML = '<tr><td colspan="4" class="empty">Belum ada preview.</td></tr>';
  totalValid.textContent = "0";
  totalInvalid.textContent = "0";
  setMessage(`Mode ${platformConfigs[currentPlatform].label} aktif. Silakan isi data sesuai field platform ini.`, "info");
}

previewBtn.addEventListener("click", () => {
  const records = parseLines();
  if (!records.length) {
    previewBody.innerHTML = '<tr><td colspan="4" class="empty">Tidak ada data untuk diproses.</td></tr>';
    setMessage("Masukkan minimal satu baris data kontak.", "error");
    return;
  }

  renderPreview(records);
});

downloadBtn.addEventListener("click", downloadVcf);
nameSeparatorInput.addEventListener("change", updateNameFormatPreview);

for (const button of platformButtons) {
  button.addEventListener("click", () => {
    switchPlatform(button.dataset.platform);
  });
}

switchPlatform(currentPlatform);
