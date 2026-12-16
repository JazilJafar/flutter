// Why a user can't get an item right now, or null if they can.
export function blocker(item, w, owned) {
  if (item.requires_approved && w.approved < 1) return 'Needs an approved project';
  if (w.downloads < item.min_downloads) return `Needs ${item.min_downloads}+ downloads`;
  if (item.per_user_limit != null && owned >= item.per_user_limit) return 'Already claimed';
  if (w.balance < item.price) return `${item.price - w.balance} more coins needed`;
  return null;
}
