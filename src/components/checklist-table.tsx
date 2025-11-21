'use client';

import React, { useState } from 'react';
import type { ChangeEvent } from 'react';
import type { Checklist, ChecklistItem, Column } from '@/lib/types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogTrigger } from './ui/dialog';
import { Trash2, Camera, Expand, X, MoreVertical, Copy } from 'lucide-react';
import Image from 'next/image';
import { Card } from './ui/card';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuPortal
} from "@/components/ui/dropdown-menu";


interface ChecklistTableProps {
  items: ChecklistItem[];
  columns: Column[];
  allChecklists: Checklist[];
  currentChecklistId: string;
  onItemsChange: (items: ChecklistItem[]) => void;
  onColumnsChange: (columns: Column[]) => void;
  onCopyItem: (item: ChecklistItem, targetChecklistId: string) => void;
}

const EditableHeader: React.FC<{
  column: Column;
  columns: Column[];
  onColumnLabelChange: (columnId: Column['id'], newLabel: string) => void;
  onColumnRemove: (columnId: Column['id']) => void;
}> = ({ column, columns, onColumnLabelChange, onColumnRemove }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(column.label);
  const [columnToRemove, setColumnToRemove] = useState<string | null>(null);

  const uneditableColumns = ['numero', 'qtd', 'item', 'estado', 'motivo'];

  const handleSave = () => {
    onColumnLabelChange(column.id, label);
    setIsEditing(false);
  };

  const handleDoubleClick = () => {
    if (!uneditableColumns.includes(column.id)) {
      setIsEditing(true);
    }
  }

  const confirmRemoveColumn = () => {
    if (columnToRemove) {
      onColumnRemove(columnToRemove);
      setColumnToRemove(null);
    }
  };

  return (
    <>
      <div className="relative group flex items-center justify-center h-full w-full">
        {isEditing ? (
          <Input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={handleSave}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSave();
              if (e.key === 'Escape') {
                setLabel(column.label);
                setIsEditing(false);
              }
            }}
            className="h-8 bg-transparent font-semibold text-primary-foreground text-center"
            autoFocus
          />
        ) : (
          <div onDoubleClick={handleDoubleClick} className={cn("h-full w-full font-semibold text-primary-foreground text-center flex items-center justify-center", { "cursor-pointer": !uneditableColumns.includes(column.id) })}>
            {column.label}
          </div>
        )}
        {!uneditableColumns.includes(column.id) && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setColumnToRemove(column.id);
            }}
            className="absolute right-0 top-1/2 -translate-y-1/2 flex h-4 w-4 items-center justify-center rounded-full bg-black/20 text-primary-foreground opacity-0 group-hover:opacity-100 hover:bg-black/40"
            aria-label={`Remover ${column.label}`}
          >
            <X size={12} />
          </button>
        )}
      </div>

      <AlertDialog open={!!columnToRemove} onOpenChange={(open) => !open && setColumnToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Coluna?</AlertDialogTitle>
            <AlertDialogDescription>
              Você tem certeza que quer remover a coluna "{columns.find(c => c.id === columnToRemove)?.label}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setColumnToRemove(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemoveColumn} className="bg-destructive hover:bg-destructive/90">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};


export function ChecklistTable({ items, columns, allChecklists, currentChecklistId, onItemsChange, onColumnsChange, onCopyItem }: ChecklistTableProps) {
  const [itemToRemove, setItemToRemove] = useState<string | null>(null);

  const handleItemChange = (id: string, field: keyof ChecklistItem, value: any) => {
    const newItems = items.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    );
    onItemsChange(newItems);
  };
  
  const handleCustomItemChange = (id: string, columnId: string, value: any) => {
    const newItems = items.map(item =>
      item.id === id ? { ...item, [columnId]: value } : item
    );
    onItemsChange(newItems);
  };

  const confirmRemoveItem = () => {
    if (!itemToRemove) return;
    const newItems = items.filter(item => item.id !== itemToRemove).map((item, index) => ({
      ...item,
      numero: (index + 1).toString()
    }));
    onItemsChange(newItems);
    setItemToRemove(null);
  };
  
  const handleColumnLabelChange = (columnId: Column['id'], newLabel: string) => {
    const newColumns = columns.map(c => c.id === columnId ? { ...c, label: newLabel } : c);
    onColumnsChange(newColumns);
  }
  
  const handleColumnRemove = (columnId: string) => {
    const newColumns = columns.filter(c => c.id !== columnId);
    onColumnsChange(newColumns);
  };


  const handleImageUpload = (id: string, event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (e) => {
        handleItemChange(id, 'imagem', e.target?.result as string);
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center h-24 flex items-center justify-center text-muted-foreground rounded-lg border border-dashed">
        Nenhum item adicionado. Clique em "Adicionar Item" para começar.
      </div>
    );
  }

  const defaultColumns = ['numero', 'qtd', 'item', 'estado', 'motivo'];
  const otherChecklists = allChecklists.filter(c => c.id !== currentChecklistId);


  return (
    <>
    <Card>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-primary hover:bg-primary">
              {columns.map(col => (
                <TableHead key={col.id} className={cn("px-2 whitespace-nowrap text-center align-middle h-14", {
                    "w-16": col.id === 'qtd' || col.id === 'numero',
                    "w-20": col.id === 'estado',
                    "w-48": col.id === 'item',
                    "w-64": col.id === 'motivo',
                 })}>
                   <EditableHeader column={col} columns={columns} onColumnLabelChange={handleColumnLabelChange} onColumnRemove={handleColumnRemove} />
                </TableHead>
              ))}
              <TableHead className="px-2 text-center whitespace-nowrap text-primary-foreground align-middle h-14 w-28"><div className="font-semibold text-primary-foreground flex items-center justify-center h-full">Imagem</div></TableHead>
              <TableHead className="px-2 text-right whitespace-nowrap text-primary-foreground align-middle h-14 w-20"><div className="font-semibold text-primary-foreground flex items-center justify-center h-full">Ações</div></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, index) => (
              <TableRow key={item.id} className={cn(
                { 'bg-destructive/10': item.estado === 'CA' },
                { 'odd:bg-white even:bg-muted/50': item.estado !== 'CA' }
              )}>
                {columns.map(col => (
                  <TableCell key={`${item.id}-${col.id}`} className={cn("px-2 align-middle", {
                      "w-16": col.id === 'qtd' || col.id === 'numero',
                      "w-20": col.id === 'estado',
                      "w-48": col.id === 'item',
                      "w-64": col.id === 'motivo',
                   })}>
                    {col.id === 'estado' ? (
                       <Select
                         value={item.estado}
                         onValueChange={(value: 'SA' | 'CA') => handleItemChange(item.id, 'estado', value)}
                       >
                         <SelectTrigger className={cn('w-full', {
                            'text-destructive font-bold': item.estado === 'CA',
                            'bg-transparent': item.estado !== 'CA' && index % 2 !== 0
                          })}>
                           <SelectValue />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="SA">SA</SelectItem>
                           <SelectItem value="CA" className="text-destructive">CA</SelectItem>
                         </SelectContent>
                       </Select>
                    ) : col.id === 'motivo' ? (
                      <Textarea
                        value={item[col.id]}
                        onChange={(e) => handleItemChange(item.id, col.id as keyof ChecklistItem, e.target.value)}
                        placeholder="Especifique o motivo..."
                        disabled={item.estado !== 'CA'}
                        className="min-h-[40px] border-transparent hover:border-border focus:border-primary bg-transparent"
                      />
                    ) : (col.id === 'numero' || col.id === 'qtd' || col.id === 'item') ? (
                       <Input
                        value={item[col.id as keyof ChecklistItem]}
                        onChange={(e) => handleItemChange(item.id, col.id as keyof ChecklistItem, e.target.value)}
                        className={cn("border-transparent hover:border-border focus:border-primary bg-transparent", { "text-center": col.id === 'qtd' || col.id === 'numero', "font-bold": col.id === 'numero'})}
                        readOnly={col.id === 'numero'}
                      />
                    ) : defaultColumns.includes(col.id) ? null : (
                      <Input
                        value={item[col.id] || ''}
                        onChange={(e) => handleCustomItemChange(item.id, col.id, e.target.value)}
                        className="border-transparent hover:border-border focus:border-primary bg-transparent"
                      />
                    )}
                  </TableCell>
                ))}
                <TableCell className="text-center px-2 align-middle w-28">
                  <Dialog>
                    {item.imagem ? (
                      <div className="group relative mx-auto h-16 w-16">
                        <Image src={item.imagem} alt={`Imagem para ${item.item}`} layout="fill" objectFit="cover" className="rounded-md" />
                        <DialogTrigger asChild>
                          <div className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-md bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                            <Expand className="h-6 w-6 text-white" />
                          </div>
                        </DialogTrigger>
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute -right-2 -top-2 h-5 w-5 opacity-0 group-hover:opacity-100"
                          onClick={() => handleItemChange(item.id, 'imagem', undefined)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <Button asChild variant="outline" size="icon">
                          <label htmlFor={`upload-${item.id}-desktop`} className="cursor-pointer">
                            <Camera className="h-4 w-4" />
                          </label>
                        </Button>
                        <Input id={`upload-${item.id}-desktop`} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(item.id, e)} />
                      </>
                    )}
                    <DialogContent className="max-w-4xl">
                      {item.imagem && <Image src={item.imagem} alt={`Imagem ampliada para ${item.item}`} width={1200} height={800} className="w-full h-auto object-contain rounded-md"/>}
                    </DialogContent>
                  </Dialog>
                </TableCell>
                <TableCell className="text-right px-2 align-middle w-20">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                          <Copy className="mr-2 h-4 w-4" />
                          <span>Copiar para...</span>
                        </DropdownMenuSubTrigger>
                        <DropdownMenuPortal>
                          <DropdownMenuSubContent>
                            {otherChecklists.length > 0 ? otherChecklists.map(c => (
                              <DropdownMenuItem key={c.id} onSelect={() => onCopyItem(item, c.id)}>
                                {c.name}
                              </DropdownMenuItem>
                            )) : <DropdownMenuItem disabled>Nenhuma outra aba</DropdownMenuItem>}
                          </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                      </DropdownMenuSub>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-destructive" onSelect={() => setItemToRemove(item.id)}>
                         <Trash2 className="mr-2 h-4 w-4" />
                         Remover
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>

    <AlertDialog open={!!itemToRemove} onOpenChange={(open) => !open && setItemToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso removerá permanentemente o item do checklist.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setItemToRemove(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemoveItem} className="bg-destructive hover:bg-destructive/90">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
