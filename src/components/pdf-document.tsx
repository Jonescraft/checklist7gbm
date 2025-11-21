'use client';

import React, { useEffect, useMemo } from 'react';
import type { Checklist } from '@/lib/types';
import Image from 'next/image';

interface PdfDocumentProps {
  checklist: Checklist;
  onRendered: () => void;
}

export function PdfDocument({ checklist, onRendered }: PdfDocumentProps) {

  useEffect(() => {
    // This effect runs after the component has mounted and rendered.
    // It signals to the parent that it's ready to be captured by html2canvas.
    onRendered();
  }, [onRendered]);

  const totalItems = checklist.items.length;
  const itemsSA = useMemo(() => checklist.items.filter(item => item.estado === 'SA').length, [checklist.items]);
  const itemsCA = useMemo(() => checklist.items.filter(item => item.estado === 'CA').length, [checklist.items]);

  const stats = [
    { label: 'Total de Itens', value: totalItems },
    { label: 'Sem Alteração', value: itemsSA },
    { label: 'Com Alteração', value: itemsCA },
  ];

  return (
    <div style={{ width: '800px', padding: '40px', backgroundColor: 'white', fontFamily: 'Inter, sans-serif', color: '#333' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <img src="/7gbm.png?v=3" alt="Logo 7º GBM" style={{ width: '60px', height: '60px', margin: '0 auto 15px' }} />
        <h1 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>Estado do Amapá</h1>
        <h2 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>Corpo de Bombeiros Militar</h2>
        <h3 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>7º Grupamento Bombeiros Militar</h3>
      </div>
      
      {/* Checklist Title and Date */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', padding: '10px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid #e5e7eb' }}>
        <div>
           <h4 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>{checklist.name}</h4>
           <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{checklist.title}</p>
        </div>
        <p style={{ fontSize: '14px', fontWeight: 'bold', color: '#ef4444' }}>{checklist.date}</p>
      </div>

      {/* Military Info */}
      <div style={{ marginBottom: '20px', padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
        <p style={{ fontSize: '14px', margin: '0 0 5px 0' }}><strong>Militar Passando:</strong> {checklist.militaryPassing || 'N/A'}</p>
        <p style={{ fontSize: '14px', margin: 0 }}><strong>Militar Recebendo:</strong> {checklist.militaryReceiving || 'N/A'}</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px' }}>
        {stats.map(stat => (
          <div key={stat.label} style={{ flex: 1, padding: '15px', border: '1px solid #e5e7eb', borderRadius: '8px', textAlign: 'center' }}>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 5px 0' }}>{stat.label}</p>
            <p style={{ fontSize: '24px', fontWeight: 'bold', color: stat.label === 'Com Alteração' ? '#ef4444' : '#1565C0', margin: 0 }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
        <thead>
          <tr style={{ backgroundColor: '#1565C0', color: 'white' }}>
            {checklist.columns.map(col => (
              <th key={col.id} style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>{col.label}</th>
            ))}
            <th style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>Imagem</th>
          </tr>
        </thead>
        <tbody>
          {checklist.items.map((item, index) => (
            <tr key={item.id} style={{ backgroundColor: index % 2 === 0 ? 'white' : '#f9fafb' }}>
               {checklist.columns.map(col => (
                 <td key={col.id} style={{ border: '1px solid #ddd', padding: '8px', fontWeight: col.id === 'estado' && item.estado === 'CA' ? 'bold' : 'normal', color: col.id === 'estado' && item.estado === 'CA' ? '#ef4444' : 'inherit' }}>
                    {/* @ts-ignore */}
                    {item[col.id]}
                  </td>
               ))}
              <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center', verticalAlign: 'middle' }}>
                {item.imagem ? (
                  <img src={item.imagem} alt="" style={{ maxWidth: '60px', maxHeight: '60px', borderRadius: '4px', display: 'inline-block' }} />
                ) : 'Sem imagem'}
              </td>
            </tr>
          ))}
          {checklist.items.length === 0 && (
             <tr>
                <td colSpan={checklist.columns.length + 1} style={{ border: '1px solid #ddd', padding: '20px', textAlign: 'center', color: '#6b7280' }}>Nenhum item no checklist.</td>
             </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
