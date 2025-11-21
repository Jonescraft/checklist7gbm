'use client';

import type { Checklist, ChecklistItem } from '@/lib/types';
import { ChecklistHeader } from './checklist-header';
import { MilitaryInfo } from './military-info';
import { ChecklistStats } from './checklist-stats';
import { ChecklistTable } from './checklist-table';
import { ChecklistActions } from './checklist-actions';
import { Card, CardContent } from '@/components/ui/card';

interface ChecklistComponentProps {
  checklist: Checklist;
  allChecklists: Checklist[];
  onUpdate: (checklist: Checklist) => void;
  onNameChange: (newName: string) => void;
  onCopyItem: (item: ChecklistItem, targetChecklistId: string) => void;
}

export function ChecklistComponent({ checklist, allChecklists, onUpdate, onNameChange, onCopyItem }: ChecklistComponentProps) {
  
  const handleUpdate = <K extends keyof Checklist>(key: K, value: Checklist[K]) => {
    onUpdate({ ...checklist, [key]: value });
  };
  
  return (
    <div className="p-4 md:p-6 space-y-4">
      <ChecklistHeader
        title={checklist.title}
        date={checklist.date}
        name={checklist.name}
        onTitleChange={(newTitle) => handleUpdate('title', newTitle)}
        onDateChange={(newDate) => handleUpdate('date', newDate)}
        onNameChange={onNameChange}
      />
      <Card>
        <CardContent className="p-4">
          <MilitaryInfo
            militaryPassing={checklist.militaryPassing}
            militaryReceiving={checklist.militaryReceiving}
            onPassingChange={(val) => handleUpdate('militaryPassing', val)}
            onReceivingChange={(val) => handleUpdate('militaryReceiving', val)}
          />
        </CardContent>
      </Card>

      <ChecklistStats items={checklist.items} />

      <ChecklistActions
        checklist={checklist}
        onUpdate={onUpdate}
      />

      <ChecklistTable
        items={checklist.items}
        columns={checklist.columns}
        allChecklists={allChecklists}
        currentChecklistId={checklist.id}
        onItemsChange={(newItems) => handleUpdate('items', newItems)}
        onColumnsChange={(newColumns) => handleUpdate('columns', newColumns)}
        onCopyItem={onCopyItem}
      />
    </div>
  );
}
