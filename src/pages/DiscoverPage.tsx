import { useMemo, useState } from 'react';
import { MapPin, Search } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { INDUSTRIES, NETWORKING_INTENTIONS, type Profile } from '@/types';
import { getInitials } from '@/lib/utils';
import { Badge, Card, Input } from '@/components/ui/Primitives';
import { ProfileCardModal } from '@/components/profile/ProfileCardModal';

export function DiscoverPage() {
  const { profiles, currentProfile, getRelationshipStatus } = useApp();
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All');
  const [intention, setIntention] = useState('All');
  const [selected, setSelected] = useState<Profile | null>(null);

  const filtered = useMemo(() => {
    return profiles
      .filter((p) => p.id !== currentProfile?.id)
      .filter((p) => {
        const q = search.toLowerCase().trim();
        const matchesSearch =
          !q ||
          p.full_name.toLowerCase().includes(q) ||
          p.company_name.toLowerCase().includes(q) ||
          p.headline.toLowerCase().includes(q);
        const matchesInd = industry === 'All' || p.industry === industry;
        const matchesInt =
          intention === 'All' || p.networking_intentions.includes(intention as never);
        return matchesSearch && matchesInd && matchesInt;
      });
  }, [profiles, currentProfile, search, industry, intention]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-900">Discover People</h1>
        <p className="text-sm text-slate-500 mt-1">
          Find founders, investors, mentors, and builders aligned with your goals.
        </p>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <Input
              className="pl-9"
              placeholder="Search name, company, or bio..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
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
            value={intention}
            onChange={(e) => setIntention(e.target.value)}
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((person) => {
          const rel = getRelationshipStatus(person.id);
          return (
            <Card
              key={person.id}
              onClick={() => setSelected(person)}
              className="p-6 sm:p-7 rounded-2xl hover:border-[#D4AF37]/60 transition-all cursor-pointer flex flex-col justify-between h-full gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 font-semibold text-sm flex items-center justify-center shrink-0">
                      {getInitials(person.full_name)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display font-semibold text-[17px] leading-snug text-slate-900 truncate">
                        {person.full_name}
                      </h3>
                      <p className="text-[13px] text-slate-500 truncate mt-0.5">
                        {person.designation} · {person.company_name}
                      </p>
                    </div>
                  </div>
                  {rel.status === 'connected' && <Badge variant="emerald">Connected</Badge>}
                  {rel.status === 'request_sent' && <Badge variant="amber">Sent</Badge>}
                </div>

                <p className="text-[13.5px] leading-relaxed text-slate-600 line-clamp-2">
                  {person.headline}
                </p>

                <div className="flex flex-wrap gap-2">
                  {person.networking_intentions.slice(0, 2).map((intent) => (
                    <span
                      key={intent}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#171717] text-[#F2C94C] border border-[#D4AF37]/30"
                    >
                      {intent}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 mt-1 border-t border-slate-100 flex items-center justify-between text-[12.5px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" /> {person.city}
                </span>
                <span className="font-medium text-[#F2C94C] shrink-0">View Card →</span>
              </div>
            </Card>
          );
        })}
      </div>

      <ProfileCardModal profile={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
