import type { AiExtractedNote } from '@/types';

export async function extractMeetingNote(
  rawNote: string,
  context?: { personName?: string; eventName?: string }
): Promise<AiExtractedNote> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'extract', rawNote, context }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data && data.summary) return data as AiExtractedNote;
    }
  } catch {
    // Fallback to local structured extraction when /api/ai is unavailable
  }

  const lines = rawNote
    .split(/[.!?\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const person = context?.personName || 'Founder';
  const event = context?.eventName || 'Recent Startup Event';

  return {
    summary: lines[0] || `Met ${person} at ${event} to discuss collaboration.`,
    people: context?.personName ? [context.personName] : [],
    event,
    discussion_points: lines.slice(0, 3),
    opportunities: [
      lines.find((l) => /deck|fund|invest|pilot|partner|intro|api/i.test(l)) ||
        'Explore strategic partnership or product pilot',
    ],
    suggested_next_action: `Send follow-up message & share relevant deck with ${person}`,
    recommended_follow_up_days: 2,
    suggested_message: `Hi ${person}, great connecting with you at ${event}! Following up on our conversation — would love to share our deck and schedule a quick 15-min call this week.`,
  };
}

export async function askNetworkingAssistant(
  question: string,
  snapshot: {
    connectionsCount: number;
    overdueCount: number;
    dueTodayCount: number;
    eventsCount: number;
    summaryLines: string[];
  }
): Promise<string> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'qa', question, snapshot }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.answer) return data.answer as string;
    }
  } catch {
    // Local fallback
  }

  const q = question.toLowerCase();
  if (q.includes('overdue') || q.includes('follow')) {
    return `You currently have ${snapshot.overdueCount} overdue follow-up(s) and ${snapshot.dueTodayCount} due today. Check "My Follow-ups" to complete or reschedule them.`;
  }
  if (q.includes('event')) {
    return `You are part of ${snapshot.eventsCount} event(s). Head to Events to RSVP, request 1-on-1 meetings, or check in via QR.`;
  }
  return `You have ${snapshot.connectionsCount} accepted connection(s), ${snapshot.dueTodayCount} follow-up(s) due today, and ${snapshot.overdueCount} overdue. Recent context: ${snapshot.summaryLines.slice(0, 2).join(' | ') || 'No notes yet.'}`;
}
