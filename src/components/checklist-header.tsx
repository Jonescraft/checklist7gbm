'use client';

import React, { useState } from 'react';
import { Input } from './ui/input';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Pen } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditableFieldProps {
  value: string;
  onValueChange: (newValue: string) => void;
  className?: string;
  placeholder?: string;
  isDate?: boolean;
}

const EditableField: React.FC<EditableFieldProps> = ({ value, onValueChange, className, placeholder, isDate = false }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentValue, setCurrentValue] = useState(value);

  const handleSave = () => {
    onValueChange(currentValue);
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <Input
        value={currentValue}
        onChange={(e) => setCurrentValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={(e) => e.key === 'Enter' && handleSave()}
        placeholder={placeholder}
        className={cn(className, isDate && 'w-48')}
        autoFocus
      />
    );
  }

  return (
    <div onClick={() => setIsEditing(true)} className={`${className} cursor-pointer min-h-[40px] flex items-center`}>
      {value || <span className="text-muted-foreground italic">{placeholder}</span>}
    </div>
  );
};


interface ChecklistHeaderProps {
  title: string;
  date: string;
  name: string;
  onTitleChange: (newTitle: string) => void;
  onDateChange: (newDate: string) => void;
  onNameChange: (newName: string) => void;
}

export function ChecklistHeader({ title, date, name, onTitleChange, onDateChange, onNameChange }: ChecklistHeaderProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [currentName, setCurrentName] = useState(name);

  const handleNameSave = () => {
    onNameChange(currentName);
    setIsEditingName(false);
  };
  
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex-1">
          {isEditingName ? (
             <Input
                value={currentName}
                onChange={(e) => setCurrentName(e.target.value)}
                onBlur={handleNameSave}
                onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
                placeholder="Nome da Viatura"
                className="text-lg font-bold"
                autoFocus
              />
          ) : (
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-foreground cursor-pointer" onClick={() => setIsEditingName(true)}>{name}</h2>
              <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground" onClick={() => setIsEditingName(true)}>
                <Pen size={14}/>
              </Button>
            </div>
          )}
          <EditableField
            value={title}
            onValueChange={onTitleChange}
            placeholder="Título do Checklist"
            className="text-sm text-muted-foreground"
          />
        </div>
        <EditableField
          value={date}
          onValueChange={onDateChange}
          placeholder={`DATA: ${new Date().toLocaleDateString('pt-BR')}`}
          className="text-lg font-bold text-destructive bg-destructive/10 px-3 py-1 rounded-md border border-destructive/20"
          isDate={true}
        />
      </CardContent>
    </Card>
  );
}
