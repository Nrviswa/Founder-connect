import { Database, ShieldCheck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Badge, Card } from '@/components/ui/Primitives';

export function SettingsPage() {
  const { isDemoMode, isSupabaseConfigured, currentProfile } = useApp();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">
          Backend configuration, privacy status, and account details.
        </p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-indigo-600" />
            <h2 className="font-display font-semibold text-base text-slate-900">
              Backend &amp; Database Status
            </h2>
          </div>
          {isSupabaseConfigured ? (
            <Badge variant="emerald">Supabase Connected</Badge>
          ) : (
            <Badge variant="amber">Demo Mode</Badge>
          )}
        </div>

        {!isSupabaseConfigured && (
          <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <p>
              <strong>Supabase credentials are not configured.</strong> To enable live PostgreSQL persistence and authentication:
            </p>
            <ol className="list-decimal list-inside space-y-1 text-slate-500">
              <li>Create a Supabase project and run <code className="bg-slate-200 px-1 rounded">supabase/schema.sql</code>.</li>
              <li>Add <code className="bg-slate-200 px-1 rounded">VITE_SUPABASE_URL</code> and <code className="bg-slate-200 px-1 rounded">VITE_SUPABASE_ANON_KEY</code> to <code className="bg-slate-200 px-1 rounded">.env</code>.</li>
              <li>Restart the dev server.</li>
            </ol>
          </div>
        )}
      </Card>

      <Card className="p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-indigo-600" />
          <h2 className="font-display font-semibold text-base text-slate-900">
            Active Session
          </h2>
        </div>
        <div className="text-sm text-slate-600 space-y-1">
          <p>
            <strong>Account:</strong> {currentProfile?.full_name} ({currentProfile?.email})
          </p>
          <p>
            <strong>Mode:</strong> {isDemoMode ? 'Interactive Demo Session' : 'Authenticated User'}
          </p>
          <p>
            <strong>Public QR Token:</strong>{' '}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">
              {currentProfile?.qr_token}
            </code>
          </p>
        </div>
      </Card>
    </div>
  );
}
