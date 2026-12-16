import { Badge } from '@/components/ui';
import type { RequestStatus } from '@/domain/types';

const MAP = {
  pending: { label: 'Aguardando resposta', tone: 'warning', icon: 'time-outline' },
  accepted: { label: 'Aceita · chat liberado', tone: 'success', icon: 'checkmark-circle-outline' },
  declined: { label: 'Recusada', tone: 'neutral', icon: 'close-circle-outline' },
} as const;

export function RequestStatusBadge({ status, short = false }: { status: RequestStatus; short?: boolean }) {
  const item = MAP[status];
  const label = short ? { pending: 'Pendente', accepted: 'Aceita', declined: 'Recusada' }[status] : item.label;
  return <Badge label={label} tone={item.tone} icon={item.icon} />;
}
