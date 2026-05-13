import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as xlsx from 'xlsx';

export const exportToPDF = (headers: string[], data: any[][], filename: string, title?: string) => {
  const doc = new jsPDF();
  
  // Header / Logo area
  doc.setFillColor(99, 102, 241); // Indigo 500
  doc.rect(0, 0, 210, 30, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('FUJITECH', 14, 20);
  
  if (title) {
    doc.setTextColor(30, 41, 59); // Slate 800
    doc.setFontSize(16);
    doc.setFont('helvetica', 'normal');
    doc.text(title, 14, 45);
    
    // Add date
    const dateFormatted = new Date().toLocaleString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139); // Slate 500
    doc.text(`Document généré le ${dateFormatted}`, 14, 52);
  }

  autoTable(doc, {
    head: [headers],
    body: data,
    startY: title ? 60 : 40,
    theme: 'grid',
    headStyles: {
      fillColor: [99, 102, 241],
      textColor: 255,
      fontSize: 10,
      fontStyle: 'bold',
      halign: 'left',
    },
    bodyStyles: {
      fontSize: 9,
      textColor: 50,
      lineColor: [226, 232, 240], // slate 200
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252], // slate 50
    },
  });

  // Add footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // Slate 400
    doc.text(
      `Page ${i} / ${pageCount}`,
      doc.internal.pageSize.width - 20,
      doc.internal.pageSize.height - 10,
      { align: 'right' }
    );
    doc.text(
      'Fujitech IT Management System',
      14,
      doc.internal.pageSize.height - 10
    );
  }

  doc.save(`${filename}.pdf`);
};

export const exportToExcel = (data: any[], filename: string) => {
  const worksheet = xlsx.utils.json_to_sheet(data);
  const workbook = xlsx.utils.book_new();
  
  // Custom column widths calculation
  const objectMaxLength: number[] = []; 
  for (let i = 0; i < data.length; i++) {
    const value = Object.values(data[i]);
    for (let j = 0; j < value.length; j++) {
      if (typeof value[j] === "number") {
        objectMaxLength[j] = Math.max(objectMaxLength[j] || 0, 10);
      } else {
        const xlObj = value[j] ? value[j].toString() : "";
        objectMaxLength[j] = Math.max(objectMaxLength[j] || 0, xlObj.length);
      }
    }
  }

  const wscols = objectMaxLength.map((w) => { return { width: Math.min(w + 5, 50) }; });
  worksheet["!cols"] = wscols;

  xlsx.utils.book_append_sheet(workbook, worksheet, "Données");
  
  xlsx.writeFile(workbook, `${filename}.xlsx`);
};

export const importFromExcel = async (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = xlsx.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = xlsx.utils.sheet_to_json(worksheet);
        resolve(json);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};
