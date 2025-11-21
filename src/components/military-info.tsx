'use client';

import { ArrowRight } from 'lucide-react';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface MilitaryInfoProps {
  militaryPassing: string;
  militaryReceiving: string;
  onPassingChange: (value: string) => void;
  onReceivingChange: (value: string) => void;
}

export function MilitaryInfo({ militaryPassing, militaryReceiving, onPassingChange, onReceivingChange }: MilitaryInfoProps) {
  return (
    <div className="flex flex-col md:flex-row items-center gap-4 md:gap-2 w-full">
      <div className="w-full md:flex-1 space-y-2">
        <Label htmlFor="militaryPassing">Militar Passando:</Label>
        <Input
          id="militaryPassing"
          type="text"
          placeholder="Nome do militar"
          value={militaryPassing}
          onChange={(e) => onPassingChange(e.target.value)}
        />
      </div>

      <div className="mt-6 hidden md:block">
        <ArrowRight className="h-6 w-6 text-destructive animate-pulse" />
      </div>

      <div className="w-full md:flex-1 space-y-2">
        <Label htmlFor="militaryReceiving">Militar Recebendo:</Label>
        <Input
          id="militaryReceiving"
          type="text"
          placeholder="Nome do militar"
          value={militaryReceiving}
          onChange={(e) => onReceivingChange(e.target.value)}
        />
      </div>
    </div>
  );
}
