/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Trash2, Clock, Eye, Trophy } from "lucide-react";
import { HistoryItem } from "../types";
import { motion } from "motion/react";

interface HistoryListProps {
  items: HistoryItem[];
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onOpenRanker?: () => void;
}

export default function HistoryList({ items, onSelect, onDelete, onClearAll, onOpenRanker }: HistoryListProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-10 bg-slate-900/10 border border-slate-900 rounded-xl p-6" id="history-empty">
        <Clock className="w-8 h-8 text-slate-700 mx-auto mb-3" />
        <h4 className="text-sm font-display font-medium text-slate-400">
          No tienes evaluaciones recientes
        </h4>
        <p className="text-xs text-slate-600 mt-1">
          Las fotos que subas y califiques aparecerán en este historial local.
        </p>
      </div>
    );
  }

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (e) {
      return "Hace poco";
    }
  };

  const getBadgeColor = (score: number) => {
    if (score >= 80) return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    if (score >= 60) return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    return "bg-rose-500/10 text-rose-400 border-rose-500/20";
  };

  return (
    <div className="space-y-4 w-full" id="history-section-container">
      <div className="flex justify-between items-center border-b border-slate-900 pb-3">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          <h3 className="text-sm font-display font-semibold text-slate-300 uppercase tracking-wider">
            Historial de Evaluaciones ({items.length})
          </h3>
        </div>
        <button
          onClick={onClearAll}
          className="text-xs text-rose-400 hover:text-rose-300 transition-colors font-medium"
          id="btn-clear-history"
        >
          Borrar todo
        </button>
      </div>

      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1" id="history-items-scroll">
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center justify-between p-3 bg-slate-900/40 hover:bg-slate-900/80 border border-slate-800/60 hover:border-slate-700/80 rounded-xl transition-all group"
            id={`history-item-${item.id}`}
          >
            {/* Left side: Thumbnail + metadata */}
            <div 
              className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
              onClick={() => onSelect(item)}
            >
              <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-slate-950 border border-slate-800 flex-shrink-0">
                <img
                  src={item.imageDataUrl}
                  alt={item.imageName}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-display font-medium text-slate-200 truncate">
                  {item.imageName}
                </h4>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                  <span>{formatDate(item.createdAt)}</span>
                  <span>•</span>
                  <span className="truncate italic">"{item.vibeSummary}"</span>
                </div>
              </div>
            </div>

            {/* Right side: Score badge + action buttons */}
            <div className="flex items-center gap-3 pl-3">
              <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold border ${getBadgeColor(item.overallScore)}`}>
                {item.overallScore}/100
              </span>

              <div className="flex items-center gap-1 opacity-10 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => onSelect(item)}
                  title="Ver Reporte"
                  className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-md transition-colors"
                  id={`btn-view-${item.id}`}
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  title="Eliminar del historial"
                  className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-md transition-colors"
                  id={`btn-delete-${item.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {items.length >= 2 && onOpenRanker && (
        <div className="pt-2 border-t border-slate-900">
          <button
            onClick={onOpenRanker}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 text-amber-300 hover:bg-amber-500/20 text-xs font-bold transition-all flex items-center justify-center gap-2"
            id="btn-history-ranker-shortcut"
          >
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Enfrentar fotos del historial ({items.length}) en Ranking</span>
          </button>
        </div>
      )}
    </div>
  );
}
