import React, { useState } from 'react';
import { Camera, Check, Shield, Trash2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  COMPANY_STAGES,
  INDUSTRIES,
  NETWORKING_INTENTIONS,
  type CompanyStage,
  type NetworkingIntention,
} from '@/types';
import { calculateProfileCompletion } from '@/lib/utils';
import { Button, Card, Input, Textarea } from '@/components/ui/Primitives';

export function ProfilePage() {
  const { currentProfile, updateProfile } = useApp();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    full_name: currentProfile?.full_name || '',
    avatar_url: currentProfile?.avatar_url || '',
    headline: currentProfile?.headline || '',
    designation: currentProfile?.designation || '',
    company_name: currentProfile?.company_name || '',
    industry: currentProfile?.industry || 'SaaS & Cloud',
    city: currentProfile?.city || '',
    bio: currentProfile?.bio || '',
    building_what: currentProfile?.building_what || '',
    company_website: currentProfile?.company_website || '',
    linkedin_url: currentProfile?.linkedin_url || '',
    company_stage: (currentProfile?.company_stage || 'MVP') as CompanyStage,
    networking_intentions: (currentProfile?.networking_intentions || []) as NetworkingIntention[],
    email: currentProfile?.email || '',
    phone: currentProfile?.phone || '',
    show_email: currentProfile?.show_email ?? false,
    show_phone: currentProfile?.show_phone ?? false,
    event_discoverable: currentProfile?.event_discoverable ?? true,
  });

  if (!currentProfile) return null;

  const completion = calculateProfileCompletion(form);

  const toggleIntention = (intention: NetworkingIntention) => {
    setForm((prev) => {
      const exists = prev.networking_intentions.includes(intention);
      return {
        ...prev,
        networking_intentions: exists
          ? prev.networking_intentions.filter((i) => i !== intention)
          : [...prev.networking_intentions, intention],
      };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.full_name.trim()) {
      setError('Full name is required.');
      return;
    }
    const res = await updateProfile(form);
    if (res.error) {
      setError(res.error);
    } else {
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900">My Profile</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Keep your digital business card up to date for events and QR scans.
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl px-4 py-2 flex items-center gap-3">
          <div className="text-xs font-medium text-slate-500">Completion</div>
          <div className="font-display font-bold text-indigo-600 text-sm">{completion}%</div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Personal Info */}
        <Card className="p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-slate-900">
            Personal Information
          </h2>

          {/* Profile Photo */}
          <div className="flex items-center gap-4 pb-2">
            <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 font-display font-bold text-xl flex items-center justify-center overflow-hidden shrink-0 border border-slate-200">
              {form.avatar_url ? (
                <img
                  src={form.avatar_url}
                  alt={form.full_name || 'Profile'}
                  className="w-full h-full object-cover"
                />
              ) : (
                (form.full_name || 'FC').slice(0, 2).toUpperCase()
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer transition-colors">
                <Camera className="w-3.5 h-3.5" />
                {form.avatar_url ? 'Change Photo' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 2 * 1024 * 1024) {
                      setError('Profile photo must be under 2 MB.');
                      return;
                    }
                    setError('');
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        setForm((prev) => ({ ...prev, avatar_url: reader.result as string }));
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
              {form.avatar_url && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, avatar_url: '' }))}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Full Name *
              </label>
              <Input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                City &amp; Location
              </label>
              <Input
                placeholder="Chennai, Tamil Nadu"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Designation
              </label>
              <Input
                placeholder="Co-Founder & CEO"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Company Name
              </label>
              <Input
                placeholder="KovaiFlow AI"
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Professional Headline
            </label>
            <Input
              placeholder="Building AI-powered supply chain visibility for D2C brands"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Short Professional Bio
            </label>
            <Textarea
              rows={3}
              placeholder="Share your background and what excites you..."
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>
        </Card>

        {/* Business Info */}
        <Card className="p-6 space-y-4">
          <h2 className="font-display font-semibold text-base text-slate-900">
            Business Information
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Industry
              </label>
              <select
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
              >
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Company Stage
              </label>
              <select
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                value={form.company_stage}
                onChange={(e) =>
                  setForm({ ...form, company_stage: e.target.value as CompanyStage })
                }
              >
                {COMPANY_STAGES.map((stage) => (
                  <option key={stage} value={stage}>
                    {stage}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              What are you building?
            </label>
            <Textarea
              rows={2}
              placeholder="Describe your product, traction, or mission..."
              value={form.building_what}
              onChange={(e) => setForm({ ...form, building_what: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Company Website
              </label>
              <Input
                type="url"
                placeholder="https://yourcompany.com"
                value={form.company_website}
                onChange={(e) => setForm({ ...form, company_website: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                LinkedIn Profile
              </label>
              <Input
                type="url"
                placeholder="https://linkedin.com/in/username"
                value={form.linkedin_url}
                onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })}
              />
            </div>
          </div>
        </Card>

        {/* Networking Intentions */}
        <Card className="p-6 space-y-3">
          <h2 className="font-display font-semibold text-base text-slate-900">
            Networking Intentions
          </h2>
          <p className="text-xs text-slate-500">
            Select all that apply so attendees know how you can collaborate.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {NETWORKING_INTENTIONS.map((intention) => {
              const active = form.networking_intentions.includes(intention);
              return (
                <button
                  key={intention}
                  type="button"
                  onClick={() => toggleIntention(intention)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {intention}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Contact & Privacy Controls */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-indigo-600" />
            <h2 className="font-display font-semibold text-base text-slate-900">
              Contact &amp; Privacy Controls
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Email Address
              </label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.show_email}
                  onChange={(e) => setForm({ ...form, show_email: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Show email on public QR profile
              </label>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Phone Number
              </label>
              <Input
                type="tel"
                placeholder="+91 98400 11223"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.show_phone}
                  onChange={(e) => setForm({ ...form, show_phone: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Show phone on public QR profile
              </label>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.event_discoverable}
                onChange={(e) => setForm({ ...form, event_discoverable: e.target.checked })}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span>
                <strong>Event Discoverability:</strong> Allow my profile to appear in event attendee directories
              </span>
            </label>
          </div>
        </Card>

        {error && (
          <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-3">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-600">
              <Check className="w-4 h-4" /> Profile saved
            </span>
          )}
          <Button type="submit" size="lg">
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  );
}
