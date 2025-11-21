import type { ChecklistItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ChecklistStatsProps {
  items: ChecklistItem[];
}

export function ChecklistStats({ items }: ChecklistStatsProps) {
  const totalItems = items.length;
  const itemsSA = items.filter(item => item.estado === 'SA').length;
  const itemsCA = items.filter(item => item.estado === 'CA').length;

  const stats = [
    { label: 'Total de Itens', value: totalItems },
    { label: 'Sem Alteração', value: itemsSA },
    { label: 'Com Alteração', value: itemsCA, color: 'text-destructive' },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {stats.map(stat => (
        <Card key={stat.label}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stat.color || 'text-primary'}`}>
              {stat.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
