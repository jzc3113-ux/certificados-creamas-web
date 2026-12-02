"use strict";

/* ==========================================================================
 * Generador web de certificados Crea+ — versión 4
 * - Campos dinámicos (agregar, eliminar, renombrar, ordenar, mapear a columnas).
 * - Posicionamiento absoluto o flujo automático por campo.
 * - Texto justificado, párrafos, negritas parciales (**texto**) y negritas automáticas.
 * - Coordenadas relativas a las dimensiones de referencia de la plantilla.
 * - Sin truncamiento silencioso: todo desborde o superposición genera advertencias.
 * - Compatibilidad con JSON de la versión 3.
 * ======================================================================== */

const CONFIG_VERSION = 4;
const STORAGE_KEY = "creamas-certificados-config-v4";
const LEGACY_STORAGE_KEY = "creamas-certificados-config-v3";
const DEFAULT_CANVAS_SIZE = { width: 1200, height: 850 };
const LEGACY_FIELD_KEYS = ["nombre_completo", "texto_certificado", "texto_gracias", "fecha", "codigo_certificado"];
const PRESETS = [
  { id: "creando_futuros_2026", label: "Creando Futuros 2026 · voluntariado A4 vertical", url: "configs/creando_futuros_2026.json" },
];

const COLUMN_ALIASES = {
  nombre_completo: ["nombre_completo", "nombre", "nombres", "participante"],
  texto_certificado: ["texto_certificado", "texto_base", "texto", "cuerpo"],
  texto_gracias: ["texto_gracias", "gracias", "agradecimiento", "texto_cierre", "cierre"],
  fecha: ["fecha", "date", "fecha_emision"],
  codigo_certificado: ["codigo_certificado", "codigo", "código", "code"],
  correo: ["correo", "email", "e_mail", "mail"],
  jornadas_realizadas: ["jornadas_realizadas", "jornadas", "jornadas_texto"],
  horas_texto: ["horas_texto", "horas_realizadas_texto"],
  horas_realizadas: ["horas_realizadas", "horas"],
};

const SAMPLE_TEXTS = {
  nombre_completo: "NOMBRE COMPLETO",
  texto_certificado: "Por su participación destacada en el taller de Crea+.",
  texto_gracias: "Gracias por ser parte de esta experiencia.",
  fecha: "12 de junio de 2026",
  codigo_certificado: "CERT-0001",
};

const DEFAULT_FONT_ID = "browser-helvetica";
const WEB_ATKINSON_ID = "web-atkinson-hyperlegible";
const FONT_SAMPLE_TEXT = "AaÁáÉéÍíÓóÚúÑñ°º«»“”–—0123456789ĀāŁłŞş";
const BUILTIN_FONTS = [
  { id: DEFAULT_FONT_ID, label: "Respaldo navegador: Arial / Helvetica", family: "Arial", builtin: true, loaded: true, error: "" },
  { id: "browser-times", label: "Respaldo navegador: Times", family: "Times New Roman", builtin: true, loaded: true, error: "" },
  { id: "browser-courier", label: "Respaldo navegador: Courier", family: "Courier New", builtin: true, loaded: true, error: "" },
  { id: WEB_ATKINSON_ID, label: "Atkinson Hyperlegible (Google Fonts)", family: "Atkinson Hyperlegible", builtin: true, webFont: true, loaded: false, error: "Cargando…" },
];
const TITLE_FONT_PATTERN = /(nort|headline|cond|northeadline)/i;
const BODY_FONT_PATTERN = /(atkinson|hyperlegible)/i;

const FIELD_DEFAULTS = {
  id: "",
  label: "Campo",
  column: "",
  template: "",
  sampleText: "",
  builtin: false,
  visible: true,
  positioning: "absolute",
  x: 100,
  y: 100,
  maxWidth: 600,
  maxHeight: 0,
  verticalAlign: "top",
  fontId: DEFAULT_FONT_ID,
  font: "",
  size: 24,
  color: "#243047",
  bold: false,
  uppercase: false,
  align: "left",
  letterSpacing: 0,
  lineHeight: 1.18,
  paragraphSpacing: 1,
  autoFit: false,
  minSize: 12,
  maxLines: 0,
  overflowMode: "wrap",
  marginBottom: 0,
  boldPhrases: [],
  boldColumns: [],
};

const NUMERIC_FIELD_PROPS = ["x", "y", "maxWidth", "maxHeight", "size", "letterSpacing", "lineHeight", "paragraphSpacing", "minSize", "maxLines", "marginBottom"];

// Valores de la versión 3: mismo diseño horizontal y mismo comportamiento de flujo.
const LEGACY_DEFAULT_FIELDS = [
  { id: "nombre_completo", label: "Nombre completo", x: 600, y: 300, size: 86, color: "#243047", maxWidth: 900, visible: true, uppercase: true, align: "center", bold: true, autoFit: true, minSize: 70, maxLines: 2, overflowMode: "shrink-wrap", letterSpacing: 0, marginBottom: 14 },
  { id: "texto_certificado", label: "Texto certificado", x: 600, y: 430, size: 25, color: "#243047", maxWidth: 860, visible: true, uppercase: false, align: "center", autoFit: false, minSize: 18, maxLines: 6, overflowMode: "wrap", letterSpacing: 0, marginBottom: 0 },
  { id: "texto_gracias", label: "Texto gracias", x: 600, y: 520, size: 21, color: "#697386", maxWidth: 760, visible: true, uppercase: false, align: "center", autoFit: false, minSize: 16, maxLines: 4, overflowMode: "wrap", letterSpacing: 0, marginBottom: 0 },
  { id: "fecha", label: "Fecha", x: 600, y: 635, size: 24, color: "#243047", maxWidth: 600, visible: true, uppercase: false, align: "center", autoFit: false, minSize: 16, maxLines: 2, overflowMode: "wrap", letterSpacing: 0, marginBottom: 0 },
  { id: "codigo_certificado", label: "Código certificado", x: 1010, y: 780, size: 16, color: "#243047", maxWidth: 280, visible: true, uppercase: false, align: "right", autoFit: false, minSize: 12, maxLines: 2, overflowMode: "wrap", letterSpacing: 0, marginBottom: 0 },
];

const DEFAULT_PROVISIONAL_MARKERS = [
  { column: "jornadas_realizadas", pattern: "\\bX\\b", message: "Las jornadas contienen el marcador provisional “X”." },
];

function createDefaultConfig() {
  return {
    version: CONFIG_VERSION,
    name: "Predeterminada (horizontal, compatible v3)",
    referenceSize: null,
    layoutMode: "flow",
    typography: "legacy",
    pdf: { pageSize: "template" },
    identification: { nameColumn: "", codeColumn: "", emailColumn: "" },
    validation: { provisionalMarkers: structuredClone(DEFAULT_PROVISIONAL_MARKERS) },
    fields: LEGACY_DEFAULT_FIELDS.map((field) => normalizeField({ ...field, builtin: true, positioning: "flow", lineHeight: 1.18 })),
  };
}

const state = {
  workbook: null,
  sheetNames: [],
  selectedSheetName: "",
  rows: [],
  headers: [],
  templateImage: null,
  templateDataUrl: "",
  templateName: "",
  templateSize: { ...DEFAULT_CANVAS_SIZE },
  fonts: structuredClone(BUILTIN_FONTS),
  unavailableFonts: [],
  config: createDefaultConfig(),
  selectedFieldId: "nombre_completo",
  selectedRowIndex: 0,
  drag: null,
  zipBlob: null,
  zipName: "",
  zipStale: false,
  previewItems: [],
  previewScale: 1,
  currentWarnings: [],
  lastValidation: null,
};

const els = {};

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  restoreConfig();
  bindEvents();
  renderPresetOptions();
  renderSheetSelector();
  renderAllConfigUi();
  syncCanvasSize();
  drawPreview();
  updateStatus();
  loadWebFonts();
});

/* --------------------------------------------------------------------------
 * Elementos y eventos
 * ------------------------------------------------------------------------ */

function cacheElements() {
  const ids = [
    "excelInput", "templateInput", "fontInput", "configInput", "fileStatus", "sheetPicker", "sheetSelect",
    "identificationGrid", "mappingGrid", "presetSelect", "loadPresetBtn",
    "previewCanvas", "fieldList", "fieldEditor", "addFieldBtn", "layoutModeSelect", "applyLayoutModeBtn",
    "pageSizeSelect", "typographySelect", "layoutWarnings",
    "previewBtn", "largePreviewBtn", "largePreviewBtnActions", "previewModal", "closePreviewBtn", "largePreviewCanvas",
    "largePrevRecordBtn", "largeNextRecordBtn", "largeRecordIndicator", "saveConfigBtn", "downloadConfigBtn",
    "generateBtn", "downloadZipBtn", "newBatchBtn", "resetAllBtn", "progressBar", "generationStatus",
    "prevRecordBtn", "nextRecordBtn", "recordIndicator", "downloadModal", "closeDownloadModalBtn",
    "dismissDownloadModalBtn", "downloadNewBatchBtn", "provisionalBanner", "validateAllBtn", "validationResults",
  ];
  ids.forEach((id) => { els[id] = document.getElementById(id); });
}

function bindEvents() {
  els.excelInput.addEventListener("change", handleExcelUpload);
  els.templateInput.addEventListener("change", handleTemplateUpload);
  els.fontInput.addEventListener("change", handleFontUpload);
  els.configInput.addEventListener("change", handleConfigUpload);
  els.loadPresetBtn.addEventListener("click", loadSelectedPreset);
  els.sheetSelect.addEventListener("change", () => {
    markZipOutdated();
    applyWorkbookSheet(els.sheetSelect.value);
  });
  els.previewBtn.addEventListener("click", updatePreviewButton);
  els.largePreviewBtn.addEventListener("click", openLargePreview);
  els.largePreviewBtnActions.addEventListener("click", openLargePreview);
  els.closePreviewBtn.addEventListener("click", closeLargePreview);
  els.largePrevRecordBtn.addEventListener("click", () => moveRecord(-1));
  els.largeNextRecordBtn.addEventListener("click", () => moveRecord(1));
  els.previewModal.addEventListener("click", (event) => {
    if (event.target === els.previewModal) closeLargePreview();
  });
  els.downloadModal.addEventListener("click", (event) => {
    if (event.target === els.downloadModal) closeDownloadModal();
  });
  els.closeDownloadModalBtn.addEventListener("click", closeDownloadModal);
  els.dismissDownloadModalBtn.addEventListener("click", closeDownloadModal);
  els.downloadNewBatchBtn.addEventListener("click", () => {
    closeDownloadModal();
    startNewBatch();
  });
  els.saveConfigBtn.addEventListener("click", saveConfigToBrowser);
  els.downloadConfigBtn.addEventListener("click", downloadConfigJson);
  els.generateBtn.addEventListener("click", generateCertificates);
  els.downloadZipBtn.addEventListener("click", downloadZip);
  els.newBatchBtn.addEventListener("click", startNewBatch);
  els.resetAllBtn.addEventListener("click", resetAll);
  els.prevRecordBtn.addEventListener("click", () => moveRecord(-1));
  els.nextRecordBtn.addEventListener("click", () => moveRecord(1));
  els.addFieldBtn.addEventListener("click", addCustomField);
  els.applyLayoutModeBtn.addEventListener("click", applyLayoutModeToAll);
  els.layoutModeSelect.addEventListener("change", () => {
    state.config.layoutMode = els.layoutModeSelect.value;
    markZipOutdated();
  });
  els.pageSizeSelect.addEventListener("change", () => {
    state.config.pdf.pageSize = els.pageSizeSelect.value;
    markZipOutdated();
  });
  els.typographySelect.addEventListener("change", () => {
    state.config.typography = els.typographySelect.value;
    configChanged();
  });
  els.validateAllBtn.addEventListener("click", async () => {
    await waitForFonts();
    const report = validateAllRecords();
    renderValidationResults(report);
  });
  els.validationResults.addEventListener("click", (event) => {
    const button = event.target.closest("[data-goto-record]");
    if (!button) return;
    state.selectedRowIndex = Number(button.dataset.gotoRecord);
    drawPreview();
    drawLargePreview();
    els.previewCanvas.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  els.previewCanvas.addEventListener("pointerdown", startDrag);
  els.previewCanvas.addEventListener("pointermove", dragField);
  els.previewCanvas.addEventListener("pointerup", endDrag);
  els.previewCanvas.addEventListener("pointercancel", endDrag);
  els.previewCanvas.addEventListener("keydown", nudgeSelectedField);
}

function renderAllConfigUi() {
  ensureSelectedField();
  renderGlobalControls();
  renderIdentificationControls();
  renderMappingControls();
  renderFieldList();
  renderFieldEditor();
  renderProvisionalBanner();
}

function configChanged({ list = false, mapping = false } = {}) {
  markZipOutdated();
  state.lastValidation = null;
  if (list) renderFieldList();
  if (mapping) renderMappingControls();
  drawPreview();
  drawLargePreview();
}

function markZipOutdated() {
  if (!state.zipBlob) return;
  state.zipStale = true;
  setGenerationStatus("Hay cambios pendientes. Genera nuevamente los certificados para actualizar el ZIP.", true);
}

function clearGeneratedArtifacts({ keepMessage = false } = {}) {
  state.zipBlob = null;
  state.zipName = "";
  state.zipStale = false;
  els.downloadZipBtn.disabled = true;
  els.progressBar.value = 0;
  if (!keepMessage) setGenerationStatus("Listo para generar certificados.");
}

function clearExcelData() {
  state.workbook = null;
  state.sheetNames = [];
  state.selectedSheetName = "";
  state.rows = [];
  state.headers = [];
  state.selectedRowIndex = 0;
  state.lastValidation = null;
}

function startNewBatch() {
  clearExcelData();
  clearGeneratedArtifacts({ keepMessage: true });
  if (els.excelInput) els.excelInput.value = "";
  renderSheetSelector();
  renderAllConfigUi();
  renderValidationResults(null);
  drawPreview();
  closeLargePreview();
  closeDownloadModal();
  updateStatus();
  setGenerationStatus("Nuevo lote listo. Se conservaron plantilla, fuentes, campos, posiciones y estilos; sube otro Excel para generar un nuevo ZIP.");
}

function resetAll() {
  const confirmed = window.confirm("¿Seguro que deseas reiniciar todo? Se limpiarán los archivos cargados y la configuración actual.");
  if (!confirmed) return;
  state.fonts.filter((font) => font.objectUrl).forEach((font) => font.objectUrls?.forEach((url) => URL.revokeObjectURL(url)));
  const webFont = state.fonts.find((font) => font.id === WEB_ATKINSON_ID);
  Object.assign(state, {
    workbook: null,
    sheetNames: [],
    selectedSheetName: "",
    rows: [],
    headers: [],
    templateImage: null,
    templateDataUrl: "",
    templateName: "",
    templateSize: { ...DEFAULT_CANVAS_SIZE },
    fonts: structuredClone(BUILTIN_FONTS),
    unavailableFonts: [],
    config: createDefaultConfig(),
    selectedFieldId: "nombre_completo",
    selectedRowIndex: 0,
    drag: null,
    zipBlob: null,
    zipName: "",
    zipStale: false,
    previewItems: [],
    currentWarnings: [],
    lastValidation: null,
  });
  if (webFont) Object.assign(getFontById(WEB_ATKINSON_ID), { loaded: webFont.loaded, error: webFont.error });
  [els.excelInput, els.templateInput, els.fontInput, els.configInput].forEach((input) => {
    if (input) input.value = "";
  });
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(LEGACY_STORAGE_KEY);
  syncCanvasSize();
  renderSheetSelector();
  renderAllConfigUi();
  renderValidationResults(null);
  closeLargePreview();
  closeDownloadModal();
  clearGeneratedArtifacts({ keepMessage: true });
  drawPreview();
  updateStatus();
  setGenerationStatus("Todo se reinició. Los archivos y la configuración actual se limpiaron del navegador.");
}

/* --------------------------------------------------------------------------
 * Carga de archivos
 * ------------------------------------------------------------------------ */

async function handleExcelUpload(event) {
  const [file] = event.target.files;
  if (!file) return;
  markZipOutdated();
  setGenerationStatus("Leyendo Excel…");
  try {
    const buffer = await file.arrayBuffer();
    state.workbook = XLSX.read(buffer, { type: "array", cellDates: true });
    state.sheetNames = state.workbook.SheetNames || [];
    const firstSheetName = state.sheetNames[0] || "";
    applyWorkbookSheet(firstSheetName);
    renderSheetSelector();
    const sheetMessage = state.sheetNames.length > 1 ? ` Selecciona la hoja correcta si no es “${firstSheetName}”.` : "";
    const provisional = countProvisionalRecords();
    const provisionalMessage = provisional ? ` ATENCIÓN: ${provisional} registro(s) tienen valores provisionales; complétalos antes de emitir certificados definitivos.` : "";
    setGenerationStatus(`Excel listo: ${state.rows.length} fila(s) en “${firstSheetName}”.${sheetMessage}${provisionalMessage}`, Boolean(provisional));
  } catch (error) {
    console.error(error);
    setGenerationStatus("No se pudo leer el Excel. Verifica que sea .xlsx, .xls o .csv con encabezados en la primera fila.", true);
  }
}

function applyWorkbookSheet(sheetName) {
  if (!state.workbook || !sheetName) return;
  const sheet = state.workbook.Sheets[sheetName];
  state.selectedSheetName = sheetName;
  state.rows = XLSX.utils.sheet_to_json(sheet, { defval: "", raw: false });
  state.headers = collectHeaders(sheet, state.rows);
  state.selectedRowIndex = 0;
  state.lastValidation = null;
  autoMapColumns();
  renderAllConfigUi();
  renderValidationResults(null);
  updateStatus();
  drawPreview();
}

function collectHeaders(sheet, rows) {
  try {
    const [headerRow] = XLSX.utils.sheet_to_json(sheet, { header: 1, range: 0, blankrows: false, defval: "" });
    const headers = (headerRow || []).map((value) => String(value).trim()).filter(Boolean);
    if (headers.length) return headers;
  } catch (error) {
    console.warn("No se pudieron leer encabezados directamente", error);
  }
  return Object.keys(rows[0] || {});
}

function renderSheetSelector() {
  if (!els.sheetPicker || !els.sheetSelect) return;
  if (state.sheetNames.length <= 1) {
    els.sheetPicker.hidden = true;
    els.sheetSelect.innerHTML = "";
    return;
  }
  els.sheetPicker.hidden = false;
  els.sheetSelect.innerHTML = state.sheetNames.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("");
  els.sheetSelect.value = state.selectedSheetName;
}

async function handleTemplateUpload(event) {
  const [file] = event.target.files;
  if (!file) return;
  markZipOutdated();
  if (file.type && file.type !== "image/png") {
    setGenerationStatus("La plantilla debe ser PNG.", true);
    return;
  }
  state.templateDataUrl = await readAsDataUrl(file);
  state.templateImage = await loadImage(state.templateDataUrl);
  state.templateName = file.name;
  state.templateSize = { width: state.templateImage.naturalWidth, height: state.templateImage.naturalHeight };
  const referenceMessage = reconcileReferenceSize();
  syncCanvasSize();
  state.lastValidation = null;
  updateStatus();
  drawPreview();
  const orientation = state.templateSize.height > state.templateSize.width ? "vertical" : "horizontal";
  setGenerationStatus(`Plantilla lista: ${state.templateSize.width} × ${state.templateSize.height}px (${orientation}).${referenceMessage.text}`, referenceMessage.warning);
}

function reconcileReferenceSize() {
  const ref = state.config.referenceSize;
  const { width, height } = state.templateSize;
  if (!ref) {
    state.config.referenceSize = { width, height };
    return { text: "", warning: false };
  }
  if (ref.width === width && ref.height === height) return { text: "", warning: false };
  if (aspectMatches(ref, state.templateSize)) {
    const factor = (width / ref.width).toFixed(3);
    return { text: ` La configuración se diseñó sobre ${ref.width} × ${ref.height}px; posiciones y tamaños se escalan ×${factor} automáticamente.`, warning: false };
  }
  state.config.referenceSize = { width, height };
  return {
    text: ` Atención: la proporción de la plantilla no coincide con la referencia de la configuración (${ref.width} × ${ref.height}px). Las coordenadas se usan sin escalar; revisa la vista previa.`,
    warning: true,
  };
}

function aspectMatches(a, b) {
  if (!a?.width || !a?.height || !b?.width || !b?.height) return false;
  return Math.abs((a.width / a.height) / (b.width / b.height) - 1) <= 0.02;
}

function syncCanvasSize() {
  const size = state.templateImage ? state.templateSize : (state.config.referenceSize || DEFAULT_CANVAS_SIZE);
  [els.previewCanvas, els.largePreviewCanvas].forEach((canvas) => {
    if (!canvas) return;
    if (canvas.width !== size.width) canvas.width = size.width;
    if (canvas.height !== size.height) canvas.height = size.height;
  });
}

/* --------------------------------------------------------------------------
 * Fuentes
 * ------------------------------------------------------------------------ */

async function loadWebFonts() {
  const font = getFontById(WEB_ATKINSON_ID);
  if (!font || !document.fonts?.load) return;
  try {
    const results = await Promise.all([
      document.fonts.load(`400 32px "${font.family}"`, FONT_SAMPLE_TEXT),
      document.fonts.load(`700 32px "${font.family}"`, FONT_SAMPLE_TEXT),
    ]);
    font.loaded = results.every((faces) => faces.length > 0);
    font.error = font.loaded ? "" : "No disponible sin conexión; sube el archivo .ttf.";
  } catch (error) {
    console.warn("No se pudo cargar Atkinson Hyperlegible desde Google Fonts", error);
    font.loaded = false;
    font.error = "No disponible sin conexión; sube el archivo .ttf.";
  }
  preferUploadedFonts();
  renderFieldEditor();
  updateStatus();
  drawPreview();
  drawLargePreview();
}

async function handleFontUpload(event) {
  const files = Array.from(event.target.files || []);
  if (!files.length) return;
  markZipOutdated();

  const touchedFonts = [];
  for (const file of files) {
    const font = await registerFontFile(file);
    if (!touchedFonts.includes(font)) touchedFonts.push(font);
  }

  resolveSavedFontAssignments();
  autoAssignUploadedFonts(touchedFonts);
  preferUploadedFonts();
  renderFieldEditor();
  updateStatus();
  drawPreview();
  drawLargePreview();

  const failed = touchedFonts.filter((font) => !font.loaded);
  if (failed.length) {
    setGenerationStatus(`Se cargaron ${touchedFonts.length - failed.length} fuente(s). ${failed.length} fuente(s) no pudieron previsualizarse y se usará respaldo.`, true);
  } else {
    setGenerationStatus(`Fuente(s) cargada(s): ${touchedFonts.map((font) => `${font.label} (${font.weights.join("/")})`).join(", ")}. Puedes elegir una fuente por campo.`);
  }
}

function parseFontFileName(fileName) {
  const label = fileName.replace(/\.(ttf|otf|woff2?)$/i, "");
  const weight = /(black|heavy|extrabold|ultrabold|semibold|demibold|bold)/i.test(label) ? 700 : 400;
  const style = /italic|oblique/i.test(label) ? "italic" : "normal";
  const family = label
    .replace(/[-_ ]?(bold ?italic|semibold|demibold|extrabold|ultrabold|black|heavy|bold|regular|italic|oblique|book|normal|medium)+$/i, "")
    .replace(/[-_ ]+$/, "") || label;
  return { label, family, weight, style };
}

async function registerFontFile(file) {
  const parsed = parseFontFileName(file.name);
  const familyKey = normalizeFontName(parsed.family);
  let font = state.fonts.find((candidate) => !candidate.builtin && normalizeFontName(candidate.label) === familyKey);
  if (!font) {
    const id = uniqueFontId(`font-${normalizeHeader(parsed.family) || Date.now()}`);
    font = {
      id,
      label: parsed.family,
      family: `CreaMasFont_${id.replace(/[^a-zA-Z0-9_]/g, "_")}`,
      builtin: false,
      loaded: false,
      error: "",
      weights: [],
      objectUrls: [],
      objectUrl: true,
    };
    state.fonts.push(font);
  }
  const objectUrl = URL.createObjectURL(file);
  font.objectUrls.push(objectUrl);
  try {
    const fontFace = new FontFace(font.family, `url(${objectUrl})`, { weight: String(parsed.weight), style: parsed.style });
    await fontFace.load();
    document.fonts.add(fontFace);
    if (parsed.style === "normal" && !font.weights.includes(parsed.weight)) font.weights.push(parsed.weight);
    font.weights.sort();
    font.loaded = true;
  } catch (error) {
    console.warn(`No se pudo previsualizar la fuente ${file.name}`, error);
    if (!font.loaded) font.error = "No se pudo previsualizar en el navegador.";
  }
  return font;
}

function autoAssignUploadedFonts(uploadedFonts) {
  if (!uploadedFonts.length) return;
  const titleFont = findFontByPattern(TITLE_FONT_PATTERN, uploadedFonts);
  const bodyFont = findFontByPattern(BODY_FONT_PATTERN, uploadedFonts);
  state.config.fields.forEach((field) => {
    if (field.fontId !== DEFAULT_FONT_ID) return;
    if (titleFont && field.id === "nombre_completo") setFieldFont(field, titleFont);
    else if (bodyFont && !(titleFont && field.id === "nombre_completo")) setFieldFont(field, bodyFont);
  });
}

// Si un campo usa la versión web de una fuente y el usuario sube el archivo, se prefiere el archivo.
function preferUploadedFonts() {
  state.config.fields.forEach((field) => {
    const current = getFontById(field.fontId);
    if (!current.webFont) return;
    const uploaded = state.fonts.find((font) => !font.builtin && font.loaded && normalizeFontName(font.label) === normalizeFontName(current.family));
    if (uploaded) setFieldFont(field, uploaded);
  });
}

function setFieldFont(field, font) {
  field.fontId = font.id;
  field.font = font.webFont ? font.family : font.label;
  delete field.pendingFont;
}

function findFontByPattern(pattern, fonts = state.fonts) {
  return fonts.find((font) => pattern.test(font.label) || pattern.test(font.id));
}

function resolveSavedFontAssignments() {
  state.config.fields.forEach((field) => {
    if (!field.pendingFont) return;
    const font = findFontBySavedName(field.pendingFont);
    if (!font) return;
    state.unavailableFonts = state.unavailableFonts.filter((name) => name !== field.pendingFont);
    setFieldFont(field, font);
  });
}

function applySavedFontToField(field, savedFont) {
  const font = findFontBySavedName(savedFont);
  if (font) {
    setFieldFont(field, font);
    return;
  }
  field.fontId = DEFAULT_FONT_ID;
  field.font = getFontById(DEFAULT_FONT_ID).label;
  field.pendingFont = savedFont;
  if (!state.unavailableFonts.includes(savedFont)) state.unavailableFonts.push(savedFont);
}

function findFontBySavedName(savedFont) {
  const normalizedSaved = normalizeFontName(savedFont);
  if (!normalizedSaved) return null;
  const matches = (font) => [font.id, font.label, font.family].map(normalizeFontName).includes(normalizedSaved);
  return state.fonts.find((font) => !font.builtin && matches(font)) || state.fonts.find((font) => font.builtin && matches(font)) || null;
}

/* --------------------------------------------------------------------------
 * Configuración JSON (v4) y migración desde v3
 * ------------------------------------------------------------------------ */

async function handleConfigUpload(event) {
  const [file] = event.target.files;
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    applyImportedConfig(imported, file.name);
  } catch (error) {
    console.error(error);
    setGenerationStatus("No se pudo leer el JSON de configuración.", true);
  } finally {
    event.target.value = "";
  }
}

function renderPresetOptions() {
  els.presetSelect.innerHTML = PRESETS.map((preset) => `<option value="${escapeHtml(preset.id)}">${escapeHtml(preset.label)}</option>`).join("");
}

async function loadSelectedPreset() {
  const preset = PRESETS.find((item) => item.id === els.presetSelect.value);
  if (!preset) return;
  try {
    const response = await fetch(preset.url, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    applyImportedConfig(await response.json(), preset.label);
  } catch (error) {
    console.error(error);
    setGenerationStatus(`No se pudo cargar la configuración predefinida (${preset.url}). Si abriste el archivo index.html directamente, carga el JSON con “Cargar JSON opcional”.`, true);
  }
}

function applyImportedConfig(imported, sourceName) {
  markZipOutdated();
  const sourceVersion = applyConfig(imported);
  if (state.headers.length) autoMapColumns();
  if (state.templateImage) {
    const referenceMessage = reconcileReferenceSize();
    if (referenceMessage.text) console.info(referenceMessage.text);
  }
  syncCanvasSize();
  renderAllConfigUi();
  renderValidationResults(null);
  drawPreview();
  drawLargePreview();
  updateStatus();
  const missingFonts = state.unavailableFonts.length ? ` Fuentes no disponibles: ${state.unavailableFonts.join(", ")}. Se usa respaldo hasta que subas esas fuentes.` : "";
  const versionNote = sourceVersion < 4 ? " (formato v3 convertido: se conserva el flujo automático original)" : "";
  setGenerationStatus(`Configuración “${sourceName}” cargada${versionNote}. El JSON no trae Excel, PNG ni fuentes.${missingFonts}`, Boolean(state.unavailableFonts.length));
}

function applyConfig(imported) {
  state.unavailableFonts = [];
  const isV4 = Array.isArray(imported?.fields) || Number(imported?.version) >= 4;
  state.config = isV4 ? migrateV4Config(imported) : migrateV3Config(imported || {});
  state.config.fields.forEach((field) => {
    const savedFont = field.font || field.fontName || field.fontFamily || field.fontId;
    if (savedFont && !(field.fontId && fontExists(field.fontId) && !field.font)) applySavedFontToField(field, savedFont);
    if (!field.fontId || !fontExists(field.fontId)) field.fontId = DEFAULT_FONT_ID;
    delete field.fontName;
    delete field.fontFamily;
  });
  preferUploadedFonts();
  ensureSelectedField();
  state.lastValidation = null;
  return isV4 ? Number(imported?.version) || 4 : 3;
}

function migrateV3Config(imported) {
  const config = createDefaultConfig();
  const importedFields = imported.fields || imported.campos || {};
  const columnMap = imported.columnMap || {};
  config.fields = config.fields.map((field) => {
    const saved = importedFields[field.id];
    const merged = saved ? normalizeField({ ...field, ...saved, id: field.id, label: field.label, builtin: true, positioning: "flow" }) : field;
    if (columnMap[field.id] !== undefined) merged.column = String(columnMap[field.id] || "");
    return merged;
  });
  config.identification = {
    nameColumn: String(columnMap.nombre_completo || ""),
    codeColumn: String(columnMap.codigo_certificado || ""),
    emailColumn: String(columnMap.correo || ""),
  };
  return config;
}

function migrateV4Config(imported) {
  const base = createDefaultConfig();
  const usedIds = new Set();
  let fields = (imported.fields || []).map((raw, index) => {
    const field = normalizeField(raw, `campo_${index + 1}`);
    field.id = uniqueId(field.id, usedIds);
    usedIds.add(field.id);
    if (!field.column && imported.columnMap?.[field.id]) field.column = String(imported.columnMap[field.id]);
    return field;
  });
  if (Array.isArray(imported.renderOrder) && imported.renderOrder.length) {
    const order = new Map(imported.renderOrder.map((id, index) => [id, index]));
    fields = fields.map((field, index) => ({ field, index })).sort((a, b) => (order.get(a.field.id) ?? 1e6 + a.index) - (order.get(b.field.id) ?? 1e6 + b.index)).map((item) => item.field);
  }
  const templateInfo = imported.template || {};
  const refWidth = Number(templateInfo.referenceWidth || imported.referenceSize?.width || 0);
  const refHeight = Number(templateInfo.referenceHeight || imported.referenceSize?.height || 0);
  const identification = imported.identification || {};
  return {
    version: CONFIG_VERSION,
    name: String(imported.name || "Configuración importada"),
    referenceSize: refWidth > 0 && refHeight > 0 ? { width: refWidth, height: refHeight } : null,
    layoutMode: imported.layoutMode === "flow" ? "flow" : "absolute",
    typography: imported.typography === "legacy" ? "legacy" : "standard",
    pdf: { pageSize: ["a4", "template"].includes(imported.pdf?.pageSize) ? imported.pdf.pageSize : "template" },
    identification: {
      nameColumn: String(identification.nameColumn ?? imported.columnMap?.nombre_completo ?? ""),
      codeColumn: String(identification.codeColumn ?? imported.columnMap?.codigo_certificado ?? ""),
      emailColumn: String(identification.emailColumn ?? imported.columnMap?.correo ?? ""),
    },
    validation: {
      provisionalMarkers: Array.isArray(imported.validation?.provisionalMarkers) ? imported.validation.provisionalMarkers : base.validation.provisionalMarkers,
    },
    fields,
  };
}

function normalizeField(raw = {}, fallbackId = "campo") {
  const field = { ...structuredClone(FIELD_DEFAULTS), ...structuredClone(raw) };
  field.id = normalizeHeader(field.id || fallbackId) || fallbackId;
  field.label = String(field.label || field.id);
  field.column = String(field.column ?? "");
  field.template = String(field.template ?? "");
  field.sampleText = String(field.sampleText ?? "");
  NUMERIC_FIELD_PROPS.forEach((prop) => {
    const value = Number(field[prop]);
    field[prop] = Number.isFinite(value) ? value : FIELD_DEFAULTS[prop];
  });
  if (field.lineHeight <= 0) field.lineHeight = FIELD_DEFAULTS.lineHeight;
  if (field.paragraphSpacing < 0) field.paragraphSpacing = 0;
  field.maxLines = Math.max(0, Math.round(field.maxLines));
  field.visible = field.visible !== false;
  field.bold = Boolean(field.bold);
  field.uppercase = Boolean(field.uppercase);
  field.autoFit = Boolean(field.autoFit);
  field.builtin = Boolean(field.builtin);
  field.positioning = field.positioning === "flow" ? "flow" : "absolute";
  if (!["left", "center", "right", "justify"].includes(field.align)) field.align = "left";
  if (!["top", "middle", "bottom"].includes(field.verticalAlign)) field.verticalAlign = "top";
  if (!["wrap", "shrink", "shrink-wrap", "fit-height"].includes(field.overflowMode)) field.overflowMode = "wrap";
  if (!/^#[0-9a-f]{6}$/i.test(field.color)) field.color = FIELD_DEFAULTS.color;
  field.boldPhrases = toList(field.boldPhrases, /\n/);
  field.boldColumns = toList(field.boldColumns, /,/);
  return field;
}

function toList(value, separator) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === "string") return value.split(separator).map((item) => item.trim()).filter(Boolean);
  return [];
}

function exportableConfig() {
  const config = state.config;
  const ref = config.referenceSize || (state.templateImage ? state.templateSize : null);
  const fields = config.fields.map((field) => {
    const font = getFontById(field.fontId);
    const exported = { ...structuredClone(field), font: field.pendingFont || (font.webFont ? font.family : font.label) };
    delete exported.pendingFont;
    return exported;
  });
  const columnMap = Object.fromEntries(config.fields.map((field) => [field.id, field.column]));
  return {
    version: CONFIG_VERSION,
    app: "certificados-creamas-web",
    name: config.name,
    note: "No incluye Excel, plantilla PNG, fuentes ni certificados. Contiene campos, mapeo de columnas, posiciones, estilos, visibilidad, orden y modo de posicionamiento. Las coordenadas están en píxeles de la plantilla de referencia y se escalan si la plantilla tiene otra resolución con la misma proporción.",
    template: ref ? { referenceWidth: ref.width, referenceHeight: ref.height, orientation: ref.height > ref.width ? "vertical" : "horizontal" } : null,
    pdf: { ...config.pdf },
    layoutMode: config.layoutMode,
    typography: config.typography,
    identification: { ...config.identification },
    columnMap,
    validation: structuredClone(config.validation),
    renderOrder: config.fields.map((field) => field.id),
    fields,
  };
}

function saveConfigToBrowser() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exportableConfig()));
  setGenerationStatus("Configuración guardada en este navegador. No se guardaron Excel, PNG, fuentes ni PDFs.");
}

function restoreConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY) || "null");
    if (saved) applyConfig(saved);
  } catch (error) {
    console.warn("No se pudo restaurar la configuración", error);
  }
}

function downloadConfigJson() {
  const blob = new Blob([JSON.stringify(exportableConfig(), null, 2)], { type: "application/json;charset=utf-8" });
  saveAs(blob, `configuracion-certificados-creamas-${new Date().toISOString().slice(0, 10)}.json`);
}

/* --------------------------------------------------------------------------
 * Columnas, identificación y mapeo
 * ------------------------------------------------------------------------ */

function autoMapColumns() {
  const findHeader = (aliases) => state.headers.find((header) => aliases.includes(normalizeHeader(header)));
  const resolve = (current, aliases) => {
    if (current && state.headers.includes(current)) return current;
    return findHeader(aliases) || current || "";
  };
  state.config.fields.forEach((field) => {
    if (field.template) return;
    const aliases = [...(COLUMN_ALIASES[field.id] || []), normalizeHeader(field.id), normalizeHeader(field.label)];
    field.column = resolve(field.column, aliases);
  });
  const id = state.config.identification;
  id.nameColumn = resolve(id.nameColumn, COLUMN_ALIASES.nombre_completo);
  id.codeColumn = resolve(id.codeColumn, COLUMN_ALIASES.codigo_certificado);
  id.emailColumn = resolve(id.emailColumn, COLUMN_ALIASES.correo);
}

function columnOptionsHtml(selected, emptyLabel = "-- No usar --") {
  const options = [`<option value="">${escapeHtml(emptyLabel)}</option>`];
  const headers = [...state.headers];
  if (selected && !headers.includes(selected)) {
    options.push(`<option value="${escapeHtml(selected)}">${escapeHtml(selected)}${state.headers.length ? " (no está en el Excel)" : ""}</option>`);
  }
  headers.forEach((header) => options.push(`<option value="${escapeHtml(header)}">${escapeHtml(header)}</option>`));
  return options.join("");
}

function renderIdentificationControls() {
  const id = state.config.identification;
  const items = [
    { key: "nameColumn", label: "Nombre para nombrar el PDF", hint: "Se usa aunque el nombre esté oculto en el certificado." },
    { key: "codeColumn", label: "Código para nombrar el PDF", hint: "Se usa aunque el código esté oculto." },
    { key: "emailColumn", label: "Correo (referencia)", hint: "No se imprime ni se usa en el nombre del archivo." },
  ];
  els.identificationGrid.innerHTML = items.map((item) => `
    <label>
      <span>${escapeHtml(item.label)}</span>
      <select data-identification="${item.key}">${columnOptionsHtml(id[item.key])}</select>
      <small>${escapeHtml(item.hint)}</small>
    </label>`).join("");
  els.identificationGrid.querySelectorAll("select").forEach((select) => {
    select.value = id[select.dataset.identification] || "";
    select.addEventListener("change", () => {
      id[select.dataset.identification] = select.value;
      markZipOutdated();
      updateStatus();
    });
  });
}

function renderMappingControls() {
  els.mappingGrid.innerHTML = state.config.fields.map((field) => `
    <label class="${field.visible ? "" : "is-hidden-field"}">
      <span>${escapeHtml(field.label)}${field.visible ? "" : " · oculto"}</span>
      <select data-field-column="${escapeHtml(field.id)}" ${field.template ? "disabled" : ""}>${columnOptionsHtml(field.column)}</select>
      ${field.template ? "<small>Usa plantilla de texto</small>" : ""}
    </label>`).join("");
  els.mappingGrid.querySelectorAll("select").forEach((select) => {
    const field = getField(select.dataset.fieldColumn);
    select.value = field?.column || "";
    select.addEventListener("change", () => {
      if (!field) return;
      field.column = select.value;
      if (field.id === state.selectedFieldId) {
        const editorSelect = els.fieldEditor.querySelector('[data-prop="column"]');
        if (editorSelect) editorSelect.value = select.value;
      }
      configChanged();
    });
  });
}

/* --------------------------------------------------------------------------
 * Lista y editor de campos
 * ------------------------------------------------------------------------ */

function getField(id) {
  return state.config.fields.find((field) => field.id === id) || null;
}

function getSelectedField() {
  return getField(state.selectedFieldId);
}

function ensureSelectedField() {
  if (!getSelectedField()) state.selectedFieldId = state.config.fields[0]?.id || "";
}

function renderGlobalControls() {
  els.layoutModeSelect.value = state.config.layoutMode;
  els.pageSizeSelect.value = state.config.pdf.pageSize;
  els.typographySelect.value = state.config.typography;
}

function renderFieldList() {
  const fields = state.config.fields;
  els.fieldList.innerHTML = fields.map((field, index) => `
    <li class="${field.id === state.selectedFieldId ? "active" : ""} ${field.visible ? "" : "is-hidden-field"}" data-field-id="${escapeHtml(field.id)}">
      <input type="checkbox" data-action="toggle" title="Mostrar u ocultar" aria-label="Visible: ${escapeHtml(field.label)}" ${field.visible ? "checked" : ""}>
      <button type="button" class="field-name" data-action="select">
        <strong>${escapeHtml(field.label)}</strong>
        <small>${escapeHtml(field.template ? "plantilla de texto" : field.column || "sin columna")} · ${field.positioning === "flow" ? "flujo" : "absoluto"}${field.builtin ? "" : " · personalizado"}</small>
      </button>
      <button type="button" class="icon-btn" data-action="up" title="Dibujar antes" aria-label="Subir ${escapeHtml(field.label)}" ${index === 0 ? "disabled" : ""}>↑</button>
      <button type="button" class="icon-btn" data-action="down" title="Dibujar después" aria-label="Bajar ${escapeHtml(field.label)}" ${index === fields.length - 1 ? "disabled" : ""}>↓</button>
    </li>`).join("");
  els.fieldList.querySelectorAll("li").forEach((item) => {
    const id = item.dataset.fieldId;
    item.querySelector('[data-action="select"]').addEventListener("click", () => selectField(id));
    item.querySelector('[data-action="toggle"]').addEventListener("change", (event) => {
      const field = getField(id);
      field.visible = event.target.checked;
      if (id === state.selectedFieldId) {
        const checkbox = els.fieldEditor.querySelector('[data-prop="visible"]');
        if (checkbox) checkbox.checked = field.visible;
      }
      configChanged({ list: true, mapping: true });
    });
    item.querySelector('[data-action="up"]').addEventListener("click", () => moveField(id, -1));
    item.querySelector('[data-action="down"]').addEventListener("click", () => moveField(id, 1));
  });
}

function selectField(id) {
  state.selectedFieldId = id;
  renderFieldList();
  renderFieldEditor();
  drawPreview();
}

function moveField(id, direction) {
  const fields = state.config.fields;
  const index = fields.findIndex((field) => field.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= fields.length) return;
  [fields[index], fields[target]] = [fields[target], fields[index]];
  configChanged({ list: true, mapping: true });
}

function addCustomField() {
  const ref = currentReferenceSize();
  const used = new Set(state.config.fields.map((field) => field.id));
  const id = uniqueId("campo_personalizado", used);
  const field = normalizeField({
    id,
    label: `Nuevo campo ${state.config.fields.filter((item) => !item.builtin).length + 1}`,
    positioning: state.config.layoutMode,
    x: Math.round(ref.width * 0.1),
    y: Math.round(ref.height * 0.45),
    maxWidth: Math.round(ref.width * 0.8),
    size: Math.max(12, Math.round(ref.width * 0.02)),
    align: "left",
    lineHeight: state.config.typography === "legacy" ? 1.18 : 1.2,
    sampleText: "Texto de ejemplo",
  });
  state.config.fields.push(field);
  state.selectedFieldId = id;
  renderMappingControls();
  renderFieldList();
  renderFieldEditor();
  configChanged();
  setGenerationStatus("Campo agregado. Elige su columna del Excel y arrástralo a su posición.");
}

function deleteSelectedField() {
  const field = getSelectedField();
  if (!field || field.builtin) return;
  if (!window.confirm(`¿Eliminar el campo “${field.label}”?`)) return;
  state.config.fields = state.config.fields.filter((item) => item.id !== field.id);
  ensureSelectedField();
  renderFieldList();
  renderFieldEditor();
  renderMappingControls();
  configChanged();
}

function duplicateSelectedField() {
  const field = getSelectedField();
  if (!field) return;
  const used = new Set(state.config.fields.map((item) => item.id));
  const copy = normalizeField({ ...structuredClone(field), id: uniqueId(`${field.id}_copia`, used), label: `${field.label} (copia)`, builtin: false, y: field.y + field.size * 2 });
  const index = state.config.fields.indexOf(field);
  state.config.fields.splice(index + 1, 0, copy);
  state.selectedFieldId = copy.id;
  renderFieldList();
  renderFieldEditor();
  renderMappingControls();
  configChanged();
}

function applyLayoutModeToAll() {
  const mode = els.layoutModeSelect.value;
  state.config.layoutMode = mode;
  state.config.fields.forEach((field) => { field.positioning = mode; });
  renderFieldList();
  renderFieldEditor();
  configChanged();
  setGenerationStatus(mode === "absolute" ? "Todos los campos usan posicionamiento absoluto: ningún campo desplaza a otro." : "Todos los campos usan flujo automático: cada campo empuja hacia abajo al siguiente si se superponen.");
}

function renderFieldEditor() {
  const field = getSelectedField();
  if (!field) {
    els.fieldEditor.innerHTML = '<p class="hint">No hay campos. Agrega uno con “+ Agregar campo”.</p>';
    return;
  }
  const flowHint = field.positioning === "flow"
    ? "Flujo automático: si el campo anterior en flujo crece, este campo baja para no superponerse."
    : "Absoluto: el campo se queda exactamente en X/Y; ningún otro campo lo desplaza.";
  els.fieldEditor.innerHTML = `
    <label><span>Nombre visible del campo</span><input data-prop="label" type="text" value="${escapeHtml(field.label)}"></label>
    <label><span>Columna del Excel</span><select data-prop="column">${columnOptionsHtml(field.column)}</select></label>
    <details ${field.template ? "open" : ""}>
      <summary>Plantilla de texto (opcional)</summary>
      <label><span>Combina columnas con {columna}. Si se llena, reemplaza a la columna.</span><textarea data-prop="template" rows="3" placeholder="Ej.: {horas_realizadas} horas">${escapeHtml(field.template)}</textarea></label>
    </details>
    <div class="inline">
      <label class="checkbox-row"><input data-prop="visible" type="checkbox" ${field.visible ? "checked" : ""}> Visible</label>
      <label class="checkbox-row"><input data-prop="bold" type="checkbox" ${field.bold ? "checked" : ""}> Negrita (todo)</label>
    </div>
    <label><span>Posicionamiento</span><select data-prop="positioning">
      <option value="absolute">Absoluto (independiente)</option>
      <option value="flow">Flujo automático</option>
    </select><small>${escapeHtml(flowHint)}</small></label>
    <div class="inline">
      ${numberInput("X", "x", field.x)}
      ${numberInput("Y", "y", field.y)}
    </div>
    <div class="inline">
      ${numberInput("Ancho máximo", "maxWidth", field.maxWidth)}
      ${numberInput("Alto máximo (0 = libre)", "maxHeight", field.maxHeight)}
    </div>
    <label><span>Fuente</span><select data-prop="fontId">${fontOptionsHtml()}</select></label>
    <div class="inline">
      ${numberInput("Tamaño", "size", field.size, "0.1")}
      <label><span>Color</span><input data-prop="color" type="color" value="${escapeHtml(field.color)}"></label>
    </div>
    <div class="inline">
      <label><span>Alineación</span><select data-prop="align">
        <option value="left">Izquierda</option>
        <option value="center">Centrada</option>
        <option value="right">Derecha</option>
        <option value="justify">Justificada</option>
      </select></label>
      <label><span>Alineación vertical</span><select data-prop="verticalAlign" title="Se aplica dentro del alto máximo">
        <option value="top">Arriba</option>
        <option value="middle">Centro</option>
        <option value="bottom">Abajo</option>
      </select></label>
    </div>
    <div class="inline">
      ${numberInput("Interletrado", "letterSpacing", field.letterSpacing, "0.1")}
      ${numberInput("Interlineado (×)", "lineHeight", field.lineHeight, "0.01")}
    </div>
    <div class="inline">
      ${numberInput("Espacio entre párrafos (×)", "paragraphSpacing", field.paragraphSpacing, "0.1")}
      ${numberInput("Espacio inferior (flujo)", "marginBottom", field.marginBottom)}
    </div>
    <label class="checkbox-row"><input data-prop="uppercase" type="checkbox" ${field.uppercase ? "checked" : ""}> Mayúsculas</label>
    <details>
      <summary>Ajuste automático y límites</summary>
      <label class="checkbox-row"><input data-prop="autoFit" type="checkbox" ${field.autoFit ? "checked" : ""}> Autoajuste de tamaño</label>
      <label><span>Modo de ajuste</span><select data-prop="overflowMode">
        <option value="wrap">Partir líneas</option>
        <option value="shrink-wrap">Reducir y luego partir</option>
        <option value="shrink">Reducir (una línea por párrafo)</option>
        <option value="fit-height">Reducir hasta caber en el alto máximo</option>
      </select></label>
      <div class="inline">
        ${numberInput("Tamaño mínimo", "minSize", field.minSize, "0.1")}
        ${numberInput("Máx. líneas (0 = sin límite)", "maxLines", field.maxLines)}
      </div>
      <small>Nunca se corta texto: si excede líneas, alto o ancho, se muestra completo y se advierte.</small>
    </details>
    <details>
      <summary>Negritas automáticas</summary>
      <small>Además de **texto** en el Excel, puedes resaltar frases fijas o el valor de columnas cuando aparecen dentro del texto.</small>
      <label><span>Frases en negrita (una por línea)</span><textarea data-prop="boldPhrases" data-kind="lines" rows="3">${escapeHtml(field.boldPhrases.join("\n"))}</textarea></label>
      <label><span>Columnas cuyo valor va en negrita (separadas por coma)</span><input data-prop="boldColumns" data-kind="csv" type="text" value="${escapeHtml(field.boldColumns.join(", "))}"></label>
    </details>
    <label><span>Texto de ejemplo (sin Excel)</span><input data-prop="sampleText" type="text" value="${escapeHtml(field.sampleText)}"></label>
    <div class="editor-actions">
      <button type="button" class="secondary small" data-editor-action="duplicate">Duplicar campo</button>
      <button type="button" class="secondary danger small" data-editor-action="delete" ${field.builtin ? "disabled title=\"Los campos base no se eliminan; puedes ocultarlos.\"" : ""}>Eliminar campo</button>
    </div>
  `;
  els.fieldEditor.querySelector('[data-prop="fontId"]').value = fontExists(field.fontId) ? field.fontId : DEFAULT_FONT_ID;
  els.fieldEditor.querySelector('[data-prop="column"]').value = field.column || "";
  els.fieldEditor.querySelector('[data-prop="align"]').value = field.align;
  els.fieldEditor.querySelector('[data-prop="verticalAlign"]').value = field.verticalAlign;
  els.fieldEditor.querySelector('[data-prop="positioning"]').value = field.positioning;
  els.fieldEditor.querySelector('[data-prop="overflowMode"]').value = field.overflowMode;
  els.fieldEditor.querySelectorAll("[data-prop]").forEach((input) => {
    const eventName = input.tagName === "SELECT" || input.type === "checkbox" || input.type === "color" ? "change" : "input";
    input.addEventListener(eventName, updateSelectedFieldFromInput);
  });
  els.fieldEditor.querySelector('[data-editor-action="delete"]').addEventListener("click", deleteSelectedField);
  els.fieldEditor.querySelector('[data-editor-action="duplicate"]').addEventListener("click", duplicateSelectedField);
}

function fontOptionsHtml() {
  return state.fonts.map((font) => {
    let suffix = "";
    if (font.webFont && !font.loaded) suffix = ` (${font.error || "no disponible"} — usa Arial)`;
    else if (!font.builtin && font.weights?.length) suffix = ` · pesos ${font.weights.join("/")}`;
    else if (font.error) suffix = " (respaldo si falla)";
    return `<option value="${escapeHtml(font.id)}">${escapeHtml(font.label)}${escapeHtml(suffix)}</option>`;
  }).join("");
}

function numberInput(label, prop, value, step = "1") {
  const numericValue = Number(value || 0);
  const formattedValue = step === "1" ? String(Math.round(numericValue)) : String(Math.round(numericValue * 1000) / 1000);
  return `<label><span>${escapeHtml(label)}</span><input data-prop="${prop}" type="number" step="${step}" value="${formattedValue}"></label>`;
}

function updateSelectedFieldFromInput(event) {
  const input = event.target;
  const prop = input.dataset.prop;
  const field = getSelectedField();
  if (!field) return;
  if (input.type === "checkbox") field[prop] = input.checked;
  else if (input.type === "number") {
    if (input.value === "" || !Number.isFinite(Number(input.value))) return;
    field[prop] = Number(input.value);
  } else if (input.dataset.kind === "lines") field[prop] = toList(input.value, /\n/);
  else if (input.dataset.kind === "csv") field[prop] = toList(input.value, /,/);
  else field[prop] = input.value;

  if (prop === "fontId") setFieldFont(field, getFontById(field.fontId));
  if (prop === "maxLines") field.maxLines = Math.max(0, Math.round(field.maxLines));
  if (prop === "lineHeight" && field.lineHeight <= 0) field.lineHeight = 0.5;
  const refreshList = ["label", "visible", "positioning", "column", "template"].includes(prop);
  const refreshMapping = ["label", "visible", "column", "template"].includes(prop);
  if (prop === "positioning") renderFieldEditor();
  configChanged({ list: refreshList, mapping: refreshMapping });
}

/* --------------------------------------------------------------------------
 * Texto de cada campo
 * ------------------------------------------------------------------------ */

function getRecordValue(record, column) {
  if (!column) return "";
  const value = record?.[column];
  return value === undefined || value === null ? "" : String(value);
}

function getFieldRawText(field, record) {
  const hasData = state.rows.length > 0;
  if (field.template) {
    const filled = field.template.replace(/\{([^{}]+)\}/g, (match, column) => {
      const key = column.trim();
      return hasData ? getRecordValue(record, key).trim() : `[${key}]`;
    });
    return filled.trim() ? filled : "";
  }
  if (hasData) return getRecordValue(record, field.column).trim();
  return field.sampleText || SAMPLE_TEXTS[field.id] || `[${field.label}]`;
}

function getIdentificationValue(record, key) {
  return getRecordValue(record, state.config.identification[key]).trim();
}

// Convierte el texto en segmentos {text, bold} respetando **negritas** y negritas automáticas.
function buildRichSegments(rawText, field, record) {
  const normalized = String(rawText).replace(/\r\n?/g, "\n").replace(/\\n/g, "\n");
  let text = "";
  const boldFlags = [];
  normalized.split("**").forEach((part, index) => {
    const content = field.uppercase ? part.toLocaleUpperCase("es") : part;
    text += content;
    for (let i = 0; i < content.length; i += 1) boldFlags.push(index % 2 === 1);
  });

  const phrases = [...field.boldPhrases];
  if (state.rows.length) {
    field.boldColumns.forEach((column) => {
      const value = getRecordValue(record, column).trim();
      if (value.length >= 2) phrases.push(value);
    });
  }
  if (phrases.length) {
    const haystack = text.toLocaleLowerCase("es");
    const sameLength = haystack.length === text.length;
    [...new Set(phrases)].sort((a, b) => b.length - a.length).forEach((phrase) => {
      const needle = (field.uppercase ? phrase.toLocaleUpperCase("es") : phrase);
      const search = sameLength ? needle.toLocaleLowerCase("es") : needle;
      const source = sameLength ? haystack : text;
      let from = 0;
      while (search && from <= source.length) {
        const found = source.indexOf(search, from);
        if (found < 0) break;
        for (let i = found; i < found + search.length; i += 1) boldFlags[i] = true;
        from = found + search.length;
      }
    });
  }
  if (field.bold) boldFlags.fill(true);

  const segments = [];
  for (let i = 0; i < text.length; i += 1) {
    const bold = Boolean(boldFlags[i]);
    const last = segments[segments.length - 1];
    if (last && last.bold === bold) last.text += text[i];
    else segments.push({ text: text[i], bold });
  }
  return segments;
}

function tokenizeSegments(segments) {
  const units = [];
  let currentWord = null;
  const closeWord = () => {
    if (currentWord) units.push(currentWord);
    currentWord = null;
  };
  segments.forEach((segment) => {
    segment.text.split(/(\n)/).forEach((piece) => {
      if (!piece) return;
      if (piece === "\n") {
        closeWord();
        units.push({ type: "newline" });
        return;
      }
      piece.split(/([^\S\n]+)/).forEach((token) => {
        if (!token) return;
        if (/^[^\S\n]+$/.test(token)) {
          closeWord();
          units.push({ type: "space", bold: segment.bold });
          return;
        }
        if (!currentWord) currentWord = { type: "word", pieces: [] };
        currentWord.pieces.push({ text: token, bold: segment.bold });
      });
    });
  });
  closeWord();
  return units;
}

/* --------------------------------------------------------------------------
 * Medición y composición de líneas
 * ------------------------------------------------------------------------ */

function isLegacyTypography() {
  return state.config.typography === "legacy";
}

function setCanvasFont(ctx, font, size, bold = false) {
  ctx.font = `${bold ? "700" : "400"} ${size}px "${font.family}", Arial, Helvetica, sans-serif`;
}

function measureText(ctx, text, letterSpacing, legacy) {
  const characters = Array.from(String(text));
  if (!characters.length) return 0;
  if (legacy) {
    const width = characters.reduce((total, character) => total + ctx.measureText(character).width, 0);
    return width + Math.max(0, characters.length - 1) * letterSpacing;
  }
  if (!letterSpacing) return ctx.measureText(text).width;
  return characters.reduce((total, character) => total + ctx.measureText(character).width + letterSpacing, 0);
}

function drawText(ctx, text, x, y, letterSpacing) {
  if (!letterSpacing) {
    ctx.fillText(text, x, y);
    return;
  }
  let currentX = x;
  Array.from(String(text)).forEach((character) => {
    ctx.fillText(character, currentX, y);
    currentX += ctx.measureText(character).width + letterSpacing;
  });
}

function composeLines(ctx, units, field, font, size, wrapWidth, scale) {
  const legacy = isLegacyTypography();
  const letterSpacing = Number(field.letterSpacing || 0) * scale;
  const measure = (text, bold) => {
    setCanvasFont(ctx, font, size, bold);
    return measureText(ctx, text, letterSpacing, legacy);
  };
  const lines = [];
  let current = { pieces: [], width: 0 };
  let softWrapped = false;
  let widthOverflow = false;
  const hasContent = (line) => line.pieces.some((piece) => !piece.space);
  const flush = (paragraphEnd) => {
    while (current.pieces.length && current.pieces[current.pieces.length - 1].space) current.width -= current.pieces.pop().width;
    current.paragraphEnd = paragraphEnd;
    current.blank = !current.pieces.length;
    lines.push(current);
    current = { pieces: [], width: 0 };
  };

  units.forEach((unit) => {
    if (unit.type === "newline") {
      flush(true);
      return;
    }
    if (unit.type === "space") {
      if (!current.pieces.length) return;
      const width = measure(" ", unit.bold);
      current.pieces.push({ text: " ", bold: unit.bold, width, space: true });
      current.width += width;
      return;
    }
    const pieces = unit.pieces.map((piece) => ({ ...piece, width: measure(piece.text, piece.bold) }));
    const wordWidth = pieces.reduce((total, piece) => total + piece.width, 0);
    if (hasContent(current) && current.width + wordWidth > wrapWidth + 0.01) {
      flush(false);
      softWrapped = true;
    }
    if (wordWidth > wrapWidth + 0.5) widthOverflow = true;
    current.pieces.push(...pieces);
    current.width += wordWidth;
  });
  if (current.pieces.length || !lines.length) flush(true);
  while (lines.length > 1 && lines[lines.length - 1].blank) lines.pop();

  const lineHeightPx = size * Number(field.lineHeight || 1.18);
  const blankHeight = lineHeightPx * Number(field.paragraphSpacing ?? 1);
  let offset = 0;
  lines.forEach((line) => {
    line.offset = offset;
    line.height = line.blank ? blankHeight : lineHeightPx;
    offset += line.height;
  });
  setCanvasFont(ctx, font, size, false);
  const metrics = ctx.measureText("Hg");
  const ascent = Number.isFinite(metrics.fontBoundingBoxAscent) ? metrics.fontBoundingBoxAscent : size * 0.8;
  const descent = Number.isFinite(metrics.fontBoundingBoxDescent) ? metrics.fontBoundingBoxDescent : size * 0.2;
  const maxLineWidth = lines.reduce((max, line) => Math.max(max, line.width), 0);
  const height = legacy ? Math.max(lineHeightPx, offset) : offset;
  return { lines, size, lineHeightPx, height, softWrapped, widthOverflow, maxLineWidth, ascent, descent };
}

function layoutFieldText(ctx, field, units, font, scale) {
  const baseSize = Math.max(1, Number(field.size || 16) * scale);
  const minSize = Math.max(1, Math.min(baseSize, Number(field.minSize || field.size) * scale));
  const maxWidth = Math.max(1, Number(field.maxWidth || 1) * scale);
  const maxHeight = Number(field.maxHeight || 0) * scale;
  const mode = field.overflowMode || (field.autoFit ? "shrink-wrap" : "wrap");
  const run = (size, wrapWidth) => composeLines(ctx, units, field, font, size, wrapWidth, scale);
  let result = null;
  let shrunk = false;

  if (field.autoFit && (mode === "shrink" || mode === "shrink-wrap")) {
    for (let size = baseSize; size >= minSize - 0.001; size -= 1) {
      const attempt = run(size, maxWidth);
      if (!attempt.softWrapped && !attempt.widthOverflow) {
        result = attempt;
        break;
      }
    }
    if (!result) result = mode === "shrink" ? run(minSize, Infinity) : run(minSize, maxWidth);
  } else if (field.autoFit && mode === "fit-height" && maxHeight > 0) {
    for (let size = baseSize; size >= minSize - 0.001; size -= 0.25) {
      const attempt = run(size, maxWidth);
      if (attempt.height <= maxHeight + 0.5 && !attempt.widthOverflow) {
        result = attempt;
        break;
      }
    }
    if (!result) result = run(minSize, maxWidth);
  } else if (mode === "shrink") {
    result = run(baseSize, Infinity);
  } else {
    result = run(baseSize, maxWidth);
  }
  shrunk = result.size < baseSize - 0.01;

  const issues = [];
  const label = field.label;
  if (result.maxLineWidth > maxWidth + 0.5) {
    issues.push({ type: "overflow", message: `«${label}» tiene una línea más ancha que el ancho máximo (${Math.round(result.maxLineWidth / scale)} de ${Math.round(field.maxWidth)} px). Reduce el tamaño o aumenta el ancho.` });
  }
  if (field.maxLines > 0 && result.lines.length > field.maxLines) {
    issues.push({ type: "overflow", message: `«${label}» necesita ${result.lines.length} líneas y el máximo es ${field.maxLines}. Se muestra completo; ajusta tamaño, ancho o máximo de líneas.` });
  }
  if (maxHeight > 0 && result.height > maxHeight + 0.5) {
    issues.push({ type: "overflow", message: `«${label}» excede el alto disponible (${Math.round(result.height / scale)} de ${Math.round(field.maxHeight)} px). Se muestra completo, pero puede invadir otros elementos.` });
  }
  return { ...result, maxWidth, maxHeight, shrunk, issues };
}

/* --------------------------------------------------------------------------
 * Layout del certificado completo
 * ------------------------------------------------------------------------ */

function currentReferenceSize() {
  return state.config.referenceSize || (state.templateImage ? state.templateSize : DEFAULT_CANVAS_SIZE);
}

function getScale(width, height) {
  const ref = state.config.referenceSize;
  if (!ref || !aspectMatches(ref, { width, height })) return 1;
  return width / ref.width;
}

function alignedStartX(anchorX, width, align = "left") {
  if (align === "center") return anchorX - width / 2;
  if (align === "right") return anchorX - width;
  return anchorX;
}

function computeCertificateLayout(record, ctx, width, height) {
  const scale = getScale(width, height);
  const items = [];
  const warnings = [];
  let flowOffset = 0;
  let previousFlow = null;

  state.config.fields.forEach((field) => {
    const isFlow = field.positioning === "flow";
    let baseY = field.y * scale;
    if (isFlow) {
      if (previousFlow) {
        flowOffset += previousFlow.marginBottom;
        flowOffset += Math.max(0, previousFlow.bottom - (baseY + flowOffset));
      }
      baseY += flowOffset;
    }
    const item = field.visible ? layoutItem(ctx, field, record, scale, baseY) : null;
    if (isFlow) previousFlow = item ? { bottom: item.top + item.layout.height, marginBottom: Number(field.marginBottom || 0) * scale } : null;
    if (!item) return;
    items.push(item);
    item.layout.issues.forEach((issue) => warnings.push({ ...issue, fieldId: field.id }));
  });

  // Fuentes web no disponibles.
  const missingWebFonts = new Set(items.map((item) => item.font).filter((font) => font.webFont && !font.loaded).map((font) => font.label));
  missingWebFonts.forEach((label) => warnings.push({ type: "font", message: `La fuente ${label} no está disponible; se usa Arial. Sube los archivos .ttf de la fuente para un resultado fiel.` }));

  // Superposiciones entre campos visibles.
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i].ink;
      const b = items[j].ink;
      const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (overlapX > 1 && overlapY > 1) {
        warnings.push({ type: "overlap", fieldId: items[j].field.id, message: `Superposición: «${items[i].field.label}» y «${items[j].field.label}» se cruzan.` });
      }
    }
  }

  // Campos fuera de la plantilla.
  items.forEach((item) => {
    const { ink } = item;
    if (ink.left < -1 || ink.top < -1 || ink.right > width + 1 || ink.bottom > height + 1) {
      warnings.push({ type: "overflow", fieldId: item.field.id, message: `«${item.field.label}» sale de los bordes de la plantilla.` });
    }
  });

  return { items, warnings, scale };
}

function layoutItem(ctx, field, record, scale, baseY) {
  const raw = getFieldRawText(field, record);
  if (!raw) return null;
  const font = getFontById(field.fontId);
  const units = tokenizeSegments(buildRichSegments(raw, field, record));
  const layout = layoutFieldText(ctx, field, units, font, scale);
  const x = field.x * scale;
  let top = baseY;
  if (layout.maxHeight > 0 && layout.height <= layout.maxHeight) {
    if (field.verticalAlign === "middle") top += (layout.maxHeight - layout.height) / 2;
    else if (field.verticalAlign === "bottom") top += layout.maxHeight - layout.height;
  }
  let inkLeft = Infinity;
  let inkRight = -Infinity;
  layout.lines.forEach((line) => {
    const justified = field.align === "justify" && !line.paragraphEnd && line.width < layout.maxWidth;
    const lineWidth = justified ? layout.maxWidth : line.width;
    line.startX = alignedStartX(x, lineWidth, field.align === "justify" ? "left" : field.align);
    const spaces = line.pieces.filter((piece) => piece.space).length;
    line.extraPerSpace = justified && spaces ? (layout.maxWidth - line.width) / spaces : 0;
    if (!line.blank) {
      inkLeft = Math.min(inkLeft, line.startX);
      inkRight = Math.max(inkRight, line.startX + lineWidth);
    }
  });
  if (!Number.isFinite(inkLeft)) {
    inkLeft = x;
    inkRight = x;
  }
  const boxLeft = alignedStartX(x, layout.maxWidth, field.align === "justify" ? "left" : field.align);
  return {
    field,
    font,
    layout,
    x,
    top,
    box: { left: boxLeft, top: baseY, width: layout.maxWidth, height: Math.max(layout.maxHeight, layout.height + (top - baseY)) },
    ink: { left: inkLeft, right: inkRight, top, bottom: top + layout.height },
  };
}

function drawLayoutItem(ctx, item) {
  const { field, layout, font } = item;
  const legacy = isLegacyTypography();
  const scaledSpacing = Number(field.letterSpacing || 0) * (item.scale || 1);
  ctx.save();
  ctx.fillStyle = field.color;
  ctx.textAlign = "left";
  ctx.textBaseline = legacy ? "top" : "alphabetic";
  const halfLeading = (layout.lineHeightPx - (layout.ascent + layout.descent)) / 2;
  layout.lines.forEach((line) => {
    if (line.blank) return;
    const lineTop = item.top + line.offset;
    const y = legacy ? lineTop : lineTop + halfLeading + layout.ascent;
    let currentX = line.startX;
    line.pieces.forEach((piece) => {
      if (!piece.space) {
        setCanvasFont(ctx, font, layout.size, piece.bold);
        drawText(ctx, piece.text, currentX, y, scaledSpacing);
      }
      currentX += piece.width + (piece.space ? line.extraPerSpace : 0);
    });
  });
  ctx.restore();
}

function renderCertificateToCanvas(record, canvas, { showSelection = false, isPreview = false } = {}) {
  const ctx = canvas.getContext("2d");
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  if (state.templateImage) ctx.drawImage(state.templateImage, 0, 0, width, height);
  else drawPlaceholderTemplate(ctx, width, height);

  const result = computeCertificateLayout(record, ctx, width, height);
  result.items.forEach((item) => {
    item.scale = result.scale;
    drawLayoutItem(ctx, item);
  });

  if (showSelection) drawSelectionOverlay(ctx, result);
  if (isPreview) {
    state.previewItems = result.items;
    state.previewScale = result.scale;
    state.currentWarnings = result.warnings;
    renderCurrentWarnings();
  }
  return result;
}

function drawSelectionOverlay(ctx, result) {
  const warned = new Set(result.warnings.map((warning) => warning.fieldId).filter(Boolean));
  result.items.forEach((item) => {
    const selected = item.field.id === state.selectedFieldId;
    if (!selected && !warned.has(item.field.id)) return;
    ctx.save();
    ctx.lineWidth = Math.max(2, 2 * result.scale);
    ctx.strokeStyle = warned.has(item.field.id) ? "rgba(214, 41, 25, 0.9)" : "rgba(46, 184, 114, 0.9)";
    if (!selected) ctx.setLineDash([10, 6]);
    const pad = 8 * result.scale;
    ctx.strokeRect(item.box.left - pad, item.box.top - pad, item.box.width + pad * 2, item.box.height + pad * 2);
    if (selected && item.layout.maxHeight > 0) {
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = "rgba(46, 120, 184, 0.7)";
      ctx.strokeRect(item.box.left, item.box.top, item.box.width, item.layout.maxHeight);
    }
    ctx.restore();
  });
}

function drawPlaceholderTemplate(ctx, width, height) {
  ctx.fillStyle = "#fffaf0";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "#ffbd32";
  ctx.lineWidth = 12;
  ctx.strokeRect(40, 40, width - 80, height - 80);
  ctx.fillStyle = "#d99000";
  ctx.font = `bold ${Math.round(width * 0.035)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("Sube una plantilla PNG", width / 2, Math.min(120, height * 0.08));
}

/* --------------------------------------------------------------------------
 * Vista previa y advertencias
 * ------------------------------------------------------------------------ */

function drawPreview() {
  syncCanvasSize();
  renderCertificateToCanvas(getCurrentRecord(), els.previewCanvas, { showSelection: true, isPreview: true });
  updateRecordIndicator();
}

function drawLargePreview() {
  if (!els.largePreviewCanvas || els.previewModal.hidden) return;
  renderCertificateToCanvas(getCurrentRecord(), els.largePreviewCanvas, { showSelection: false });
  updateRecordIndicator();
}

function renderCurrentWarnings() {
  const warnings = [...state.currentWarnings];
  const provisional = state.rows.length ? findProvisionalIssues(getCurrentRecord()) : [];
  provisional.forEach((message) => warnings.unshift({ type: "provisional", message }));
  if (!warnings.length) {
    els.layoutWarnings.className = "layout-warnings ok";
    els.layoutWarnings.innerHTML = state.rows.length ? "Sin advertencias para este registro." : "Vista previa con textos de ejemplo.";
    return;
  }
  els.layoutWarnings.className = "layout-warnings";
  els.layoutWarnings.innerHTML = `<strong>Advertencias de este registro:</strong><ul>${warnings.map((warning) => `<li class="warning-${warning.type}">${escapeHtml(warning.message)}</li>`).join("")}</ul>`;
}

function updatePreviewButton() {
  drawPreview();
  drawLargePreview();
  if (!state.rows.length || !state.templateDataUrl) {
    setGenerationStatus("Sube primero un Excel y una plantilla PNG para generar la vista previa.", true);
    return;
  }
  const count = state.currentWarnings.length;
  setGenerationStatus(count ? `Vista previa actualizada con ${count} advertencia(s). Revisa el recuadro debajo de la vista previa.` : "Vista previa actualizada sin advertencias.", Boolean(count));
}

function openLargePreview() {
  drawPreview();
  if (!state.rows.length || !state.templateDataUrl) {
    setGenerationStatus("Sube primero un Excel y una plantilla PNG para generar la vista previa.", true);
    return;
  }
  els.previewModal.hidden = false;
  document.body.classList.add("modal-open");
  syncCanvasSize();
  drawLargePreview();
}

function closeLargePreview() {
  els.previewModal.hidden = true;
  if (els.downloadModal?.hidden !== false) document.body.classList.remove("modal-open");
}

function openDownloadModal() {
  els.downloadModal.hidden = false;
  document.body.classList.add("modal-open");
}

function closeDownloadModal() {
  els.downloadModal.hidden = true;
  if (els.previewModal?.hidden !== false) document.body.classList.remove("modal-open");
}

/* --------------------------------------------------------------------------
 * Validación de lote y valores provisionales
 * ------------------------------------------------------------------------ */

function findProvisionalIssues(record) {
  const markers = state.config.validation?.provisionalMarkers || [];
  const issues = [];
  markers.forEach((marker) => {
    if (!marker?.column || !state.headers.includes(marker.column)) return;
    let regex;
    try {
      regex = new RegExp(marker.pattern || "\\bX\\b");
    } catch (error) {
      return;
    }
    const value = getRecordValue(record, marker.column);
    if (regex.test(value)) issues.push(`${marker.message || `La columna ${marker.column} contiene un valor provisional.`} Valor actual: “${value}”. Debe completarse antes de emitir certificados definitivos.`);
  });
  return issues;
}

function countProvisionalRecords() {
  return state.rows.filter((record) => findProvisionalIssues(record).length).length;
}

function renderProvisionalBanner() {
  const count = state.rows.length ? countProvisionalRecords() : 0;
  if (!count) {
    els.provisionalBanner.hidden = true;
    els.provisionalBanner.innerHTML = "";
    return;
  }
  const columns = [...new Set((state.config.validation?.provisionalMarkers || []).map((marker) => marker.column).filter((column) => state.headers.includes(column)))];
  const sample = getRecordValue(state.rows.find((record) => findProvisionalIssues(record).length), columns[0]);
  els.provisionalBanner.hidden = false;
  els.provisionalBanner.innerHTML = `
    <strong>Datos provisionales: no emitir como certificados definitivos.</strong>
    <span>${count} de ${state.rows.length} registro(s) tienen valores provisionales en ${escapeHtml(columns.join(", "))} (por ejemplo “${escapeHtml(sample)}”).
    Completa las cantidades reales en el Excel antes de generar los certificados finales. Si generas ahora, el ZIP se marcará como PROVISIONAL.</span>`;
}

function validateAllRecords() {
  const canvas = document.createElement("canvas");
  const size = state.templateImage ? state.templateSize : (state.config.referenceSize || DEFAULT_CANVAS_SIZE);
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  const rows = state.rows.length ? state.rows : [{}];
  const report = { total: state.rows.length, issueRecords: [], provisionalCount: 0, fieldStats: {}, missingColumns: [] };

  state.config.fields.filter((field) => field.visible && !field.template && field.column && state.headers.length && !state.headers.includes(field.column))
    .forEach((field) => report.missingColumns.push(`${field.label} → ${field.column}`));

  rows.forEach((record, index) => {
    const result = computeCertificateLayout(record, ctx, size.width, size.height);
    const warnings = result.warnings.filter((warning) => warning.type !== "font");
    const provisional = state.rows.length ? findProvisionalIssues(record) : [];
    if (provisional.length) report.provisionalCount += 1;
    if (warnings.length) {
      report.issueRecords.push({
        index,
        name: getIdentificationValue(record, "nameColumn") || `Registro ${index + 1}`,
        code: getIdentificationValue(record, "codeColumn"),
        warnings: warnings.map((warning) => warning.message),
      });
    }
    result.items.forEach((item) => {
      const stats = report.fieldStats[item.field.id] || { label: item.field.label, maxWidthRatio: 0, widthRecord: 0, maxHeightRatio: 0, heightRecord: 0, maxLines: 0, minSize: Infinity, hasHeight: item.layout.maxHeight > 0 };
      const widthRatio = item.layout.maxLineWidth / item.layout.maxWidth;
      if (widthRatio > stats.maxWidthRatio) Object.assign(stats, { maxWidthRatio: widthRatio, widthRecord: index });
      if (item.layout.maxHeight > 0) {
        const heightRatio = item.layout.height / item.layout.maxHeight;
        if (heightRatio > stats.maxHeightRatio) Object.assign(stats, { maxHeightRatio: heightRatio, heightRecord: index });
      }
      stats.maxLines = Math.max(stats.maxLines, item.layout.lines.filter((line) => !line.blank).length);
      stats.minSize = Math.min(stats.minSize, item.layout.size / result.scale);
      report.fieldStats[item.field.id] = stats;
    });
  });
  state.lastValidation = report;
  return report;
}

function renderValidationResults(report) {
  if (!report) {
    els.validationResults.innerHTML = "";
    els.validationResults.hidden = true;
    return;
  }
  els.validationResults.hidden = false;
  const okCount = report.total - report.issueRecords.length;
  const recordLabel = (index) => {
    const record = state.rows[index] || {};
    return `${index + 1}. ${getIdentificationValue(record, "nameColumn") || "Registro"}`;
  };
  const stats = Object.values(report.fieldStats).map((stat) => {
    const parts = [`ancho máx. ${Math.round(stat.maxWidthRatio * 100)}%`];
    if (stat.hasHeight) parts.push(`alto máx. ${Math.round(stat.maxHeightRatio * 100)}% (registro ${stat.heightRecord + 1})`);
    parts.push(`${stat.maxLines} línea(s) máx.`);
    if (Number.isFinite(stat.minSize)) parts.push(`tamaño mín. usado ${Math.round(stat.minSize * 10) / 10}px`);
    return `<li><strong>${escapeHtml(stat.label)}:</strong> ${escapeHtml(parts.join(" · "))}</li>`;
  }).join("");
  const issues = report.issueRecords.slice(0, 25).map((item) => `
    <li><button type="button" class="link-btn" data-goto-record="${item.index}">${escapeHtml(recordLabel(item.index))}${item.code ? ` · ${escapeHtml(item.code)}` : ""}</button>
      <ul>${item.warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join("")}</ul></li>`).join("");
  els.validationResults.innerHTML = `
    <p class="${report.issueRecords.length ? "validation-bad" : "validation-ok"}"><strong>${report.total} registro(s) revisados:</strong>
      ${okCount} sin desbordes ni superposiciones; ${report.issueRecords.length} con advertencias de diseño.
      ${report.provisionalCount ? `<br><strong>${report.provisionalCount} registro(s) con valores provisionales.</strong>` : ""}</p>
    ${report.missingColumns.length ? `<p class="validation-bad">Columnas no encontradas en el Excel: ${escapeHtml(report.missingColumns.join("; "))}</p>` : ""}
    <details ${report.issueRecords.length ? "open" : ""}><summary>Uso de espacio por campo (peor caso del lote)</summary><ul>${stats}</ul></details>
    ${issues ? `<details open><summary>Registros con advertencias${report.issueRecords.length > 25 ? " (primeros 25)" : ""}</summary><ul class="issue-list">${issues}</ul></details>` : ""}`;
}

/* --------------------------------------------------------------------------
 * Arrastre y teclado
 * ------------------------------------------------------------------------ */

function getCanvasPoint(event) {
  const rect = els.previewCanvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (els.previewCanvas.width / rect.width),
    y: (event.clientY - rect.top) * (els.previewCanvas.height / rect.height),
  };
}

function hitTestField(point) {
  const pad = 12 * state.previewScale;
  const hits = [...state.previewItems].reverse().filter((item) => {
    const { box } = item;
    return point.x >= box.left - pad && point.x <= box.left + box.width + pad && point.y >= box.top - pad && point.y <= box.top + box.height + pad;
  });
  if (!hits.length) return null;
  // Prioriza el campo cuyo texto real contiene el punto.
  const inkHit = hits.find((item) => point.x >= item.ink.left - pad && point.x <= item.ink.right + pad && point.y >= item.ink.top - pad && point.y <= item.ink.bottom + pad);
  return (inkHit || hits[0]).field.id;
}

function startDrag(event) {
  const point = getCanvasPoint(event);
  const hit = hitTestField(point);
  if (!hit) return;
  const field = getField(hit);
  state.selectedFieldId = hit;
  state.drag = { id: hit, startPoint: point, startX: field.x, startY: field.y, moved: false };
  els.previewCanvas.setPointerCapture(event.pointerId);
  els.previewCanvas.classList.add("dragging");
  els.previewCanvas.focus({ preventScroll: true });
  renderFieldList();
  renderFieldEditor();
  drawPreview();
}

function dragField(event) {
  if (!state.drag) return;
  const point = getCanvasPoint(event);
  const field = getField(state.drag.id);
  if (!field) return;
  const scale = state.previewScale || 1;
  field.x = Math.round(state.drag.startX + (point.x - state.drag.startPoint.x) / scale);
  field.y = Math.round(state.drag.startY + (point.y - state.drag.startPoint.y) / scale);
  state.drag.moved = true;
  updatePositionInputs(field);
  drawPreview();
  drawLargePreview();
}

function endDrag(event) {
  if (state.drag?.moved) {
    markZipOutdated();
    state.lastValidation = null;
  }
  if (state.drag && event?.pointerId !== undefined && els.previewCanvas.hasPointerCapture?.(event.pointerId)) {
    els.previewCanvas.releasePointerCapture(event.pointerId);
  }
  state.drag = null;
  els.previewCanvas.classList.remove("dragging");
}

function nudgeSelectedField(event) {
  const deltas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const delta = deltas[event.key];
  const field = getSelectedField();
  if (!delta || !field) return;
  event.preventDefault();
  const step = event.shiftKey ? 10 : 1;
  field.x += delta[0] * step;
  field.y += delta[1] * step;
  updatePositionInputs(field);
  configChanged();
}

function updatePositionInputs(field) {
  if (field.id !== state.selectedFieldId) return;
  const xInput = els.fieldEditor.querySelector('[data-prop="x"]');
  const yInput = els.fieldEditor.querySelector('[data-prop="y"]');
  if (xInput) xInput.value = String(Math.round(field.x));
  if (yInput) yInput.value = String(Math.round(field.y));
}

/* --------------------------------------------------------------------------
 * Generación de PDFs
 * ------------------------------------------------------------------------ */

async function waitForFonts() {
  if (document.fonts?.ready) await document.fonts.ready;
}

async function generateCertificates() {
  if (!validateBeforeGenerate()) return;
  await waitForFonts();

  const report = validateAllRecords();
  renderValidationResults(report);
  if (report.issueRecords.length) {
    const proceed = window.confirm(`${report.issueRecords.length} de ${report.total} registro(s) tienen advertencias de diseño (textos que exceden su espacio o campos superpuestos). Revisa “Validación del lote”.\n\n¿Generar de todos modos?`);
    if (!proceed) {
      setGenerationStatus("Generación cancelada. Revisa las advertencias de la validación del lote.", true);
      return;
    }
  }
  const provisional = report.provisionalCount > 0;
  if (provisional) {
    const proceed = window.confirm(`ATENCIÓN: ${report.provisionalCount} registro(s) contienen valores provisionales (por ejemplo “X jornadas (X)”).\n\nEstos certificados NO deben emitirse como definitivos. ¿Generar un lote de PRUEBA marcado como PROVISIONAL?`);
    if (!proceed) {
      setGenerationStatus("Generación cancelada: completa los valores provisionales en el Excel antes de emitir certificados definitivos.", true);
      return;
    }
  }

  els.generateBtn.disabled = true;
  els.downloadZipBtn.disabled = true;
  state.zipBlob = null;
  state.zipStale = false;
  els.progressBar.value = 0;
  const zip = new JSZip();
  const usedNames = new Set();

  try {
    for (let index = 0; index < state.rows.length; index += 1) {
      const record = state.rows[index];
      const pdfBlob = await createPdfForRecord(record);
      zip.file(buildPdfFileName(record, index, usedNames), pdfBlob);
      els.progressBar.value = Math.round(((index + 1) / state.rows.length) * 80);
      setGenerationStatus(`Generando PDF ${index + 1} de ${state.rows.length}…`);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    setGenerationStatus("Comprimiendo ZIP…");
    state.zipBlob = await zip.generateAsync({ type: "blob" }, (metadata) => {
      els.progressBar.value = 80 + Math.round(metadata.percent * 0.2);
    });
    state.zipName = `certificados-creamas-${new Date().toISOString().slice(0, 10)}${provisional ? "-PROVISIONAL" : ""}.zip`;
    els.progressBar.value = 100;
    state.zipStale = false;
    els.downloadZipBtn.disabled = false;
    const notes = [];
    if (report.issueRecords.length) notes.push(`${report.issueRecords.length} registro(s) con advertencias de diseño.`);
    if (provisional) notes.push(`Lote PROVISIONAL: ${report.provisionalCount} registro(s) con valores por completar; no emitir como definitivos.`);
    const fontNotes = [...new Set(state.currentWarnings.filter((warning) => warning.type === "font").map((warning) => warning.message))];
    notes.push(...fontNotes);
    setGenerationStatus(`ZIP listo con ${state.rows.length} certificado(s).${notes.length ? ` Aviso: ${notes.join(" ")}` : ""}`, Boolean(notes.length));
  } catch (error) {
    console.error(error);
    setGenerationStatus("Ocurrió un error al generar los certificados.", true);
  } finally {
    els.generateBtn.disabled = false;
  }
}

function buildPdfFileName(record, index, usedNames = new Set()) {
  const name = sanitizeFileName(getIdentificationValue(record, "nameColumn") || `certificado-${index + 1}`);
  const rawCode = getIdentificationValue(record, "codeColumn");
  const code = rawCode ? sanitizeFileName(rawCode) : "";
  let fileName = `${String(index + 1).padStart(3, "0")}-${name}${code ? `-${code}` : ""}.pdf`;
  let suffix = 2;
  while (usedNames.has(fileName)) {
    fileName = fileName.replace(/(-\d+)?\.pdf$/, `-${suffix}.pdf`);
    suffix += 1;
  }
  usedNames.add(fileName);
  return fileName;
}

function getPdfPageSpec(width, height) {
  if (state.config.pdf?.pageSize === "a4") {
    const portrait = height >= width;
    const pageWidth = portrait ? 210 : 297;
    const pageHeight = portrait ? 297 : 210;
    const imageRatio = width / height;
    const pageRatio = pageWidth / pageHeight;
    if (Math.abs(imageRatio / pageRatio - 1) <= 0.01) {
      return { orientation: portrait ? "portrait" : "landscape", unit: "mm", format: "a4", image: { x: 0, y: 0, width: pageWidth, height: pageHeight } };
    }
    const fit = imageRatio > pageRatio ? { width: pageWidth, height: pageWidth / imageRatio } : { width: pageHeight * imageRatio, height: pageHeight };
    return { orientation: portrait ? "portrait" : "landscape", unit: "mm", format: "a4", image: { x: (pageWidth - fit.width) / 2, y: (pageHeight - fit.height) / 2, ...fit } };
  }
  return { orientation: width >= height ? "landscape" : "portrait", unit: "px", format: [width, height], image: { x: 0, y: 0, width, height } };
}

async function createPdfForRecord(record) {
  const { jsPDF } = window.jspdf;
  const { width, height } = state.templateSize;
  const spec = getPdfPageSpec(width, height);
  const pdf = new jsPDF({ orientation: spec.orientation, unit: spec.unit, format: spec.format, compress: true });
  const canvas = renderCertificateImage(record);
  const imageData = canvas.toDataURL("image/png");
  pdf.addImage(imageData, "PNG", spec.image.x, spec.image.y, spec.image.width, spec.image.height);
  return pdf.output("blob");
}

// Mismo render que la vista previa (sin marcos de selección). Se usa para el PDF.
function renderCertificateImage(record) {
  const canvas = document.createElement("canvas");
  canvas.width = state.templateSize.width;
  canvas.height = state.templateSize.height;
  renderCertificateToCanvas(record, canvas, { showSelection: false });
  return canvas;
}

function validateBeforeGenerate() {
  if (!state.rows.length) {
    setGenerationStatus("Primero sube un Excel con datos.", true);
    return false;
  }
  if (!state.templateDataUrl) {
    setGenerationStatus("Primero sube una plantilla PNG.", true);
    return false;
  }
  if (!state.config.identification.nameColumn) {
    setGenerationStatus("Selecciona en “Columnas e identificación” la columna con el nombre completo: se usa para nombrar cada PDF aunque esté oculta en el certificado.", true);
    return false;
  }
  const unmapped = state.config.fields.filter((field) => field.visible && !field.template && !field.column).map((field) => field.label);
  if (unmapped.length) {
    setGenerationStatus(`Hay campos visibles sin columna asignada: ${unmapped.join(", ")}. Asígnales una columna o desmarca “Visible”.`, true);
    return false;
  }
  const missing = state.config.fields.filter((field) => field.visible && !field.template && !state.headers.includes(field.column)).map((field) => `${field.label} (${field.column})`);
  if (missing.length) {
    setGenerationStatus(`Estas columnas no existen en el Excel: ${missing.join(", ")}.`, true);
    return false;
  }
  return true;
}

function downloadZip() {
  if (!state.zipBlob) return;
  if (state.zipStale) setGenerationStatus("Descargando el último ZIP generado. Hay cambios pendientes; genera nuevamente para actualizarlo.", true);
  saveAs(state.zipBlob, state.zipName || `certificados-creamas-${new Date().toISOString().slice(0, 10)}.zip`);
  openDownloadModal();
}

/* --------------------------------------------------------------------------
 * Navegación y estado
 * ------------------------------------------------------------------------ */

function moveRecord(direction) {
  if (!state.rows.length) return;
  state.selectedRowIndex = (state.selectedRowIndex + direction + state.rows.length) % state.rows.length;
  drawPreview();
  drawLargePreview();
}

function getCurrentRecord() {
  return state.rows[state.selectedRowIndex] || {};
}

function updateRecordIndicator() {
  const text = state.rows.length ? `${state.selectedRowIndex + 1} / ${state.rows.length}` : "Sin datos";
  els.recordIndicator.textContent = text;
  if (els.largeRecordIndicator) els.largeRecordIndicator.textContent = text;
}

function updateStatus() {
  const ref = state.config.referenceSize;
  const id = state.config.identification;
  const webFont = getFontById(WEB_ATKINSON_ID);
  const lines = [
    `Excel: ${state.rows.length ? `${state.rows.length} fila(s), ${state.headers.length} columna(s)${state.selectedSheetName ? ` · hoja “${state.selectedSheetName}”` : ""}` : "pendiente"}`,
    `Plantilla PNG: ${state.templateDataUrl ? `${state.templateSize.width} × ${state.templateSize.height}px` : "pendiente"}`,
    `Configuración: ${state.config.name}${ref ? ` · referencia ${ref.width} × ${ref.height}px` : ""}`,
    `Nombre de archivos: ${id.nameColumn || "sin columna"}${id.codeColumn ? ` + ${id.codeColumn}` : ""}`,
    `Fuentes: ${uploadedFontCount() ? `${uploadedFontCount()} subida(s)` : "sin fuentes subidas"} · Atkinson Hyperlegible web: ${webFont?.loaded ? "disponible" : "no disponible (sube el .ttf)"}`,
    "Privacidad: Excel, PNG, fuentes, JSON y PDFs se procesan localmente; no se guardan en GitHub.",
  ];
  els.fileStatus.innerHTML = lines.map((line) => `<div>${escapeHtml(line)}</div>`).join("");
  renderProvisionalBanner();
}

function setGenerationStatus(message, isError = false) {
  els.generationStatus.textContent = message;
  els.generationStatus.style.color = isError ? "#b42318" : "";
}

/* --------------------------------------------------------------------------
 * Utilidades
 * ------------------------------------------------------------------------ */

function uploadedFontCount() {
  return state.fonts.filter((font) => !font.builtin).length;
}

function getFontById(id) {
  return state.fonts.find((font) => font.id === id) || state.fonts[0] || BUILTIN_FONTS[0];
}

function fontExists(id) {
  return state.fonts.some((font) => font.id === id);
}

function uniqueFontId(baseId) {
  let id = baseId;
  let suffix = 2;
  while (fontExists(id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }
  return id;
}

function uniqueId(baseId, usedIds) {
  let id = baseId;
  let suffix = 2;
  while (usedIds.has(id)) {
    id = `${baseId}_${suffix}`;
    suffix += 1;
  }
  return id;
}

function normalizeFontName(name) {
  return String(name || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\(.*?\)/g, "")
    .replace(/^font[-_ ]?/, "")
    .replace(/[^a-z0-9]+/g, "")
    .replace(/(regular|normal|book)$/, "");
}

function normalizeHeader(header) {
  return String(header).trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\s-]+/g, "_");
}

function sanitizeFileName(value) {
  return String(value || "certificado").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90) || "certificado";
}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

// Ganchos de prueba (solo lectura): permiten verificar en navegador que la vista previa y el PDF son idénticos.
window.__certificados = {
  state,
  exportableConfig,
  renderCertificateImage,
  validateAllRecords,
  buildPdfFileName,
  computeCertificateLayout,
};
