'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AppHeader } from '@/components/layout/app-header';
import { ChecklistComponent } from '@/components/checklist';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Plus, X, Copy, LogIn } from 'lucide-react';
import type { Checklist, ChecklistItem } from '@/lib/types';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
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
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';
import { useAuth, useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { initiateAnonymousSignIn, setDocumentNonBlocking, addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { initialChecklists } from '@/lib/initial-data';
import { signOut } from 'firebase/auth';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();

  const checklistsRef = useMemoFirebase(() => user ? collection(firestore, 'users', user.uid, 'checklists') : null, [firestore, user]);
  const { data: checklists, isLoading: isLoadingChecklists } = useCollection<Checklist>(checklistsRef);

  const [activeTab, setActiveTab] = useState<string>('');
  const [checklistToRemove, setChecklistToRemove] = useState<string | null>(null);
  const { toast } = useToast();
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [editingTabName, setEditingTabName] = useState('');

  // Set initial active tab
  useEffect(() => {
    if (checklists && checklists.length > 0 && !activeTab) {
      setActiveTab(checklists[0].id);
    }
  }, [checklists, activeTab]);

  // Adjust active tab if it's removed or on initial load
  useEffect(() => {
    if (checklists) {
      if (checklists.length > 0 && !checklists.some(c => c.id === activeTab)) {
        setActiveTab(checklists[0].id);
      } else if (checklists.length === 0) {
        setActiveTab('');
      }
    }
  }, [checklists, activeTab]);

  const handleUpdateChecklist = useCallback(async (updatedChecklist: Checklist) => {
    if (!user || !updatedChecklist.id) return;
    const checklistDocRef = doc(firestore, 'users', user.uid, 'checklists', updatedChecklist.id);
    
    const dataToSave = {
      ...updatedChecklist,
      columns: updatedChecklist.columns || [
        { id: 'numero', label: 'Nº' },
        { id: 'qtd', label: 'QTD' },
        { id: 'item', label: 'Item' },
        { id: 'estado', label: 'Estado' },
        { id: 'motivo', label: 'Motivo da Alteração' },
      ]
    };
    // The id is the document name, so it doesn't need to be in the document data
    delete (dataToSave as any).id;

    setDocumentNonBlocking(checklistDocRef, dataToSave, { merge: true });
  }, [firestore, user]);

  const addChecklist = async () => {
    if (!user) return;
    const newChecklist: Omit<Checklist, 'id'> = {
      name: `Nova Aba ${checklists ? checklists.length + 1 : 1}`,
      title: 'CHECKLIST',
      date: `DATA: ${new Date().toLocaleDateString('pt-BR')}`,
      militaryPassing: '',
      militaryReceiving: '',
      items: [],
      columns: [
        { id: 'numero', label: 'Nº' },
        { id: 'qtd', label: 'QTD' },
        { id: 'item', label: 'Item' },
        { id: 'estado', label: 'Estado' },
        { id: 'motivo', label: 'Motivo da Alteração' },
      ],
      userId: user.uid,
    };
    
    if (checklistsRef) {
      const newDocRef = await addDocumentNonBlocking(checklistsRef, newChecklist);
      if(newDocRef) {
        setActiveTab(newDocRef.id);
      }
    }
  };
  
  const confirmRemoveChecklist = async () => {
    if (!checklistToRemove || !user) return;
    const checklistDocRef = doc(firestore, 'users', user.uid, 'checklists', checklistToRemove);
    await deleteDocumentNonBlocking(checklistDocRef);
    setChecklistToRemove(null);
  };

  const handleTabNameChange = (id: string, newName: string) => {
    if (!user) return;
    const checklistDocRef = doc(firestore, 'users', user.uid, 'checklists', id);
    updateDocumentNonBlocking(checklistDocRef, { name: newName });
  };
  
  const handleStartEditing = (checklist: Checklist) => {
    setEditingTabId(checklist.id);
    setEditingTabName(checklist.name);
  };

  const handleFinishEditing = () => {
    if (editingTabId && editingTabName.trim() !== '' && user) {
      handleTabNameChange(editingTabId, editingTabName.trim());
    }
    setEditingTabId(null);
    setEditingTabName('');
  };

  const handleDuplicateChecklist = async (checklistId: string) => {
    if(!checklists || !checklistsRef) return;
    const checklistToDuplicate = checklists.find(c => c.id === checklistId);
    if (!checklistToDuplicate) return;
    
    // Create new unique IDs for each item in the duplicated checklist
    const newItems = checklistToDuplicate.items.map(item => ({
      ...item,
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }));

    const duplicatedChecklistData: Omit<Checklist, 'id'> = {
      ...checklistToDuplicate,
      name: `${checklistToDuplicate.name} (Cópia)`,
      items: newItems,
    };
     delete (duplicatedChecklistData as any).id;

    const newDocRef = await addDocumentNonBlocking(checklistsRef, duplicatedChecklistData);
    if(newDocRef) {
      setActiveTab(newDocRef.id);
    }
    toast({
      title: "Aba Duplicada",
      description: `A aba "${checklistToDuplicate.name}" foi duplicada com sucesso.`
    });
  };

  const handleCopyItemToChecklist = useCallback(async (itemToCopy: ChecklistItem, targetChecklistId: string) => {
    if(!checklists || !user) return;
    const targetChecklist = checklists.find(c => c.id === targetChecklistId);
    if (!targetChecklist) return;

    const newItem: ChecklistItem = {
      ...itemToCopy,
      id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      numero: (targetChecklist.items.length + 1).toString(),
    };
    
    const updatedItems = [...targetChecklist.items, newItem];
    const checklistDocRef = doc(firestore, 'users', user.uid, 'checklists', targetChecklistId);
    await updateDocumentNonBlocking(checklistDocRef, { items: updatedItems });

    toast({
      title: "Item Copiado",
      description: `O item "${itemToCopy.item}" foi copiado para a aba "${targetChecklist.name}".`
    });
  }, [checklists, firestore, user, toast]);

  const handleLogin = () => {
    initiateAnonymousSignIn(auth);
  };
  
  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
      // Reset any local state if needed
      setActiveTab('');
    }
  };

  const seedInitialData = async () => {
    if (!user || !checklistsRef) return;
    toast({ title: 'Criando dados iniciais...', description: 'Aguarde um momento.' });
    for (const checklist of initialChecklists) {
      const data = { ...checklist, userId: user.uid };
      delete (data as any).id; 
      await addDocumentNonBlocking(checklistsRef, data);
    }
    toast({ title: 'Dados criados!', description: 'Seus checklists de exemplo estão prontos.' });
  }

  if (isUserLoading || (user && isLoadingChecklists)) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
        <AppHeader />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <h2 className="text-2xl font-bold">Bem-vindo ao FireCheck</h2>
          <p className="text-muted-foreground">Faça login para salvar e acessar seus checklists.</p>
          <Button onClick={handleLogin} size="lg">
            <LogIn className="mr-2" />
            Entrar (Anônimo)
          </Button>
        </main>
         <footer className="mt-auto bg-muted py-4 px-4 text-center text-sm text-muted-foreground">
            <p>Desenvolvido por SD BM M. Jones</p>
            <p>Corpo de Bombeiros Militar do Amapá</p>
         </footer>
      </div>
    );
  }

  if (checklists && checklists.length === 0) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-background">
        <AppHeader user={user} onSignOut={handleSignOut} />
        <main className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <h2 className="text-2xl font-bold">Nenhum checklist encontrado</h2>
          <p className="text-muted-foreground">Deseja criar os checklists de exemplo?</p>
          <Button onClick={seedInitialData} size="lg">
            <Plus className="mr-2" />
            Criar Checklists de Exemplo
          </Button>
        </main>
         <footer className="mt-auto bg-muted py-4 px-4 text-center text-sm text-muted-foreground">
            <p>Desenvolvido por SD BM M. Jones</p>
            <p>Corpo de Bombeiros Militar do Amapá</p>
         </footer>
      </div>
    );
  }
  
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <AppHeader user={user} onSignOut={handleSignOut} />
      <main className="flex-1">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="bg-primary">
            <ScrollArea className="w-full whitespace-nowrap" orientation="horizontal">
              <div className="flex items-center px-2 sm:px-4">
                <TabsList className="bg-primary border-none p-0">
                  {checklists && checklists.map(checklist => (
                    <div key={checklist.id} className="relative group">
                      <TabsTrigger
                        value={checklist.id}
                        onDoubleClick={() => handleStartEditing(checklist)}
                        className="rounded-none border-b-2 border-transparent bg-primary px-4 py-3 pr-12 text-primary-foreground/70 shadow-none data-[state=active]:border-accent data-[state=active]:bg-primary-foreground/5 data-[state=active]:text-primary-foreground data-[state=active]:shadow-none"
                      >
                        {editingTabId === checklist.id ? (
                          <Input
                            type="text"
                            value={editingTabName}
                            onChange={(e) => setEditingTabName(e.target.value)}
                            onBlur={handleFinishEditing}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleFinishEditing();
                              if (e.key === 'Escape') {
                                setEditingTabId(null);
                                setEditingTabName('');
                              }
                            }}
                            className="h-6 bg-transparent text-primary-foreground border-accent focus:ring-accent"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        ) : (
                          <span>{checklist.name}</span>
                        )}
                      </TabsTrigger>
                      
                      <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center opacity-0 group-hover:opacity-100">
                         <button
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            handleDuplicateChecklist(checklist.id);
                          }}
                          className="flex h-5 w-5 items-center justify-center rounded-full bg-black/20 text-primary-foreground hover:bg-black/40"
                          aria-label={`Duplicar ${checklist.name}`}
                          title="Duplicar Aba"
                        >
                          <Copy size={12} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            e.preventDefault();
                            if (checklists.length > 1) {
                              setChecklistToRemove(checklist.id);
                            } else {
                              toast({
                                title: 'Não é possível remover',
                                description: 'É necessário manter pelo menos um checklist.',
                                variant: 'destructive'
                              });
                            }
                          }}
                          className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/20 text-primary-foreground hover:bg-black/40"
                          aria-label={`Remover ${checklist.name}`}
                          title="Remover Aba"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </TabsList>
                <Button 
                  onClick={addChecklist} 
                  size="icon" 
                  variant="ghost" 
                  className="ml-2 h-8 w-8 flex-shrink-0 text-primary-foreground/70 hover:bg-primary-foreground/10 hover:text-primary-foreground"
                >
                  <Plus size={16} />
                </Button>
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </div>

          {checklists && checklists.map(checklist => (
            <TabsContent key={checklist.id} value={checklist.id} className="mt-0">
              <ChecklistComponent
                checklist={checklist}
                allChecklists={checklists}
                onUpdate={handleUpdateChecklist}
                onNameChange={(newName) => handleTabNameChange(checklist.id, newName)}
                onCopyItem={handleCopyItemToChecklist}
              />
            </TabsContent>
          ))}
        </Tabs>
      </main>

      <footer className="mt-auto bg-muted py-4 px-4 text-center text-sm text-muted-foreground">
        <p>Desenvolvido por SD BM M. Jones</p>
        <p>Corpo de Bombeiros Militar do Amapá</p>
      </footer>

      <AlertDialog open={!!checklistToRemove} onOpenChange={(open) => !open && setChecklistToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso removerá permanentemente o checklist.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setChecklistToRemove(null)}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRemoveChecklist} className="bg-destructive hover:bg-destructive/90">
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
