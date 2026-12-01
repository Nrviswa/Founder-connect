import { useNavigate } from 'react-router-dom';
import { Bell, CalendarDays, CheckCheck, UserCheck, UserPlus } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatRelativeTime } from '@/lib/utils';
import { Button, Card } from '@/components/ui/Primitives';

export function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const navigate = useNavigate();

  const getIcon = (type: string) => {
    switch (type) {
      case 'connection_request':
        return <UserPlus className="w-4 h-4 text-indigo-600" />;
      case 'connection_accepted':
        return <UserCheck className="w-4 h-4 text-emerald-600" />;
      case 'event_invite':
      case 'event_announcement':
        return <CalendarDays className="w-4 h-4 text-amber-600" />;
      default:
        return <Bell className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Stay updated on connection requests and event announcements.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
          <CheckCheck className="w-4 h-4" />
          Mark all read
        </Button>
      </div>

      <div className="space-y-2.5">
        {notifications.length === 0 ? (
          <Card className="p-10 text-center text-sm text-slate-500">
            You&apos;re all caught up!
          </Card>
        ) : (
          notifications.map((n) => (
            <Card
              key={n.id}
              onClick={() => {
                markNotificationRead(n.id);
                navigate(n.link_to);
              }}
              className={`p-4 flex items-start gap-3.5 cursor-pointer transition-colors hover:border-indigo-300 ${
                !n.read ? 'bg-indigo-50/40 border-indigo-200' : ''
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                {getIcon(n.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {formatRelativeTime(n.created_at)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
              </div>
              {!n.read && <span className="w-2 h-2 rounded-full bg-indigo-600 mt-2 shrink-0" />}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
