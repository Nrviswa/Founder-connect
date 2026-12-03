import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  QrCode,
  ScanLine,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { calculateProfileCompletion, getInitials } from '@/lib/utils';
import type { Profile } from '@/types';
import { Badge, Button, Card } from '@/components/ui/Primitives';
import { ProfileCardModal } from '@/components/profile/ProfileCardModal';
import { NextConnectionsSection } from '@/components/dashboard/NextConnectionsSection';

export function DashboardPage() {
  const {
    currentProfile,
    profiles,
    connections,
    connectionRequests,
    events,
    eventMembers,
  } = useApp();
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  if (!currentProfile) return null;

  const completion = calculateProfileCompletion(currentProfile);
  const myConnections = connections.filter(
    (c) => c.user_a_id === currentProfile.id || c.user_b_id === currentProfile.id
  );
  const pendingIncoming = connectionRequests.filter(
    (r) => r.receiver_id === currentProfile.id && r.status === 'pending'
  );
  const myEventCount = eventMembers.filter((em) => em.profile_id === currentProfile.id).length;

  const recentConnectedProfiles = myConnections
    .slice(0, 4)
    .map((c) => {
      const otherId = c.user_a_id === currentProfile.id ? c.user_b_id : c.user_a_id;
      return profiles.find((p) => p.id === otherId);
    })
    .filter((p): p is Profile => Boolean(p));

  const suggestedPeople = profiles
    .filter(
      (p) =>
        p.id !== currentProfile.id &&
        !myConnections.some((c) => c.user_a_id === p.id || c.user_b_id === p.id)
    )
    .slice(0, 3);

  const profileUrl = `${window.location.origin}/u/${currentProfile.qr_token}`;

  return (
    <div className="space-y-6">
      {/* Welcome & Primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
            Welcome back, {currentProfile.full_name.split(' ')[0]}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Ready to turn event conversations into lasting collaborations.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/my-qr">
            <Button variant="outline">
              <QrCode className="w-4 h-4" />
              My QR
            </Button>
          </Link>
          <Link to="/scan">
            <Button>
              <ScanLine className="w-4 h-4" />
              Scan QR
            </Button>
          </Link>
        </div>
      </div>

      {/* Profile Completion Bar */}
      {completion < 100 && (
        <Card className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-700">Profile Completion</span>
              <span className="text-indigo-600 font-bold">{completion}%</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-600 rounded-full transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>
          </div>
          <Link to="/profile">
            <Button size="sm" variant="outline">
              Complete Profile
            </Button>
          </Link>
        </Card>
      )}

      {/* Analytics Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium text-slate-500">Connections Made</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="font-display font-bold text-2xl text-slate-900">
            {myConnections.length}
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium text-slate-500">Pending Requests</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="font-display font-bold text-2xl text-slate-900">
            {pendingIncoming.length}
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium text-slate-500">Total People Met</span>
            <UserCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-display font-bold text-2xl text-slate-900">
            {myConnections.length + pendingIncoming.length}
          </p>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-medium text-slate-500">Events Attended</span>
            <CalendarDays className="w-4 h-4 text-indigo-600" />
          </div>
          <p className="font-display font-bold text-2xl text-slate-900">{myEventCount}</p>
        </Card>
      </div>

      {/* My Next Connections */}
      <NextConnectionsSection onSelectProfile={setSelectedProfile} />

      {/* Main Grid: My QR + Active Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mini QR Card */}
        <Card className="p-6 flex flex-col items-center text-center justify-between">
          <div>
            <h2 className="font-display font-semibold text-base text-slate-900">
              Your Instant QR Card
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Show this at meetups to share your profile
            </p>
          </div>
          <div className="my-4 p-3 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <QRCodeCanvas value={profileUrl} size={136} level="M" fgColor="#0F172A" />
          </div>
          <Link to="/my-qr" className="w-full">
            <Button variant="outline" className="w-full" size="sm">
              Open Full QR Card
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>

        {/* Active Events */}
        <Card className="p-6 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-slate-900">
              Active Events
            </h2>
            <Link
              to="/events"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {events.slice(0, 2).map((ev) => (
              <Link
                key={ev.id}
                to="/events"
                className="block p-4 rounded-xl border border-slate-200/80 hover:border-indigo-300 hover:bg-slate-50/50 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-sm text-slate-900">{ev.name}</h3>
                      {ev.is_demo && <Badge variant="amber">Demo</Badge>}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {ev.location} · {ev.date}
                    </p>
                  </div>
                  <Badge variant="indigo">Code: {ev.join_code}</Badge>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Connections & Suggested People */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-slate-900">
              Recent Connections
            </h2>
            <Link
              to="/network"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              My Network →
            </Link>
          </div>
          {recentConnectedProfiles.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">
              No connections yet. Scan a QR code to get started!
            </p>
          ) : (
            <div className="space-y-3">
              {recentConnectedProfiles.map((person) => (
                <div
                  key={person.id}
                  onClick={() => setSelectedProfile(person)}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                      {getInitials(person.full_name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {person.full_name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {person.designation} · {person.company_name}
                      </p>
                    </div>
                  </div>
                  <Badge variant="emerald">Connected</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h2 className="font-display font-semibold text-base text-slate-900">
                Suggested People
              </h2>
            </div>
            <Link
              to="/discover"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Discover →
            </Link>
          </div>
          <div className="space-y-3">
            {suggestedPeople.map((person) => (
              <div
                key={person.id}
                onClick={() => setSelectedProfile(person)}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-slate-50 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center shrink-0">
                    {getInitials(person.full_name)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {person.full_name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {person.designation} · {person.company_name}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-indigo-600 shrink-0">
                  View →
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <ProfileCardModal
        profile={selectedProfile}
        onClose={() => setSelectedProfile(null)}
      />
    </div>
  );
}
