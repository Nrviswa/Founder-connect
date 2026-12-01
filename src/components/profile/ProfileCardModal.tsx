import { useState } from 'react';
import {
  Building2,
  Check,
  Clock,
  ExternalLink,
  Globe,
  ExternalLink as Linkedin,
  Mail,
  MapPin,
  Phone,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getInitials } from '@/lib/utils';
import type { Profile } from '@/types';
import { Badge, Button, Textarea } from '@/components/ui/Primitives';

interface ProfileCardModalProps {
  profile: Profile | null;
  eventId?: string;
  onClose: () => void;
}

export function ProfileCardModal({ profile, eventId, onClose }: ProfileCardModalProps) {
  const {
    currentProfile,
    getRelationshipStatus,
    sendConnectionRequest,
    respondToConnectionRequest,
  } = useApp();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  if (!profile) return null;

  const isSelf = currentProfile?.id === profile.id;
  const rel = getRelationshipStatus(profile.id);

  const handleSend = async () => {
    setBusy(true);
    await sendConnectionRequest(profile.id, eventId, note.trim() || undefined);
    setBusy(false);
    setNote('');
  };

  const handleRespond = async (decision: 'accepted' | 'declined') => {
    if (!rel.request) return;
    setBusy(true);
    await respondToConnectionRequest(rel.request.id, decision);
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white/95 backdrop-blur-xs px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Digital Business Card
            </span>
            {profile.is_demo && <Badge variant="amber">Demo Profile</Badge>}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 font-display font-bold text-xl flex items-center justify-center shrink-0">
              {getInitials(profile.full_name)}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display font-bold text-xl text-slate-900">
                {profile.full_name}
              </h2>
              <p className="text-sm font-medium text-indigo-600">
                {profile.designation} {profile.company_name ? `at ${profile.company_name}` : ''}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500">
                {profile.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {profile.city}
                  </span>
                )}
                {profile.industry && (
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" /> {profile.industry}
                  </span>
                )}
              </div>
            </div>
          </div>

          {profile.headline && (
            <p className="text-sm font-medium text-slate-800 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              {profile.headline}
            </p>
          )}

          {profile.bio && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                About
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{profile.bio}</p>
            </div>
          )}

          {profile.building_what && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                What they&apos;re building ({profile.company_stage})
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">{profile.building_what}</p>
            </div>
          )}

          {profile.networking_intentions.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Networking Intentions
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {profile.networking_intentions.map((intent) => (
                  <Badge key={intent} variant="indigo">
                    {intent}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Privacy-respecting Contact Info */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Contact &amp; Links
            </h3>
            <div className="flex flex-wrap gap-2">
              {profile.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                >
                  <Linkedin className="w-3.5 h-3.5 text-indigo-600" />
                  LinkedIn
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {profile.company_website && (
                <a
                  href={profile.company_website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                >
                  <Globe className="w-3.5 h-3.5 text-indigo-600" />
                  Website
                </a>
              )}
              {profile.show_email && profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                >
                  <Mail className="w-3.5 h-3.5 text-indigo-600" />
                  {profile.email}
                </a>
              )}
              {profile.show_phone && profile.phone && (
                <a
                  href={`tel:${profile.phone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700"
                >
                  <Phone className="w-3.5 h-3.5 text-indigo-600" />
                  {profile.phone}
                </a>
              )}
            </div>
          </div>

          {/* Two-Way Connection Action */}
          {!isSelf && (
            <div className="pt-4 border-t border-slate-100">
              {rel.status === 'connected' && (
                <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">
                    <Check className="w-4 h-4" /> Connected
                  </span>
                  <span className="text-xs text-emerald-700">
                    In your network
                  </span>
                </div>
              )}

              {rel.status === 'request_sent' && (
                <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl p-3.5">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-amber-800">
                    <Clock className="w-4 h-4" /> Request Sent
                  </span>
                  <span className="text-xs text-amber-700">
                    Waiting for {profile.full_name.split(' ')[0]} to accept
                  </span>
                </div>
              )}

              {rel.status === 'request_received' && (
                <div className="space-y-3 bg-indigo-50 border border-indigo-200 rounded-xl p-4">
                  <p className="text-sm font-medium text-indigo-900">
                    {profile.full_name} sent you a connection request
                  </p>
                  {rel.request?.message && (
                    <p className="text-xs text-indigo-700 italic">&ldquo;{rel.request.message}&rdquo;</p>
                  )}
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleRespond('accepted')}
                      disabled={busy}
                      className="flex-1"
                    >
                      <Check className="w-4 h-4" /> Accept
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => handleRespond('declined')}
                      disabled={busy}
                      className="flex-1"
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              )}

              {rel.status === 'declined' && (
                <div className="text-center text-sm text-slate-500 bg-slate-50 rounded-xl p-3">
                  Connection request was declined.
                </div>
              )}

              {rel.status === 'none' && (
                <div className="space-y-3">
                  <Textarea
                    rows={2}
                    placeholder={`Add a quick note for ${profile.full_name.split(' ')[0]} (optional)...`}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                  <Button onClick={handleSend} disabled={busy} className="w-full" size="lg">
                    <UserPlus className="w-4 h-4" />
                    Send Connection Request
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
