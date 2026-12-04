import { previewIntervals, Rating, RATING_LABEL, whenAgain, type Grade, type StoredCard } from '../study/scheduler';
import { cx } from './ui';

const ORDER: Grade[] = [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as Grade[];

/** Four self-ratings in plain words, each showing when the item will come back. */
export function RatingButtons({ card, suggested, chosen, onPick, compact }: {
  card: StoredCard; suggested?: Grade; chosen?: Grade; onPick: (r: Grade) => void; compact?: boolean;
}) {
  const prev = previewIntervals(card);
  const active = chosen ?? suggested;
  return (
    <div className="grid grid-cols-2 gap-2">
      {ORDER.map((r) => (
        <button key={r} onClick={() => onPick(r)} aria-pressed={active === r}
          className={cx('rounded-xl border px-3 text-left transition', compact ? 'py-2' : 'py-3',
            active === r ? 'border-accent bg-accent text-surface dark:text-paper' : 'border-line bg-surface hover:bg-sunk')}>
          <span className="block text-sm font-semibold">{RATING_LABEL[r]}</span>
          <span className="block text-xs opacity-75">{whenAgain(prev[r])}</span>
        </button>
      ))}
    </div>
  );
}
