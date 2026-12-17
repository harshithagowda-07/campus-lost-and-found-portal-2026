import React from 'react';
import { SearchX, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  title?: string;
  description?: string;
  onReset?: () => void;
  actionText?: string;
  actionLink?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No reports found',
  description = 'Try adjusting your search terms or filters to find what you are looking for.',
  onReset,
  actionText,
  actionLink,
}) => {
  return (
    <div className="text-center py-16 px-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm max-w-lg mx-auto my-6">
      <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
        <SearchX className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-semibold text-slate-800 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 mb-6 max-w-sm mx-auto">{description}</p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {onReset && (
          <button
            onClick={onReset}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            Clear Filters
          </button>
        )}
        {actionText && actionLink && (
          <Link
            to={actionLink}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-campus-600 hover:bg-campus-700 rounded-lg transition-colors shadow-sm"
          >
            <PlusCircle className="w-4 h-4" /> {actionText}
          </Link>
        )}
      </div>
    </div>
  );
};
