import { Badge } from '@/components/ui';

export function SlotsBadge({ left, total }: { left: number; total: number }) {
  if (left === 0) return <Badge label="Vagas esgotadas" tone="neutral" icon="close-circle-outline" />;
  return (
    <Badge
      label={`${left === 1 ? 'Resta' : 'Restam'} ${left} de ${total} ${total === 1 ? 'vaga' : 'vagas'}`}
      tone={left === 1 ? 'warning' : 'primary'}
      icon="people-outline"
    />
  );
}
