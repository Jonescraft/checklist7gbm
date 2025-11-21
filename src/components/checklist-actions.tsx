'use client';

import React, { useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Button } from '@/components/ui/button';
import { Plus, FileDown, Loader2 } from 'lucide-react';
import type { Checklist, ChecklistItem, Column } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { PdfDocument } from './pdf-document';
import { createRoot } from 'react-dom/client';

interface ChecklistActionsProps {
  checklist: Checklist;
  onUpdate: (checklist: Checklist) => void;
}

export function ChecklistActions({ checklist, onUpdate }: ChecklistActionsProps) {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const { toast } = useToast();

  const handleAddItem = () => {
    const newItem: ChecklistItem = {
      id: `item-${Date.now()}`,
      numero: (checklist.items.length + 1).toString(),
      qtd: '1',
      item: '',
      estado: 'SA',
      motivo: '',
    };
    onUpdate({ ...checklist, items: [...checklist.items, newItem] });
  };
  
  const handleAddColumn = () => {
    const newColumnId = `col-${Date.now()}`;
    const newColumn: Column = {
      id: newColumnId,
      label: 'Nova Coluna'
    };
    
    // Add the new column to the checklist's columns array
    const updatedColumns = [...checklist.columns, newColumn];
    
    // Ensure all items have a default value for this new column
    const updatedItems = checklist.items.map(item => ({
      ...item,
      [newColumnId]: ''
    }));

    onUpdate({ ...checklist, columns: updatedColumns, items: updatedItems });
  };
  
  const exportToPDF = async () => {
    setIsGeneratingPdf(true);
    toast({
      title: "Gerando PDF...",
      description: "Aguarde um momento enquanto preparamos seu documento.",
    });

    const tempContainer = document.createElement('div');
    tempContainer.style.position = 'fixed';
    tempContainer.style.left = '-9999px';
    tempContainer.style.top = '0';
    document.body.appendChild(tempContainer);
    
    const root = createRoot(tempContainer);
    
    await new Promise<void>((resolve) => {
      root.render(<PdfDocument checklist={checklist} onRendered={resolve} />);
    });
    
    try {
      const canvas = await html2canvas(tempContainer.firstChild as HTMLElement, {
        scale: 2,
        useCORS: true,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / canvasHeight;
      const imgWidth = pdfWidth;
      const imgHeight = imgWidth / ratio;
      
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = -pdfHeight + (imgHeight - heightLeft);
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pdfHeight;
      }
      
      pdf.save(`checklist-${checklist.name.replace(/\s+/g, '_')}.pdf`);
      
      toast({
        title: "PDF Gerado!",
        description: "Seu checklist foi exportado com sucesso.",
      });

    } catch (error) {
      console.error("Error generating PDF:", error);
      toast({
        variant: "destructive",
        title: "Erro ao gerar PDF",
        description: "Não foi possível gerar o documento. Tente novamente.",
      });
    } finally {
      root.unmount();
      document.body.removeChild(tempContainer);
      setIsGeneratingPdf(false);
    }
  };


  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleAddItem}>
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Item
        </Button>
        <Button onClick={handleAddColumn}>
          <Plus className="mr-2 h-4 w-4" />
          Adicionar Coluna
        </Button>
        <Button onClick={exportToPDF} disabled={isGeneratingPdf} className="bg-accent text-accent-foreground hover:bg-accent/90">
          {isGeneratingPdf ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <FileDown className="mr-2 h-4 w-4" />
          )}
          Exportar PDF
        </Button>
      </div>
    </>
  );
}
