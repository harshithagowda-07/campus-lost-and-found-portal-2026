import React from 'react';
import { ITEM_STATUS_LABELS, CLAIM_STATUS_LABELS } from '../../lib/constants';
import { ItemStatus, ClaimStatus } from '../../types';

interface StatusBadgeProps {
  status: ItemStatus | ClaimStatus | string;
  type?: 'item' | 'claim';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  type = 'item',
  className = '',
}) => {
  const dictionary = type === 'item' ? ITEM_STATUS_LABELS : CLAIM_STATUS_LABELS;
  const config = dictionary[status] || {
    label: status.replace('_', ' '),
    color: 'text-slate-700 border-slate-200',
    bg: 'bg-slate-100',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.bg} ${config.color} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {config.label}
    </span>
  );
};
