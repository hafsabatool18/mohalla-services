const colors = {
  pending: 'badge-warning', accepted: 'badge-info', in_progress: 'badge-info', completed: 'badge-accent',
  confirmed: 'badge-success', rejected: 'badge-error', cancelled: 'badge-ghost',
  approved: 'badge-success', open: 'badge-warning', resolved: 'badge-success',
};

const StatusBadge = ({ status }) => (
  <span className={`badge ${colors[status] || 'badge-ghost'} capitalize`}>{status.replace('_', ' ')}</span>
);

export default StatusBadge;