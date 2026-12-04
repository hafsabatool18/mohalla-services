// Map each current status to allowed next statuses and their actors.
export const TRANSITIONS = {
  pending: { accepted: 'provider', rejected: 'provider', cancelled: 'customer' },
  accepted: { in_progress: 'provider' },
  in_progress: { completed: 'provider' },
  completed: { confirmed: 'customer' },
};

export const canTransition = (from, to, actor) => TRANSITIONS[from]?.[to] === actor;

// Return the actions available to this actor for the current status.
export const nextActions = (status, actor) =>
  Object.entries(TRANSITIONS[status] || {}).filter(([, who]) => who === actor).map(([to]) => to);

export const ACTION_LABELS = {
  accepted: 'Accept', rejected: 'Reject', cancelled: 'Cancel booking',
  in_progress: 'Start work', completed: 'Mark completed', confirmed: 'Confirm completion',
};
