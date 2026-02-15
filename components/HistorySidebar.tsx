import React from 'react';
import { HistoryItem } from '../types';
import { Trash2, FileText, Clock, ChevronRight, BookOpen } from 'lucide-react';

interface HistorySidebarProps {
  history: HistoryItem[];
  currentId: string | null;
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ 
  history, 
  currentId, 
  onSelect, 
  onDelete, 
  isOpen,
  onCloseMobile
}) => {
  if (history.length === 0) {
    return (
      <div className={`fixed inset-y-0 left-0 z-40 w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-[calc(100vh-4rem)] ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full items-center justify-center p-8 text-center text-slate-500 dark:text-slate-400">
          <BookOpen className="w-12 h-12 mb-4 opacity-50" />
          <p className="text-sm font-medium">No history yet</p>
          <p className="text-xs mt-2 opacity-70">Uploaded lectures will appear here automatically.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Content */}
      <aside className={`fixed inset-y-0 lg:top-16 left-0 z-40 w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-[calc(100vh-4rem)] flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <h2 className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
            <Clock size={18} className="text-emerald-600 dark:text-emerald-400" />
            Study History
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {history.length} saved {history.length === 1 ? 'lecture' : 'lectures'}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-700">
          {history.map((item) => {
            const isActive = currentId === item.id;
            return (
              <div 
                key={item.id}
                onClick={() => {
                  onSelect(item);
                  onCloseMobile();
                }}
                className={`group relative p-3 rounded-xl border cursor-pointer transition-all duration-200 ${
                  isActive 
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 ring-1 ring-emerald-500/20' 
                    : 'bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 hover:shadow-sm'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-medium text-sm truncate ${isActive ? 'text-emerald-900 dark:text-emerald-100' : 'text-slate-700 dark:text-slate-300'}`}>
                      {item.fileName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
                      {item.data.topic.en}
                    </p>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 font-mono">
                      {new Date(item.timestamp).toLocaleDateString()} • {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </p>
                  </div>
                  
                  <button
                    onClick={(e) => onDelete(item.id, e)}
                    className={`p-1.5 rounded-md transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 ${
                      isActive 
                        ? 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50' 
                        : 'text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                    }`}
                    title="Delete from history"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                
                {isActive && (
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-emerald-500 rounded-l-full"></div>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    </>
  );
};

export default HistorySidebar;