/* VISION Notebook PDF editor: typed text + freehand ink, saved locally and exported into the PDF. */
(function () {
  "use strict";
  const PDF_URL = "/VISION-Personal-Growth-Notebook.pdf";
  const PDF_LIB_URL = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
  let activeTool = "view", activePage = 1, drawing = null, editorReady = false;
  function tr(en, ar) { return typeof window.t === "function" ? window.t(en, ar) : en; }
  function annotationStore() {
    if (!data.notebookPdfAnnotations || typeof data.notebookPdfAnnotations !== "object") data.notebookPdfAnnotations = {};
    return data.notebookPdfAnnotations;
  }
  function persist() {
    try {
      if (typeof saveData === "function") saveData();
      else localStorage.setItem("visionNotebookPdfAnnotations", JSON.stringify(annotationStore()));
      const status = document.getElementById("notebookPdfStatus");
      if (status) status.textContent = tr("Your writing is saved on this device.", "تم حفظ كتاباتك على هذا الجهاز.");
    } catch (error) {
      console.error("VISION notebook save failed", error);
      const status = document.getElementById("notebookPdfStatus");
      if (status) status.textContent = tr("Could not save. Check available device storage.", "تعذر الحفظ. تحقق من مساحة التخزين المتاحة.");
    }
  }
  function pageItems(pageNo) {
    const store = annotationStore();
    return store[String(pageNo)] || (store[String(pageNo)] = []);
  }
  function setTool(tool) {
    activeTool = tool;
    document.querySelectorAll("[data-pdf-tool]").forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.pdfTool === tool)));
    document.querySelectorAll(".pdf-annotation-layer").forEach((canvas) => {
      canvas.style.pointerEvents = tool === "view" ? "none" : "auto";
      canvas.style.touchAction = tool === "view" ? "pan-y" : "none";
      canvas.style.cursor = tool === "pen" ? "crosshair" : tool === "eraser" ? "cell" : tool === "text" ? "text" : "default";
    });
    const hint = document.getElementById("pdfEditorHint");
    if (hint) hint.textContent = tool === "text" ? tr("Scroll through the notebook. Choose Add text or Pen only when you want to write.", "تصفّح الدفتر. اختر إضافة نص أو قلم فقط عندما ترغب في الكتابة.")
      : tool === "pen" ? tr("Drawing mode: use your finger, stylus or mouse. Choose Scroll to move through pages.", "وضع الرسم: استخدم إصبعك أو القلم. اختر تمرير للتنقل بين الصفحات.")
      : tool === "eraser" ? tr("Tap a mark to remove it, or use Undo.", "اضغط على علامة لإزالتها، أو استخدم تراجع.")
      : tr("Viewing mode.", "وضع العرض.");
  }
  function drawItem(ctx, item, width, height) {
    if (item.type === "stroke" && Array.isArray(item.points) && item.points.length) {
      ctx.save(); ctx.strokeStyle = item.color || "#245c3b"; ctx.lineWidth = (item.width || 0.004) * width;
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
      item.points.forEach((point, index) => { const x = point.x * width, y = point.y * height; if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      if (item.points.length === 1) ctx.lineTo(item.points[0].x * width + 0.1, item.points[0].y * height + 0.1);
      ctx.stroke(); ctx.restore();
    } else if (item.type === "text") {
      ctx.save();
      const size = Math.max(12, (item.size || 0.035) * width);
      ctx.font = size + 'px Arial, "Noto Naskh Arabic", sans-serif';
      ctx.fillStyle = item.color || "#17251d";
      const rtl = /[\u0600-\u06ff]/.test(item.text || "");
      ctx.direction = rtl ? "rtl" : "ltr"; ctx.textAlign = rtl ? "right" : "left";
      const x = item.x * width, y = item.y * height;
      String(item.text || "").split(/\r?\n/).forEach((line, index) => ctx.fillText(line, x, y + index * size * 1.35, width * 0.82));
      ctx.restore();
    }
  }
  function redraw(pageNo) {
    const layer = document.querySelector('.pdf-annotation-layer[data-page="' + pageNo + '"]');
    if (!layer) return;
    const ctx = layer.getContext("2d"); ctx.clearRect(0, 0, layer.width, layer.height);
    pageItems(pageNo).forEach((item) => drawItem(ctx, item, layer.width, layer.height));
  }
  function pointFromEvent(event, canvas) {
    const rect = canvas.getBoundingClientRect();
    return { x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) };
  }
  function nearestItemIndex(items, point) {
    let best = -1, bestDistance = 0.035;
    items.forEach((item, index) => {
      const points = item.type === "stroke" ? item.points : [{ x: item.x, y: item.y }];
      points.forEach((p) => { const d = Math.hypot(p.x - point.x, (p.y - point.y) * 1.4); if (d < bestDistance) { best = index; bestDistance = d; } });
    });
    return best;
  }
  function attachLayer(canvas, pageNo) {
    const wrap = canvas.parentElement;
    if (!wrap || wrap.querySelector(".pdf-annotation-layer")) return;
    wrap.style.position = "relative";
    const layer = document.createElement("canvas");
    layer.className = "pdf-annotation-layer"; layer.dataset.page = String(pageNo);
    layer.width = canvas.width; layer.height = canvas.height;
    layer.style.cssText = "position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y;pointer-events:none;";
    wrap.appendChild(layer);
    layer.addEventListener("pointerdown", (event) => {
      if (activeTool === "view") return;
      const point = pointFromEvent(event, layer); activePage = pageNo;
      layer.setPointerCapture(event.pointerId);
      if (activeTool === "text") {
        const value = window.prompt(tr("Write your text (Arabic or English):", "اكتب النص (بالعربية أو الإنجليزية):"));
        if (value && value.trim()) {
          pageItems(pageNo).push({ type: "text", text: value.trim(), x: point.x, y: point.y, size: 0.035, color: "#17251d" });
          redraw(pageNo); persist();
        }
      } else if (activeTool === "pen") {
        drawing = { type: "stroke", color: "#245c3b", width: 0.004, points: [point] };
        pageItems(pageNo).push(drawing); redraw(pageNo);
      } else if (activeTool === "eraser") {
        const items = pageItems(pageNo), index = nearestItemIndex(items, point);
        if (index >= 0) { items.splice(index, 1); redraw(pageNo); persist(); }
      }
    });
    layer.addEventListener("pointermove", (event) => {
      if (!drawing || activeTool !== "pen" || !layer.hasPointerCapture(event.pointerId)) return;
      drawing.points.push(pointFromEvent(event, layer)); redraw(pageNo);
    });
    const finish = () => { if (drawing) { drawing = null; persist(); } };
    layer.addEventListener("pointerup", finish); layer.addEventListener("pointercancel", finish);
    redraw(pageNo);
  }
  function addEditorToolbar() {
    const toolbar = document.querySelector("#notebookPdfViewer .pdf-viewer-toolbar");
    if (!toolbar || document.getElementById("pdfEditorTools")) return;
    const tools = document.createElement("div");
    tools.id = "pdfEditorTools"; tools.className = "pdf-editor-tools";
    tools.innerHTML =
      '<div class="pdf-editor-tool-row">' +
      '<button type="button" class="btn btn-secondary btn-small" data-pdf-tool="view" aria-pressed="true">' + tr("↕ Scroll", "↕ تمرير") + '</button>' +
      '<button type="button" class="btn btn-secondary btn-small" data-pdf-tool="text" aria-pressed="false">' + tr("＋ Add text", "＋ إضافة نص") + '</button>' +
      '<button type="button" class="btn btn-secondary btn-small" data-pdf-tool="pen" aria-pressed="false">' + tr("✎ Pen", "✎ قلم") + '</button>' +
      '<button type="button" class="btn btn-secondary btn-small" data-pdf-tool="eraser" aria-pressed="false">' + tr("⌫ Erase", "⌫ مسح") + '</button>' +
      '<button type="button" class="btn btn-quiet btn-small" id="pdfUndo">' + tr("↶ Undo", "↶ تراجع") + '</button>' +
      '<button type="button" class="btn btn-primary btn-small" id="pdfSaveDownload">' + tr("↓ Download filled PDF", "↓ تنزيل الدفتر المكتمل") + '</button>' +
      '</div><div class="pdf-editor-hint" id="pdfEditorHint">' + tr("Tap a page to add typed text.", "اضغط على الصفحة لإضافة نص.") + '</div>';
    toolbar.insertAdjacentElement("afterend", tools);
    tools.querySelectorAll("[data-pdf-tool]").forEach((button) => button.addEventListener("click", () => setTool(button.dataset.pdfTool)));
    document.getElementById("pdfUndo").addEventListener("click", () => {
      const items = pageItems(activePage); if (items.length) { items.pop(); redraw(activePage); persist(); }
    });
    document.getElementById("pdfSaveDownload").addEventListener("click", exportFilledPdf);
    setTool("view");
  }
  async function loadPdfLib() {
    if (window.PDFLib) return window.PDFLib;
    await new Promise((resolve, reject) => {
      const script = document.createElement("script"); script.src = PDF_LIB_URL;
      script.onload = resolve; script.onerror = () => reject(new Error("PDF export library unavailable. Connect once to load it for offline use."));
      document.head.appendChild(script);
    });
    if (!window.PDFLib) throw new Error("PDF export library did not initialize");
    return window.PDFLib;
  }
  function makeExportCanvas(items, width, height) {
    const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext("2d"); items.forEach((item) => drawItem(ctx, item, width, height)); return canvas;
  }
  async function exportFilledPdf() {
    const status = document.getElementById("notebookPdfStatus"), button = document.getElementById("pdfSaveDownload");
    try {
      if (button) button.disabled = true;
      if (status) status.textContent = tr("Preparing your completed notebook…", "جارٍ تجهيز دفترك المكتمل…");
      const PDFLib = await loadPdfLib();
      const response = await fetch(PDF_URL); if (!response.ok) throw new Error("Could not load the original notebook PDF");
      const pdfDoc = await PDFLib.PDFDocument.load(await response.arrayBuffer()), pages = pdfDoc.getPages();
      let added = 0;
      for (let index = 0; index < pages.length; index++) {
        const items = pageItems(index + 1); if (!items.length) continue;
        const page = pages[index], size = page.getSize(), width = 1400, height = Math.round(width * size.height / size.width);
        const png = await pdfDoc.embedPng(makeExportCanvas(items, width, height).toDataURL("image/png"));
        page.drawImage(png, { x: 0, y: 0, width: size.width, height: size.height }); added++;
      }
      const blob = new Blob([await pdfDoc.save()], { type: "application/pdf" }), url = URL.createObjectURL(blob);
      const link = document.createElement("a"); link.href = url; link.download = "VISION-Completed-Notebook.pdf";
      document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
      if (status) status.textContent = tr("Your completed PDF is ready (" + added + " edited pages).", "دفترك المكتمل جاهز (" + added + " صفحات معدّلة).");
    } catch (error) {
      console.error("VISION PDF export failed", error);
      if (status) status.textContent = tr("PDF export needs the editor library. Connect to the internet once, then try again.", "يتطلب تصدير PDF تحميل مكتبة التحرير. اتصل بالإنترنت مرة واحدة ثم حاول مجدداً.");
    } finally { if (button) button.disabled = false; }
  }
  const originalLoader = window.loadNotebookPdfPages;
  if (typeof originalLoader === "function") {
    window.loadNotebookPdfPages = async function (container, status) {
      await originalLoader(container, status);
      if (!document.getElementById("notebookPdfViewer")) return;
      addEditorToolbar();
      container.querySelectorAll(".pdf-page-wrap > canvas:not(.pdf-annotation-layer)").forEach((canvas, index) => attachLayer(canvas, index + 1));
      editorReady = true;
    };
  }
  const originalOpen = window.openNotebookPdf;
  if (typeof originalOpen === "function") window.openNotebookPdf = function () { originalOpen(); if (editorReady) addEditorToolbar(); };
  const originalClose = window.closeNotebookPdf;
  if (typeof originalClose === "function") window.closeNotebookPdf = function () { editorReady = false; drawing = null; originalClose(); };
})();