import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Tag, ArrowRight, ShieldCheck } from 'lucide-react';
import { Item } from '../../types';
import { StatusBadge } from './StatusBadge';
import { ItemPhoto } from './ItemPhoto';
import { formatDate, truncateText } from '../../lib/utils';

interface ItemCardProps {
  item: Item;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item }) => {
  const isFound = item.report_type === 'found';

  return (
    <div className="group bg-white rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col overflow-hidden">
      <div className="relative h-44 bg-slate-100 overflow-hidden">
        <ItemPhoto
          path={item.image_path}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-xs ${
              isFound
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 text-white'
            }`}
          >
            {isFound ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5" /> Found
              </>
            ) : (
              'Lost'
            )}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          <StatusBadge status={item.status} type="item" />
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-semibold text-slate-900 text-base group-hover:text-campus-700 transition-colors line-clamp-1 mb-1.5">
          {item.title}
        </h3>

        <p className="text-slate-600 text-xs line-clamp-2 mb-4 flex-1">
          {truncateText(item.description, 120)}
        </p>

        <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{item.category}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{item.location}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{formatDate(item.incident_date)}</span>
          </div>
        </div>
      </div>

      <div className="px-4 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between">
        <span className="text-[11px] text-slate-500">Private submission</span>
        <Link
          to={`/items/${item.id}`}
          className="inline-flex items-center text-xs font-semibold text-campus-700 hover:text-campus-900"
        >
          View Status <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </Link>
      </div>
    </div>
  );
};
