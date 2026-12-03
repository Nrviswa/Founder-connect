import { useMemo, useState } from 'react';
import {
  Activity,
  Calendar,
  Check,
  ExternalLink as Linkedin,
  MessageSquare,
  NotebookPen,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { INDUSTRIES, NETWORKING_INTENTIONS, type Profile } from '@/types';
import { getInitials } from '@/lib/utils';
import { Badge, Button, Card, Input, Textarea } from '@/components/ui/Primitives';
import { ProfileCardModal } from '@/components/profile/ProfileCardModal';
import { MessagesDrawer } from '@/components/network/MessagesDrawer';
import { RelationshipTimelineModal } from '@/components/network/RelationshipTimelineModal';

export function NetworkPage() {
  const {
    currentProfile,
    profiles,
    connections,
    connectionRequests,
    respondToConnectionRequest,
    removeConnection,
    getPrivateNote,
    savePrivateNote,
  } = useApp();

  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [intentionFilter, setIntentionFilter] = useState('All');
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [editingNoteFor, setEditingNoteFor] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [messagePartner, setMessagePartner] = useState<Profile | null>(null);
  const [timelinePartner, setTimelinePartner] = useState<Profile | null>(null);

  const pendingIncoming = useMemo(() => {
    if (!currentProfile) return [];
    return connectionRequests.filter(
      (r) => r.receiver_id === currentProfile.id && r.status === 'pending'
    );
  }, [connectionRequests, currentProfile]);

  const myConnections = useMemo(() => {
    if (!currentProfile) return [];
    return connections
      .map((conn) => {
        const otherId =
          conn.user_a_id === currentProfile.id ? conn.user_b_id : conn.user_a_id;
        const profile = profiles.find((p) => p.id === otherId);
        return profile ? { conn, profile } : null;
      })
      .filter((item): item is { conn: typeof connections[number]; profile: Profile } =>
        Boolean(item)
      )
      .filter(({ profile }) => {
        const matchesSearch =
          !search.trim() ||
          profile.full_name.toLowerCase().includes(search.toLowerCase()) ||
          profile.company_name.toLowerCase().includes(search.toLowerCase());
        const matchesIndustry =
          industryFilter === 'All' || profile.industry === industryFilter;
        const matchesIntention =
          intentionFilter === 'All' ||
          profile.networking_intentions.includes(intentionFilter as never);
        return matchesSearch && matchesIndustry && matchesIntention;
      });
  }, [connections, currentProfile, profiles, search, industryFilter, intentionFilter]);

  const openNoteEditor = (profileId: string) => {
    setEditingNoteFor(profileId);
    setNoteDraft(getPrivateNote(profileId));
  };

  const handleSaveNote = async (profileId: string) => {
    await savePrivateNote(profileId, noteDraft);
    setEditingNoteFor(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-900">My Network</h1>
        <p className="text-sm text-slate-500 mt-1">
          Manage your two-way connections, pending requests, and private meeting notes.
        </p>
      </div>

      {/* Pending Incoming Requests */}
      {pendingIncoming.length > 0 && (
        <Card className="p-5 border-indigo-200 bg-indigo-50/40 space-y-3">
          <h2 className="font-display font-semibold text-sm text-slate-900">
            Pending Connection Requests ({pendingIncoming.length})
          </h2>
          <div className="space-y-3">
            {pendingIncoming.map((req) => {
              const sender = profiles.find((p) => p.id === req.sender_id);
              if (!sender) return null;
              return (
                <div
                  key={req.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                      {getInitials(sender.full_name)}
                    </div>
                    <div>
                      <button
                        onClick={() => setSelectedProfile(sender)}
                        className="font-semibold text-sm text-slate-900 hover:text-indigo-600 cursor-pointer"
                      >
                        {sender.full_name}
                      </button>
                      <p className="text-xs text-slate-500">
                        {sender.designation} at {sender.company_name}
                      </p>
                      {req.message && (
                        <p className="text-xs text-slate-600 mt-1 italic">
                          &ldquo;{req.message}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      onClick={() => respondToConnectionRequest(req.id, 'accepted')}
                    >
                      <Check className="w-3.5 h-3.5" /> Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => respondToConnectionRequest(req.id, 'declined')}
                    >
                      <X className="w-3.5 h-3.5" /> Decline
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Search & Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <Input
              className="pl-9"
              placeholder="Search name or company..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
      </Card>

      {/* Connections List */}
      {myConnections.length === 0 ? (
        <Card className="p-10 text-center text-sm text-slate-500">
          No connections match your filters yet. Scan a QR code at an event to connect!
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myConnections.map(({ conn, profile }) => {
            const note = getPrivateNote(profile.id);
            const isEditing = editingNoteFor === profile.id;

            return (
              <Card key={conn.id} className="p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      onClick={() => setSelectedProfile(profile)}
                      className="flex items-start gap-3 cursor-pointer group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                        {getInitials(profile.full_name)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm text-slate-900 group-hover:text-indigo-600">
                          {profile.full_name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {profile.designation} · {profile.company_name}
                        </p>
                        {conn.event_name && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-indigo-600 mt-1">
                            <Calendar className="w-3 h-3" /> Met at {conn.event_name}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setMessagePartner(profile)}
                        className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                        title="Send Message"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setTimelinePartner(profile)}
                        className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                        title="Relationship Timeline"
                      >
                        <Activity className="w-4 h-4" />
                      </button>
                      {profile.linkedin_url && (
                        <a
                          href={profile.linkedin_url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-100"
                          title="Open LinkedIn"
                        >
                          <Linkedin className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        onClick={() => removeConnection(conn.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Remove connection"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <Badge>{profile.industry}</Badge>
                    {profile.networking_intentions.slice(0, 2).map((intent) => (
                      <Badge key={intent} variant="indigo">
                        {intent}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Private Meeting Notes */}
                <div className="pt-3 border-t border-slate-100">
                  {isEditing ? (
                    <div className="space-y-2">
                      <Textarea
                        rows={2}
                        placeholder="Private note (only visible to you)..."
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingNoteFor(null)}
                        >
                          Cancel
                        </Button>
                        <Button size="sm" onClick={() => handleSaveNote(profile.id)}>
                          Save Note
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-slate-600 flex-1">
                        {note ? (
                          <span>
                            <strong className="text-slate-700">Private note:</strong> {note}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">No private meeting notes yet.</span>
                        )}
                      </p>
                      <button
                        onClick={() => openNoteEditor(profile.id)}
                        className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                      >
                        <NotebookPen className="w-3.5 h-3.5" />
                        {note ? 'Edit' : 'Add note'}
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ProfileCardModal
        profile={selectedProfile}
        onClose={() => setSelectedProfile(null)}
      />
      {messagePartner && (
        <MessagesDrawer partner={messagePartner} onClose={() => setMessagePartner(null)} />
      )}
      {timelinePartner && (
        <RelationshipTimelineModal
          partner={timelinePartner}
          onClose={() => setTimelinePartner(null)}
        />
      )}
    </div>
  );
}
