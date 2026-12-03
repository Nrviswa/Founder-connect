import { Activity, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { Profile } from '@/types';
import { Badge } from '@/components/ui/Primitives';
import { formatDate } from '@/lib/utils';

interface RelationshipTimelineModalProps {
  partner: Profile;
  onClose: () => void;
}

export function RelationshipTimelineModal({ partner, onClose }: RelationshipTimelineModalProps) {
  const { interactionLogs, getConnectionStrength } = useApp();
  const strength = getConnectionStrength(partner.id);
  const logs = interactionLogs.filter((l) => l.target_profile_id === partner.id);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 p-5 space-y-4 max-h-[80vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-semibold text-base text-slate-900">
                {partner.full_name}
              </h3>
              <Badge
                variant={
                  strength.label === 'Strong'
                    ? 'emerald'
                    : strength.label === 'Warm'
                      ? 'indigo'
                      : 'slate'
                }
              >
                {strength.label} ({strength.score}%)
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Relationship interaction timeline
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {logs.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            No logged interactions yet. Send a message or schedule a follow-up!
          </p>
        ) : (
          <div className="space-y-3 border-l-2 border-indigo-100 pl-4 ml-1">
            {logs.map((log) => (
              <div key={log.id} className="relative">
                <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 ring-4 ring-white" />
                <p className="text-xs font-medium text-slate-800">{log.summary}</p>
                <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                  <Activity className="w-3 h-3" />
                  {formatDate(log.created_at)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
