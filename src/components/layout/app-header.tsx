import React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';

interface AppHeaderProps {
  user?: any; // Could be firebase.User | null
  onSignOut?: () => void;
}

export function AppHeader({ user, onSignOut }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-4 bg-destructive px-4 py-3 text-destructive-foreground shadow-md sm:px-6">
      <div className="flex items-center gap-3">
        <div className="relative h-12 w-12">
          <Image 
            src="/7gbm.png?v=3" 
            alt="Logo 7º GBM" 
            width={48}
            height={48}
            className="object-contain"
          />
        </div>
        <div className="flex flex-col">
          <h1 className="text-xs font-bold uppercase leading-tight tracking-wider">
            <span className="block">Estado do Amapá</span>
            <span className="block">Corpo de Bombeiros Militar</span>
            <span className="block">7º Grupamento Bombeiros Militar</span>
          </h1>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {user && onSignOut && (
          <Button onClick={onSignOut} variant="ghost" size="sm" className="text-destructive-foreground hover:bg-destructive-foreground/10 hover:text-white">
            <LogOut className="mr-2 h-4 w-4" />
            Sair
          </Button>
        )}
      </div>
    </header>
  );
}
