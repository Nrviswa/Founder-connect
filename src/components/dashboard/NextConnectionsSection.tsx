import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  Sparkles,
  StickyNote,
  User,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Button, Card, Input } from '@/components/ui/Primitives';
import { formatDate } from '@/lib/utils';
import type { Profile } from '@/types';

interface NextConnectionsSectionProps {
  onSelectProfile: (profile: Profile) => void;
}

export function NextConnectionsSection({ onSelectProfile }: NextConnectionsSectionProps) {
  const {
    followUps,
    meetingRequests,
    connectionRequests,
    currentProfile,
    getProfileById,
    updateFollowUpStatus,
    rescheduleFollowUp,
  } = useApp();

  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');

  const actionableFollowUps = followUps.filter(
    (f) => f.status === 'overdue' || f.status === 'due_today' || f.status === 'pending'
  );

  const pendingIncoming = currentProfile
    ? connectionRequests.filter(
        (r) => r.receiver_id === currentProfile.id && r.status === 'pending'
      )
    : [];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-semibold text-[20px] sm:text-[22px] tracking-tight text-slate-900">
            My Next Connections
          </h2>
          <p className="text-[13.5px] text-slate-500 mt-0.5">
            Due today, overdue follow-ups, upcoming meetings &amp; AI-suggested actions
          </p>
        </div>
        <Link
          to="/follow-ups"
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          View all follow-ups →
        </Link>
      </div>

      {actionableFollowUps.length === 0 &&
      meetingRequests.length === 0 &&
      pendingIncoming.length === 0 ? (
        <Card className="p-6 text-center text-sm text-slate-500">
          You&apos;re all caught up! No pending follow-ups or meetings right now.
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {actionableFollowUps.slice(0, 4).map((fu) => {
            const person = getProfileById(fu.target_profile_id);
            if (!person) return null;
            const statusVariant =
              fu.status === 'overdue'
                ? 'amber'
                : fu.status === 'due_today'
                  ? 'indigo'
                  : 'slate';
            const statusLabel =
              fu.status === 'overdue'
                ? 'Overdue'
                : fu.status === 'due_today'
                  ? 'Due Today'
                  : 'Pending';

            return (
              <Card key={fu.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-[16px] sm:text-[17px] text-slate-900">
                        {person.full_name}
                      </p>
                      <span className="text-xs text-slate-500">· {person.company_name}</span>
                    </div>
                    {fu.event_name && (
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Met at {fu.event_name}
                      </p>
                    )}
                  </div>
                  <Badge variant={statusVariant}>{statusLabel}</Badge>
                </div>

                {fu.discussion_summary && (
                  <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5">
                    {fu.discussion_summary}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-indigo-700 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    {fu.next_action}
                  </span>
                  <span className="text-slate-500 shrink-0 ml-2 flex items-center gap-1">
                    <CalendarClock className="w-3.5 h-3.5" />
                    {formatDate(fu.due_at)}
                  </span>
                </div>

                {rescheduleId === fu.id ? (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <Input
                      type="date"
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                      className="max-w-[160px]"
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        if (rescheduleDate) {
                          rescheduleFollowUp(fu.id, `${rescheduleDate}T10:00:00Z`);
                        }
                        setRescheduleId(null);
                      }}
                    >
                      Save
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setRescheduleId(null)}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                    <Button
                      size="sm"
                      onClick={() => updateFollowUpStatus(fu.id, 'completed')}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Complete
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setRescheduleId(fu.id);
                        setRescheduleDate(fu.due_at.split('T')[0]);
                      }}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Reschedule
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onSelectProfile(person)}
                    >
                      <User className="w-3.5 h-3.5" />
                      View Profile
                    </Button>
                    <Link to="/network">
                      <Button size="sm" variant="ghost">
                        <MessageSquare className="w-3.5 h-3.5" />
                        Message
                      </Button>
                    </Link>
                    <Link to="/network">
                      <Button size="sm" variant="ghost">
                        <StickyNote className="w-3.5 h-3.5" />
                        Edit Notes
                      </Button>
                    </Link>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
