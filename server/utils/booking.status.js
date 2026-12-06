export const STATUSES = ['pending', 'accepted', 'rejected', 'cancelled', 'in_progress', 'completed', 'confirmed'];

// status: { agla_status: kaun_kar_sakta_hai }
export const TRANSITIONS = {
  pending: { accepted: 'provider', rejected: 'provider', cancelled: 'customer' },
  accepted: { in_progress: 'provider' },
  in_progress: { completed: 'provider' },
  completed: { confirmed: 'customer' },
};

export const canTransition = (from, to, actor) => TRANSITIONS[from]?.[to] === actor;