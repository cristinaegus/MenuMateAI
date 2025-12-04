import React from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download } from 'lucide-react';
import { DayPlan, MealType } from '../types';

interface PDFExporterProps {
  days: DayPlan[];
}

export const PDFExporter: React.FC<PDFExporterProps> = ({ days }) => {

  const generatePDF = () => {
    const doc = new jsPDF('l', 'mm', 'a4'); // Landscape

    // Header
    doc.setFontSize(22);
    doc.setTextColor(33, 33, 33);
    doc.text('Planificación de Menú Semanal', 14, 20);
    
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generado el: ${new Date().toLocaleDateString()}`, 14, 28);

    // Prepare table data
    // Columns: [Type, Mon, Tue, Wed, Thu, Fri, Sat, Sun]
    const head = [['Comida', ...days.map(d => d.name)]];
    
    const mealTypes = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER];
    const body = mealTypes.map(type => {
      const row: string[] = [type];
      days.forEach(day => {
        const dishName = day.meals[type]?.name || '-';
        row.push(dishName);
      });
      return row;
    });

    // Generate table
    autoTable(doc, {
      head: head,
      body: body,
      startY: 35,
      theme: 'grid',
      headStyles: {
        fillColor: [16, 185, 129], // Emerald 500
        textColor: 255,
        fontSize: 12,
        fontStyle: 'bold',
        halign: 'center',
        cellPadding: 4
      },
      bodyStyles: {
        fontSize: 10,
        cellPadding: 4,
        valign: 'middle'
      },
      columnStyles: {
        0: { fontStyle: 'bold', fillColor: [241, 245, 249], cellWidth: 30 }, // First col styling
      },
      styles: {
        lineColor: [203, 213, 225],
        lineWidth: 0.1,
      }
    });

    // Footer
    const finalY = (doc as any).lastAutoTable.finalY || 150;
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text('Planificado con MenuMate AI', 14, finalY + 10);

    doc.save('mi-menu-semanal.pdf');
  };

  return (
    <button
      onClick={generatePDF}
      className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition-colors shadow-sm font-medium"
    >
      <Download size={18} />
      <span>Descargar PDF</span>
    </button>
  );
};