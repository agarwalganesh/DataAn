
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Download, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const DownloadButtons = ({ elementId, reportTitle = 'analytics-report' }) => {
  
  const handlePNGDownload = async () => {
    const element = document.getElementById(elementId);
    if (!element) {
      toast.error('Visual display element not found for export');
      return;
    }

    const toastId = toast.loading('Rendering high-res PNG canvas...');
    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#020617', // Match dashboard background
        scale: 2, // Double DPI quality
        useCORS: true,
        logging: false,
      });

      const imgUri = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = imgUri;
      downloadLink.download = `${reportTitle}-${Date.now()}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);

      toast.success('PNG downloaded successfully!', { id: toastId });
    } catch (error) {
      console.error('PNG Export Failure:', error);
      toast.error('Failed to export PNG image.', { id: toastId });
    }
  };

  const handlePDFDownload = async () => {
    const element = document.getElementById(elementId);
    if (!element) {
      toast.error('Visual display element not found for export');
      return;
    }

    const toastId = toast.loading('Compiling print layout for PDF...');
    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#020617',
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      
      // Setup A4 landscape document
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      
      // Calculate aspect ratio fitting widths
      const margins = 10;
      const printWidth = pageWidth - (margins * 2);
      const printHeight = (canvas.height * printWidth) / canvas.width;
      
      const verticalOffset = printHeight < pageHeight 
        ? (pageHeight - printHeight) / 2 
        : margins;

      doc.addImage(imgData, 'PNG', margins, verticalOffset, printWidth, printHeight);
      doc.save(`${reportTitle}-${Date.now()}.pdf`);

      toast.success('PDF report exported successfully!', { id: toastId });
    } catch (error) {
      console.error('PDF Export Failure:', error);
      toast.error('Failed to export PDF file.', { id: toastId });
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        onClick={handlePNGDownload}
        className="glass-btn-secondary text-xs py-2 px-4 flex items-center gap-1.5"
      >
        <Download className="w-3.5 h-3.5" />
        Export PNG Image
      </button>
      <button
        onClick={handlePDFDownload}
        className="glass-btn-secondary text-xs py-2 px-4 flex items-center gap-1.5"
      >
        <FileText className="w-3.5 h-3.5 text-indigo-400" />
        Export PDF Report
      </button>
    </div>
  );
};

export default DownloadButtons;
