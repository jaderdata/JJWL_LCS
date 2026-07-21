"use client";

interface ExportItem {
  id: string;
  eventName?: string;
  name: string;
  category: string;
  quantity: number;
  status: string;
  priority: string;
  carrier?: string;
}

export function ExportButtons({ itemsData, userName }: { itemsData: ExportItem[], userName: string }) {
  
  const handleExportCSV = async () => {
    if (itemsData && itemsData.length > 0) {
      const { default: Papa } = await import("papaparse");
      const csvData = itemsData.map(item => ({
        Event: item.eventName || "N/A",
        Name: item.name,
        Category: item.category,
        Qty: item.quantity,
        Status: item.status,
        Priority: item.priority,
        Carrier: item.carrier || "N/A"
      }));
      const csv = Papa.unparse(csvData);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.setAttribute("download", `JJWL_LOGISTICS_ITEMS_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleExportPDF = async () => {
    const { default: jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const doc = new jsPDF("landscape");

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.text("JJWL-LCS GLOBAL LOGISTICS REPORT", 14, 20);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`GENERATED ON: ${new Date().toLocaleString()}`, 14, 28);
    doc.text(`SYS.STATUS: ONLINE // ACCESS: ${userName.toUpperCase()}`, 14, 34);

    // Items Table
    if (itemsData && itemsData.length > 0) {
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("[ BILL OF MATERIALS ]", 14, 45);

      const tableColumn = ["Event", "Name", "Category", "Qty", "Status", "Priority", "Carrier"];
      const tableRows = itemsData.map(item => [
        (item.eventName || "N/A").toUpperCase(),
        item.name.toUpperCase(),
        item.category.toUpperCase(),
        item.quantity,
        item.status.toUpperCase(),
        item.priority.toUpperCase(),
        item.carrier || "N/A"
      ]);

      autoTable(doc, {
        startY: 50,
        head: [tableColumn],
        body: tableRows,
        theme: 'plain',
        styles: { font: 'courier', fontSize: 8, textColor: 20 },
        headStyles: { fillColor: 0, textColor: 255, fontStyle: 'bold' }
      });
    }

    doc.save(`JJWL_LOGISTICS_REPORT_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="flex gap-4">
      <button 
        onClick={handleExportCSV}
        className="border border-neutral-800 bg-neutral-900 text-white px-4 py-2 text-xs font-bold tracking-[0.2em] hover:bg-neutral-800 transition-colors"
      >
        [ EXPORT .CSV ]
      </button>
      <button 
        onClick={handleExportPDF}
        className="border border-neutral-800 bg-neutral-900 text-white px-4 py-2 text-xs font-bold tracking-[0.2em] hover:bg-neutral-800 transition-colors"
      >
        [ EXPORT .PDF ]
      </button>
    </div>
  );
}
