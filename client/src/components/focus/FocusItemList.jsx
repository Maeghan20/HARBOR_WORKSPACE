import { Bookmark } from 'lucide-react';
import FocusItemCard from './FocusItemCard';
import EmptyState from '../shared/EmptyState';

export default function FocusItemList({
  items = [],
  onPriorityChange,
  onCategoryChange,
  onSnoozeClick,
  onToggleComplete,
  onRemove,
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="No items match this view"
        description="Save messages from any channel or direct message to prioritise them here without losing context."
      />
    );
  }

  return (
    <div className="space-y-2.5">
      {items.map((item) => (
        <FocusItemCard
          key={item._id}
          item={item}
          onPriorityChange={onPriorityChange}
          onCategoryChange={onCategoryChange}
          onSnoozeClick={onSnoozeClick}
          onToggleComplete={onToggleComplete}
          onRemove={onRemove}
        />
      ))}
    </div>
  );
}
