import React from 'react';
import { Bell, CheckCheck, Volume2, X } from 'lucide-react';
import { UI_TEXT, t } from '../i18n/translations';
import { AppTab, Language, SmartNotification, UrgencyLevel } from '../types/farm';

interface NotificationsDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  notifications: SmartNotification[];
  readIds: string[];
  onMarkAllRead: () => void;
  onAction: (tab: AppTab, id: string) => void;
  onSpeak: (text: string) => void;
}

const URGENCY_DOT: Record<UrgencyLevel, string> = {
  urgent: 'bg-red-500',
  attention: 'bg-amber-500',
  good: 'bg-emerald-500',
};

const URGENCY_CARD: Record<UrgencyLevel, string> = {
  urgent: 'border-red-200 bg-red-50/90',
  attention: 'border-amber-200 bg-amber-50/90',
  good: 'border-emerald-200 bg-emerald-50/90',
};

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  open,
  onClose,
  lang,
  notifications,
  readIds,
  onMarkAllRead,
  onAction,
  onSpeak,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-emerald-950/35 backdrop-blur-xs">
      <div className="glass-panel flex h-full w-full max-w-md flex-col justify-between rounded-l-3xl p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-emerald-100 pb-3">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-emerald-700" />
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              {t(UI_TEXT.common.notifications, lang)}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-200 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              {t(UI_TEXT.common.markAllRead, lang)}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="rounded-xl bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="my-4 flex-1 space-y-3 overflow-y-auto pr-1">
          {notifications.map((n) => {
            const isRead = n.read || readIds.includes(n.id);
            return (
              <div
                key={n.id}
                className={`rounded-2xl border p-4 transition ${
                  URGENCY_CARD[n.urgency]
                } ${isRead ? 'opacity-80' : 'shadow-sm'}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      {!isRead && (
                        <span
                          className={`animate-pulse-ring absolute inline-flex h-full w-full rounded-full ${URGENCY_DOT[n.urgency]}`}
                        />
                      )}
                      <span
                        className={`relative inline-flex h-2.5 w-2.5 rounded-full ${URGENCY_DOT[n.urgency]}`}
                      />
                    </span>
                    <span className="text-[11px] font-bold uppercase text-slate-600">
                      {t(UI_TEXT.common[n.urgency], lang)} • {n.timestamp}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onSpeak(`${t(n.title, lang)}. ${t(n.message, lang)}`)
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-white/90 px-2 py-1 text-[11px] font-bold text-emerald-700 shadow-xs hover:bg-white cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    {t(UI_TEXT.common.listen, lang)}
                  </button>
                </div>

                <h4 className="font-display mt-2 text-sm font-extrabold text-slate-900">
                  {t(n.title, lang)}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {t(n.message, lang)}
                </p>

                <button
                  type="button"
                  onClick={() => onAction(n.targetTab, n.id)}
                  className="mt-3 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                >
                  {t(n.actionLabel, lang)} →
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
