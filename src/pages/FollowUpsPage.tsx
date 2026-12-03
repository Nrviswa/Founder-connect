import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Plus,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { FollowUpStatus } from '@/types';
import { Badge, Button, Card, Input } from '@/components/ui/Primitives';
import { formatDate } from '@/lib/utils';

const STATUS_TABS: { key: 'all' | FollowUpStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'due_today', label: 'Due Today' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const STATUS_BADGE: Record<FollowUpStatus, { label: string; variant: 'indigo' | 'amber' | 'emerald' | 'slate' }> = {
  overdue: { label: 'Overdue', variant: 'amber' },
  due_today: { label: 'Due Today', variant: 'indigo' },
  pending: { label: 'Pending', variant: 'slate' },
  completed: { label: 'Completed', variant: 'emerald' },
  cancelled: { label: 'Cancelled', variant: 'slate' },
};

export function FollowUpsPage() {
  const {
    followUps,
    connections,
    currentProfile,
    getProfileById,
    addFollowUp,
    updateFollowUpStatus,
    rescheduleFollowUp,
  } = useApp();

  const [tab, setTab] = useState<'all' | FollowUpStatus>('all');
  const [showNew, setShowNew] = useState(false);
  const [targetId, setTargetId] = useState('');
  const [nextAction, setNextAction] = useState('');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueTime, setDueTime] = useState('10:00');
  const [summary, setSummary] = useState('');
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');

  const connectedProfiles = useMemo(() => {
    if (!currentProfile) return [];
    return connections
      .map((c) => {
        const otherId = c.user_a_id === currentProfile.id ? c.user_b_id : c.user_a_id;
        return getProfileById(otherId);
      })
      .filter(Boolean);
  }, [connections, currentProfile, getProfileById]);

  const filtered = useMemo(() => {
    return followUps.filter((f) => (tab === 'all' ? true : f.status === tab));
  }, [followUps, tab]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId || !nextAction.trim() || !dueDate) return;
    addFollowUp({
      target_profile_id: targetId,
      next_action: nextAction.trim(),
      due_at: `${dueDate}T${dueTime || '10:00'}:00Z`,
      discussion_summary: summary.trim() || undefined,
    });
    setNextAction('');
    setSummary('');
    setShowNew(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">My Follow-ups</h1>
          <p className="text-sm text-slate-600 mt-1">
            Stay on top of every founder conversation, next action, and reminder.
          </p>
        </div>
        <Button onClick={() => setShowNew((v) => !v)}>
          <Plus className="w-4 h-4" />
          New Follow-up
        </Button>
      </div>

      {showNew && (
        <Card className="p-5 space-y-4 border-indigo-200 bg-indigo-50/30">
          <h2 className="font-display font-semibold text-sm text-slate-900">
            Schedule Follow-up Action
          </h2>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Connection
                </label>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  required
                  className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
                >
                  <option value="">Select a connection...</option>
                  {connectedProfiles.map((p) =>
                    p ? (
                      <option key={p.id} value={p.id}>
                        {p.full_name} ({p.company_name})
                      </option>
                    ) : null
                  )}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Time</label>
                  <Input
                    type="time"
                    value={dueTime}
                    onChange={(e) => setDueTime(e.target.value)}
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Next Action
              </label>
              <Input
                placeholder="e.g. Send pitch deck & schedule 15-min call"
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Discussion Summary (optional)
              </label>
              <Input
                placeholder="Key context from your conversation..."
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setShowNew(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Follow-up</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {STATUS_TABS.map((t) => {
          const count =
            t.key === 'all'
              ? followUps.length
              : followUps.filter((f) => f.status === t.key).length;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                tab === t.key
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Follow-ups List */}
      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <CalendarClock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500">No follow-ups in this view.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((fu) => {
            const person = getProfileById(fu.target_profile_id);
            const badge = STATUS_BADGE[fu.status];
            return (
              <Card key={fu.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-display font-semibold text-sm text-slate-900">
                        {person?.full_name || 'Founder'}
                      </p>
                      {person?.company_name && (
                        <span className="text-xs text-slate-500">· {person.company_name}</span>
                      )}
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </div>
                    <p className="text-sm font-medium text-indigo-700 mt-1">{fu.next_action}</p>
                    {fu.discussion_summary && (
                      <p className="text-xs text-slate-600 mt-1">{fu.discussion_summary}</p>
                    )}
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-2">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Due {formatDate(fu.due_at)}
                      </span>
                      {fu.event_name && <span>Met at {fu.event_name}</span>}
                    </div>
                  </div>
                </div>

                {rescheduleId === fu.id ? (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <Input
                      type="date"
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                      className="max-w-[180px]"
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
                  fu.status !== 'completed' &&
                  fu.status !== 'cancelled' && (
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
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
                        onClick={() => updateFollowUpStatus(fu.id, 'cancelled')}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel
                      </Button>
                    </div>
                  )
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
