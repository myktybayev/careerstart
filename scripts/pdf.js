async function downloadResultPdf(report) {
  const filename = `CareerStart_${(report.name || "result").replace(/\s+/g, "_")}.pdf`;
  const jsPdfRef = window.jspdf && window.jspdf.jsPDF;
  const html2canvasRef = window.html2canvas;

  if (!jsPdfRef || !html2canvasRef) {
    alert("PDF генерациясы үшін кітапханалар жүктелмеді.");
    return;
  }

  const target = document.querySelector(".result-page");
  if (!target) {
    alert("Нәтиже аймағы табылмады.");
    return;
  }
  try {
    const canvas = await html2canvasRef(target, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      allowTaint: true,
      imageTimeout: 0,
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPdfRef("p", "pt", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const margin = 24;
    const usableWidth = pageWidth - margin * 2;
    const imgHeight = (canvas.height * usableWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = margin;

    pdf.addImage(imgData, "PNG", margin, position, usableWidth, imgHeight);
    heightLeft -= pageHeight - margin * 2;

    while (heightLeft > 0) {
      position = margin - (imgHeight - heightLeft);
      pdf.addPage();
      pdf.addImage(imgData, "PNG", margin, position, usableWidth, imgHeight);
      heightLeft -= pageHeight - margin * 2;
    }

    pdf.save(filename);
  } catch (error) {
    const pdf = new jsPdfRef({ unit: "pt", format: "a4" });
    pdf.setFontSize(14);
    pdf.text("CareerStart Result", 40, 50);
    pdf.setFontSize(11);
    pdf.text(`Student: ${report.name || "-"}`, 40, 80);
    pdf.text(`Grade: ${report.grade || "-"}`, 40, 98);
    pdf.text(`Date: ${report.date || "-"}`, 40, 116);
    pdf.text(`Top match: ${report.topPairLabel || "-"}`, 40, 134);
    pdf.text(
      "Note: Visual capture failed on this device/browser, fallback text PDF generated.",
      40,
      160,
      { maxWidth: 500 }
    );
    pdf.save(filename);
    alert("PDF визуал режимі ашылмады, резервті PDF жүктелді.");
    console.error("PDF capture error:", error);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const button = document.getElementById("downloadPdfBtn");
  if (!button) return;
  if (button.dataset.pdfBound === "1") return;
  button.dataset.pdfBound = "1";

  button.addEventListener("click", () => {
    const raw = localStorage.getItem("careerStartResultV1");
    const report = raw ? JSON.parse(raw) : { name: "result" };
    downloadResultPdf(report);
  });
});
