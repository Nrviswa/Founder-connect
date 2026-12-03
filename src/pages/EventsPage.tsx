import React, { useMemo, useState } from 'react';
import { CalendarDays, MapPin, Plus, Search, Users } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { INDUSTRIES, NETWORKING_INTENTIONS, type Event, type Profile } from '@/types';
import { getInitials } from '@/lib/utils';
import { Badge, Button, Card, Input, Textarea } from '@/components/ui/Primitives';
import { ProfileCardModal } from '@/components/profile/ProfileCardModal';
import { EventNetworkingPanel } from '@/components/events/EventNetworkingPanel';

export function EventsPage() {
  const {
    events,
    eventMembers,
    profiles,
    connections,
    currentProfile,
    joinEventByCode,
    createEvent,
  } = useApp();

  const [joinCode, setJoinCode] = useState('');
  const [joinMsg, setJoinMsg] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<Event>(events[0]);
  const [attendeeSearch, setAttendeeSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [intentionFilter, setIntentionFilter] = useState('All');
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [showOrganizer, setShowOrganizer] = useState(false);

  const [newEvent, setNewEvent] = useState({
    name: '',
    description: '',
    location: '',
    category: 'Entrepreneurship and Business Networking',
    date: '2026-12-28',
  });

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinMsg('');
    if (!joinCode.trim()) return;
    const res = await joinEventByCode(joinCode);
    if (res.error) setJoinMsg(res.error);
    else if (res.event) {
      setSelectedEvent(res.event);
      setJoinCode('');
      setJoinMsg(`Joined ${res.event.name}!`);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.name.trim() || !newEvent.location.trim()) return;
    const res = await createEvent(newEvent);
    if (res.event) {
      setSelectedEvent(res.event);
      setShowOrganizer(false);
      setNewEvent({
        name: '',
        description: '',
        location: '',
        category: 'Entrepreneurship and Business Networking',
        date: '2026-12-28',
      });
    }
  };

  const attendees = useMemo(() => {
    if (!selectedEvent) return [];
    const memberIds = eventMembers
      .filter((em) => em.event_id === selectedEvent.id)
      .map((em) => em.profile_id);

    return profiles
      .filter(
        (p) =>
          memberIds.includes(p.id) &&
          p.event_discoverable &&
          p.id !== currentProfile?.id
      )
      .filter((p) => {
        const q = attendeeSearch.toLowerCase().trim();
        const matchesQ =
          !q ||
          p.full_name.toLowerCase().includes(q) ||
          p.company_name.toLowerCase().includes(q);
        const matchesInd = industryFilter === 'All' || p.industry === industryFilter;
        const matchesInt =
          intentionFilter === 'All' || p.networking_intentions.includes(intentionFilter as never);
        return matchesQ && matchesInd && matchesInt;
      });
  }, [
    selectedEvent,
    eventMembers,
    profiles,
    currentProfile,
    attendeeSearch,
    industryFilter,
    intentionFilter,
  ]);

  const eventConnectionsCount = useMemo(() => {
    if (!selectedEvent) return 0;
    return connections.filter((c) => c.event_id === selectedEvent.id).length;
  }, [connections, selectedEvent]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900">Events</h1>
          <p className="text-sm text-slate-500 mt-1">
            Join startup events with a code, browse discoverable attendees, and organize meetups.
          </p>
        </div>
        <Button onClick={() => setShowOrganizer(!showOrganizer)} variant="outline">
          <Plus className="w-4 h-4" />
          {showOrganizer ? 'Close Organizer' : 'Organize Event'}
        </Button>
      </div>

      {/* Organizer Create Event Form */}
      {showOrganizer && (
        <Card className="p-6 border-indigo-200 bg-indigo-50/30 space-y-4">
          <h2 className="font-display font-semibold text-base text-slate-900">
            Organizer Studio — Create New Event
          </h2>
          <form onSubmit={handleCreateEvent} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                required
                placeholder="Event Name (e.g. Madurai Founders Meetup)"
                value={newEvent.name}
                onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
              />
              <Input
                required
                placeholder="Location (e.g. Madurai, Tamil Nadu)"
                value={newEvent.location}
                onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
              />
              <Input
                placeholder="Category"
                value={newEvent.category}
                onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
              />
              <Input
                type="date"
                value={newEvent.date}
                onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
              />
            </div>
            <Textarea
              rows={2}
              placeholder="Event description..."
              value={newEvent.description}
              onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
            />
            <Button type="submit">Create Event &amp; Generate Join Code</Button>
          </form>
        </Card>
      )}

      {/* Join by Code */}
      <Card className="p-4 sm:p-5">
        <form onSubmit={handleJoin} className="flex flex-col sm:flex-row gap-3">
          <Input
            placeholder="Enter event join code (e.g. CSS2026)"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            className="sm:max-w-xs"
          />
          <Button type="submit" variant="secondary">
            Join Event
          </Button>
          {joinMsg && (
            <span className="text-xs font-medium text-indigo-600 self-center">
              {joinMsg}
            </span>
          )}
        </form>
      </Card>

      {/* Event Selector Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {events.map((ev) => (
          <button
            key={ev.id}
            onClick={() => setSelectedEvent(ev)}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium border whitespace-nowrap transition-colors cursor-pointer ${
              selectedEvent?.id === ev.id
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {ev.name}
          </button>
        ))}
      </div>

      {/* Selected Event Details & Attendee Directory */}
      {selectedEvent && (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display font-bold text-xl text-slate-900">
                    {selectedEvent.name}
                  </h2>
                  {selectedEvent.is_demo && <Badge variant="amber">Demo Event</Badge>}
                </div>
                <p className="text-sm text-slate-600">{selectedEvent.description}</p>
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {selectedEvent.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5" /> {selectedEvent.date}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> {attendees.length + 1} registered
                  </span>
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-center shrink-0">
                <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                  Join Code
                </p>
                <p className="font-mono font-bold text-base text-indigo-600">
                  {selectedEvent.join_code}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center gap-6 text-xs text-slate-600">
              <span>
                <strong>Category:</strong> {selectedEvent.category}
              </span>
              <span>
                <strong>Your connections from this event:</strong> {eventConnectionsCount}
              </span>
            </div>
          </Card>

          <EventNetworkingPanel event={selectedEvent} />

          {/* Attendee Directory */}
          <div className="space-y-4">
            <h3 className="font-display font-semibold text-base text-slate-900">
              Attendee Directory ({attendees.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <Input
                  className="pl-9"
                  placeholder="Search attendee or company..."
                  value={attendeeSearch}
                  onChange={(e) => setAttendeeSearch(e.target.value)}
                />
              </div>
              <select
                className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700"
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
              >
                <option value="All">All Industries</option>
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
              <select
                className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700"
                value={intentionFilter}
                onChange={(e) => setIntentionFilter(e.target.value)}
              >
                <option value="All">All Intentions</option>
                {NETWORKING_INTENTIONS.map((intent) => (
                  <option key={intent} value={intent}>
                    {intent}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {attendees.map((person) => (
                <Card
                  key={person.id}
                  onClick={() => setSelectedProfile(person)}
                  className="p-4 hover:border-indigo-300 cursor-pointer transition-all flex items-start gap-3.5"
                >
                  <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                    {getInitials(person.full_name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-sm text-slate-900 truncate">
                        {person.full_name}
                      </h4>
                      {person.is_demo && <Badge variant="amber">Demo</Badge>}
                    </div>
                    <p className="text-xs text-indigo-600 truncate">
                      {person.designation} · {person.company_name}
                    </p>
                    <p className="text-xs text-slate-500 line-clamp-1 mt-1">
                      {person.headline}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}

      <ProfileCardModal
        profile={selectedProfile}
        eventId={selectedEvent?.id}
        onClose={() => setSelectedProfile(null)}
      />
    </div>
  );
}
