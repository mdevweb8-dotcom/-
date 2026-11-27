import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Trophy, Zap, Unlock, X, ArrowLeft } from 'lucide-react';
import { AppNotification } from '../types';

interface CelebrationNotificationsProps {
  notifications: AppNotification[];
  onDismiss: (id: string) => void;
  onActionTable: (table: number) => void;
}

export function CelebrationNotifications({
  notifications,
  onDismiss,
  onActionTable,
}: CelebrationNotificationsProps) {
  // Show at most 2 notifications at a time so mobile & desktop stay clean
  const visible = notifications.slice(-2);

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="fixed bottom-4 left-4 right-4 sm:right-auto sm:w-96 z-50 flex flex-col gap-2.5 pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {visible.map((item) => {
          const isUnlock = item.kind === 'unlock';
          const isRecord = item.kind === 'record';

          const containerStyle = isUnlock
            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
            : isRecord
            ? 'bg-blue-50 border-blue-300 text-blue-950'
            : 'bg-amber-50 border-amber-300 text-amber-950';

          const iconColor = isUnlock
            ? 'text-emerald-700'
            : isRecord
            ? 'text-blue-700'
            : 'text-amber-700';

          const Icon = isUnlock ? Unlock : isRecord ? Zap : Trophy;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto rounded-xl border shadow-md p-4 ${containerStyle}`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 shrink-0 ${iconColor}`}>
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-bold leading-snug">{item.title}</h4>
                    {item.metric && (
                      <span
                        dir="ltr"
                        className="text-xs font-mono-num font-bold shrink-0 opacity-90"
                      >
                        {item.metric}
                      </span>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed opacity-90">{item.message}</p>

                  {item.actionLabel && item.actionTable && (
                    <div className="pt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onActionTable(item.actionTable!);
                          onDismiss(item.id);
                        }}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <span>{item.actionLabel}</span>
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onDismiss(item.id)}
                  aria-label="إغلاق الإشعار"
                  className="p-1 rounded-md opacity-60 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
