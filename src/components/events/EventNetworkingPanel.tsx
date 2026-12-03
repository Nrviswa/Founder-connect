import { BarChart3, CalendarCheck, CheckCircle2, QrCode, Users, XCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { Event } from '@/types';
import { Badge, Button, Card } from '@/components/ui/Primitives';

interface EventNetworkingPanelProps {
  event: Event;
}

export function EventNetworkingPanel({ event }: EventNetworkingPanelProps) {
  const {
    currentProfile,
    eventRsvps,
    meetingRequests,
    connections,
    getProfileById,
    rsvpEvent,
    checkInEvent,
    respondToMeetingRequest,
  } = useApp();

  if (!currentProfile) return null;

  const myRsvp = eventRsvps.find(
    (r) => r.event_id === event.id && r.profile_id === currentProfile.id
  );
  const eventMeetings = meetingRequests.filter((m) => m.event_id === event.id);
  const totalRsvps = eventRsvps.filter((r) => r.event_id === event.id).length;
  const checkedInCount = eventRsvps.filter(
    (r) => r.event_id === event.id && r.status === 'checked_in'
  ).length;
  const connectionsAtEvent = connections.filter((c) => c.event_id === event.id).length;

  return (
    <div className="space-y-4">
      {/* RSVP & QR Check-in */}
      <Card className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-indigo-600" />
            <h3 className="font-display font-semibold text-sm text-slate-900">
              Your Event Status
            </h3>
            {myRsvp && (
              <Badge variant={myRsvp.status === 'checked_in' ? 'emerald' : 'indigo'}>
                {myRsvp.status === 'checked_in'
                  ? 'Checked In'
                  : myRsvp.status === 'going'
                    ? 'Going'
                    : 'Interested'}
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500">
            RSVP to unlock 1-on-1 meeting requests and check in at the venue via QR.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={myRsvp?.status === 'going' ? 'primary' : 'secondary'}
            onClick={() => rsvpEvent(event.id, 'going', ['AI & SaaS', 'Fundraising'])}
          >
            Going
          </Button>
          <Button
            size="sm"
            variant={myRsvp?.status === 'interested' ? 'primary' : 'secondary'}
            onClick={() => rsvpEvent(event.id, 'interested')}
          >
            Interested
          </Button>
          <Button
            size="sm"
            variant={myRsvp?.status === 'checked_in' ? 'secondary' : 'primary'}
            disabled={myRsvp?.status === 'checked_in'}
            onClick={() => checkInEvent(event.id)}
          >
            <QrCode className="w-3.5 h-3.5" />
            {myRsvp?.status === 'checked_in' ? 'Checked In' : 'QR Check-in'}
          </Button>
        </div>
      </Card>

      {/* 1-on-1 Meeting Requests & Organizer Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-sm text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              1-on-1 Meeting Requests ({eventMeetings.length})
            </h3>
          </div>
          {eventMeetings.length === 0 ? (
            <p className="text-xs text-slate-500 py-3">
              No meeting requests for this event yet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {eventMeetings.map((m) => {
                const requester = getProfileById(m.requester_id);
                return (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">
                        {requester?.full_name || 'Founder'} · {m.proposed_time}
                      </p>
                      <Badge
                        variant={
                          m.status === 'accepted'
                            ? 'emerald'
                            : m.status === 'declined'
                              ? 'slate'
                              : 'amber'
                        }
                      >
                        {m.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600">{m.topic}</p>
                    {m.status === 'pending' && m.recipient_id === currentProfile.id && (
                      <div className="flex items-center gap-2 pt-1">
                        <Button
                          size="sm"
                          onClick={() => respondToMeetingRequest(m.id, 'accepted')}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => respondToMeetingRequest(m.id, 'declined')}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Decline
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="font-display font-semibold text-sm text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-600" />
            Post-Event Summary &amp; Organizer Analytics
          </h3>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
              <p className="text-lg font-display font-bold text-indigo-700">{totalRsvps}</p>
              <p className="text-[11px] text-slate-600">RSVPs</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100">
              <p className="text-lg font-display font-bold text-emerald-700">{checkedInCount}</p>
              <p className="text-[11px] text-slate-600">Checked In</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100">
              <p className="text-lg font-display font-bold text-amber-700">
                {connectionsAtEvent}
              </p>
              <p className="text-[11px] text-slate-600">Connections</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
