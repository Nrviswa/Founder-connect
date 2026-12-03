import React, { useMemo, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Send,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { askNetworkingAssistant, extractMeetingNote } from '@/lib/aiClient';
import type { AiExtractedNote } from '@/types';
import { Badge, Button, Card, Input, Textarea } from '@/components/ui/Primitives';

export function ConnectAiPage() {
  const {
    connections,
    followUps,
    events,
    privateNotes,
    currentProfile,
    getProfileById,
    addFollowUp,
    savePrivateNote,
    sendMessage,
    logInteraction,
  } = useApp();

  const [selectedPersonId, setSelectedPersonId] = useState('');
  const [rawNote, setRawNote] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [extracted, setExtracted] = useState<AiExtractedNote | null>(null);
  const [approvedSaved, setApprovedSaved] = useState(false);
  const [approvedSent, setApprovedSent] = useState(false);

  const [question, setQuestion] = useState('');
  const [qaAnswer, setQaAnswer] = useState('');
  const [asking, setAsking] = useState(false);

  const connectedProfiles = useMemo(() => {
    if (!currentProfile) return [];
    return connections
      .map((c) => {
        const otherId = c.user_a_id === currentProfile.id ? c.user_b_id : c.user_a_id;
        return getProfileById(otherId);
      })
      .filter(Boolean);
  }, [connections, currentProfile, getProfileById]);

  const handleExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawNote.trim()) return;
    setExtracting(true);
    setApprovedSaved(false);
    setApprovedSent(false);
    const person = selectedPersonId ? getProfileById(selectedPersonId) : undefined;
    const result = await extractMeetingNote(rawNote, {
      personName: person?.full_name,
      eventName: 'Chennai Startup Summit 2026',
    });
    setExtracted(result);
    setExtracting(false);
  };

  const handleApproveAndSave = () => {
    if (!extracted || !selectedPersonId) return;
    const dueDate = new Date(Date.now() + extracted.recommended_follow_up_days * 86400000)
      .toISOString()
      .split('T')[0];

    savePrivateNote(
      selectedPersonId,
      `${extracted.summary}\nOpportunities: ${extracted.opportunities.join(', ')}`
    );
    addFollowUp({
      target_profile_id: selectedPersonId,
      next_action: extracted.suggested_next_action,
      due_at: `${dueDate}T10:00:00Z`,
      discussion_summary: extracted.summary,
      event_name: extracted.event,
    });
    logInteraction(selectedPersonId, 'ai_summary', `AI summary saved: ${extracted.summary}`);
    setApprovedSaved(true);
  };

  const handleApproveAndSend = () => {
    if (!extracted || !selectedPersonId) return;
    sendMessage(selectedPersonId, extracted.suggested_message);
    setApprovedSent(true);
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    const answer = await askNetworkingAssistant(question, {
      connectionsCount: connections.length,
      overdueCount: followUps.filter((f) => f.status === 'overdue').length,
      dueTodayCount: followUps.filter((f) => f.status === 'due_today').length,
      eventsCount: events.length,
      summaryLines: privateNotes.map((n) => n.content),
    });
    setQaAnswer(answer);
    setAsking(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Connect Intelligence AI
          </h1>
          <Badge variant="indigo">AI Assistant</Badge>
        </div>
        <p className="text-sm text-slate-600 mt-1">
          Turn messy meeting notes into structured summaries, follow-up actions, and personalized messages — always with your approval before saving or sending.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Meeting Note Extractor */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-indigo-600" />
            <h2 className="font-display font-semibold text-base text-slate-900">
              Meeting Notes → Structured Summary
            </h2>
          </div>

          <form onSubmit={handleExtract} className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Who did you meet?
              </label>
              <select
                value={selectedPersonId}
                onChange={(e) => setSelectedPersonId(e.target.value)}
                className="w-full h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900"
              >
                <option value="">Select a connection (optional)...</option>
                {connectedProfiles.map((p) =>
                  p ? (
                    <option key={p.id} value={p.id}>
                      {p.full_name} · {p.company_name}
                    </option>
                  ) : null
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Raw Meeting Notes
              </label>
              <Textarea
                rows={4}
                placeholder="e.g. Met Meera at Chennai Startup Summit. Discussed our Q3 retention metrics and pre-seed round. She wants our deck by Friday and offered intros to 2 D2C founders."
                value={rawNote}
                onChange={(e) => setRawNote(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={extracting}>
              <Sparkles className="w-4 h-4" />
              {extracting ? 'Analyzing Notes...' : 'Extract Insights'}
            </Button>
          </form>

          {extracted && (
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 space-y-2 text-xs">
                <p className="font-semibold text-slate-900">Summary: {extracted.summary}</p>
                {extracted.opportunities.length > 0 && (
                  <p className="text-slate-700">
                    <strong>Opportunities:</strong> {extracted.opportunities.join('; ')}
                  </p>
                )}
                <p className="text-indigo-700 font-medium">
                  Suggested Next Action: {extracted.suggested_next_action} (in{' '}
                  {extracted.recommended_follow_up_days} days)
                </p>
                <div className="bg-white rounded-lg p-2.5 border border-indigo-100 text-slate-700">
                  <strong>Draft Message:</strong> {extracted.suggested_message}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={!selectedPersonId || approvedSaved}
                  onClick={handleApproveAndSave}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {approvedSaved ? 'Saved to Notes & Follow-ups' : 'Approve & Save Follow-up'}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!selectedPersonId || approvedSent}
                  onClick={handleApproveAndSend}
                >
                  <Send className="w-3.5 h-3.5" />
                  {approvedSent ? 'Message Sent' : 'Approve & Send Message'}
                </Button>
              </div>
              {!selectedPersonId && (
                <p className="text-[11px] text-amber-600">
                  Select a connection above to save or send.
                </p>
              )}
            </div>
          )}
        </Card>

        {/* Networking Q&A */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-indigo-600" />
            <h2 className="font-display font-semibold text-base text-slate-900">
              Ask About Your Network
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            Ask questions about your overdue follow-ups, recent events, or connection notes.
          </p>

          <form onSubmit={handleAsk} className="flex gap-2">
            <Input
              placeholder="e.g. What follow-ups are overdue?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <Button type="submit" disabled={asking}>
              {asking ? '...' : 'Ask'}
            </Button>
          </form>

          {qaAnswer && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-700">
              {qaAnswer}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
