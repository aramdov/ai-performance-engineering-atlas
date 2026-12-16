import { ERAS } from '../constants/colors';
import type { Filters } from '../types/graph';
import { Icon } from './Icon';

export function TemporalFilter({ era, change }: { era: Filters['era']; change: (era: Filters['era']) => void }) {
  return <label className="era dock" data-active={era !== 'all'}>
    <Icon name="calendar" size={16} />
    <select value={era} aria-label="Filter by era" onChange={e => change(e.target.value as Filters['era'])}>
      <option value="all">All eras</option>
      {Object.entries(ERAS).map(([id, label]) => <option value={id} key={id}>{label}</option>)}
    </select>
    <Icon name="down" size={14} />
  </label>;
}
