import React, { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  DEMO_CONNECTION_REQUESTS,
  DEMO_CONNECTIONS,
  DEMO_CURRENT_USER_ID,
  DEMO_EVENT_MEMBERS,
  DEMO_EVENT_RSVPS,
  DEMO_EVENTS,
  DEMO_FOLLOW_UPS,
  DEMO_INTERACTION_LOGS,
  DEMO_MEETING_REQUESTS,
  DEMO_MESSAGES,
  DEMO_NOTIFICATIONS,
  DEMO_PRIVATE_NOTES,
  DEMO_PROFILES,
} from '@/data/demoData';
import type {
  AppNotification,
  Connection,
  ConnectionRequest,
  DirectMessage,
  Event,
  EventMeetingRequest,
  EventMember,
  EventRsvp,
  FollowUp,
  FollowUpStatus,
  InteractionLog,
  InteractionType,
  PrivateNote,
  Profile,
  RelationshipStatus,
} from '@/types';

interface AppContextValue {
  isLoading: boolean;
  isDemoMode: boolean;
  isSupabaseConfigured: boolean;
  isAuthenticated: boolean;
  currentProfile: Profile | null;
  profiles: Profile[];
  connectionRequests: ConnectionRequest[];
  connections: Connection[];
  events: Event[];
  eventMembers: EventMember[];
  privateNotes: PrivateNote[];
  notifications: AppNotification[];
  followUps: FollowUp[];
  messages: DirectMessage[];
  eventRsvps: EventRsvp[];
  meetingRequests: EventMeetingRequest[];
  interactionLogs: InteractionLog[];

  // Auth
  enterDemoMode: () => void;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  signInWithGoogle: () => Promise<{ error?: string }>;
  resetPassword: (email: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;

  // Profile
  updateProfile: (updates: Partial<Profile>) => Promise<{ error?: string }>;
  getProfileById: (id: string) => Profile | undefined;
  getProfileByQrToken: (token: string) => Profile | undefined;

  // Networking
  getRelationshipStatus: (targetProfileId: string) => {
    status: RelationshipStatus;
    request?: ConnectionRequest;
    connection?: Connection;
  };
  sendConnectionRequest: (
    receiverId: string,
    eventId?: string,
    message?: string
  ) => Promise<{ error?: string }>;
  respondToConnectionRequest: (
    requestId: string,
    decision: 'accepted' | 'declined'
  ) => Promise<{ error?: string }>;
  removeConnection: (connectionId: string) => Promise<void>;

  // Notes
  getPrivateNote: (targetProfileId: string) => string;
  savePrivateNote: (targetProfileId: string, content: string) => Promise<void>;

  // Events
  joinEventByCode: (code: string) => Promise<{ event?: Event; error?: string }>;
  createEvent: (data: {
    name: string;
    description: string;
    location: string;
    category: string;
    date: string;
  }) => Promise<{ event?: Event; error?: string }>;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Follow-ups
  addFollowUp: (input: {
    target_profile_id: string;
    next_action: string;
    due_at: string;
    discussion_summary?: string;
    event_name?: string;
    notes?: string;
  }) => void;
  updateFollowUpStatus: (id: string, status: FollowUpStatus) => void;
  rescheduleFollowUp: (id: string, newDueAt: string) => void;

  // Messaging
  sendMessage: (receiverId: string, content: string) => void;
  markMessagesRead: (senderId: string) => void;

  // Event Networking 2.0
  rsvpEvent: (eventId: string, status: 'going' | 'interested', interests?: string[]) => void;
  checkInEvent: (eventId: string) => void;
  requestEventMeeting: (input: {
    event_id: string;
    recipient_id: string;
    proposed_time: string;
    topic: string;
  }) => void;
  respondToMeetingRequest: (id: string, decision: 'accepted' | 'declined') => void;

  // Relationship Intelligence
  logInteraction: (targetProfileId: string, type: InteractionType, summary: string) => void;
  getConnectionStrength: (targetProfileId: string) => {
    score: number;
    label: 'New' | 'Warm' | 'Strong';
  };
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const DEMO_STORAGE_KEY = 'founder_connect_demo_state_v1';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [currentProfile, setCurrentProfile] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>(DEMO_PROFILES);
  const [connectionRequests, setConnectionRequests] = useState<ConnectionRequest[]>(
    DEMO_CONNECTION_REQUESTS
  );
  const [connections, setConnections] = useState<Connection[]>(DEMO_CONNECTIONS);
  const [events, setEvents] = useState<Event[]>(DEMO_EVENTS);
  const [eventMembers, setEventMembers] = useState<EventMember[]>(DEMO_EVENT_MEMBERS);
  const [privateNotes, setPrivateNotes] = useState<PrivateNote[]>(DEMO_PRIVATE_NOTES);
  const [notifications, setNotifications] = useState<AppNotification[]>(DEMO_NOTIFICATIONS);
  const [followUps, setFollowUps] = useState<FollowUp[]>(DEMO_FOLLOW_UPS);
  const [messages, setMessages] = useState<DirectMessage[]>(DEMO_MESSAGES);
  const [eventRsvps, setEventRsvps] = useState<EventRsvp[]>(DEMO_EVENT_RSVPS);
  const [meetingRequests, setMeetingRequests] = useState<EventMeetingRequest[]>(DEMO_MEETING_REQUESTS);
  const [interactionLogs, setInteractionLogs] = useState<InteractionLog[]>(DEMO_INTERACTION_LOGS);

  // Initialize session
  useEffect(() => {
    const init = async () => {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          setIsAuthenticated(true);
          await loadSupabaseData(data.session.user.id);
        }
      } else {
        activateDemoSession();
      }
      setIsLoading(false);
    };
    init();
  }, []);

  const activateDemoSession = () => {
    setIsDemoMode(true);
    setIsAuthenticated(true);
    setProfiles(DEMO_PROFILES);
    setCurrentProfile(DEMO_PROFILES.find((p) => p.id === DEMO_CURRENT_USER_ID) || DEMO_PROFILES[0]);
    setConnectionRequests(DEMO_CONNECTION_REQUESTS);
    setConnections(DEMO_CONNECTIONS);
    setEvents(DEMO_EVENTS);
    setEventMembers(DEMO_EVENT_MEMBERS);
    setPrivateNotes(DEMO_PRIVATE_NOTES);
    setNotifications(DEMO_NOTIFICATIONS);
    localStorage.setItem(DEMO_STORAGE_KEY, 'active');
  };

  const loadSupabaseData = async (userId: string) => {
    if (!supabase) return;
    const [
      { data: profs },
      { data: reqs },
      { data: conns },
      { data: evs },
      { data: ems },
      { data: notes },
      { data: notifs },
    ] = await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('connection_requests').select('*'),
      supabase.from('connections').select('*'),
      supabase.from('events').select('*'),
      supabase.from('event_members').select('*'),
      supabase.from('private_notes').select('*').eq('author_id', userId),
      supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    ]);

    if (profs) {
      setProfiles(profs as Profile[]);
      const mine = (profs as Profile[]).find((p) => p.id === userId) || null;
      setCurrentProfile(mine);
    }
    if (reqs) setConnectionRequests(reqs as ConnectionRequest[]);
    if (conns) setConnections(conns as Connection[]);
    if (evs) setEvents(evs as Event[]);
    if (ems) setEventMembers(ems as EventMember[]);
    if (notes) setPrivateNotes(notes as PrivateNote[]);
    if (notifs) setNotifications(notifs as AppNotification[]);
  };

  const enterDemoMode = () => {
    activateDemoSession();
  };

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase is not configured. Use Interactive Demo Mode or add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    if (data.user) {
      setIsDemoMode(false);
      setIsAuthenticated(true);
      await loadSupabaseData(data.user.id);
    }
    return {};
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase is not configured. Use Interactive Demo Mode or add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY.' };
    }
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error) return { error: error.message };
    if (data.user) {
      const newProfile: Partial<Profile> = {
        id: data.user.id,
        full_name: fullName,
        email,
        headline: '',
        designation: '',
        company_name: '',
        industry: 'SaaS & Cloud',
        city: '',
        bio: '',
        building_what: '',
        company_stage: 'MVP',
        networking_intentions: ['Learning and networking'],
        show_email: false,
        show_phone: false,
        event_discoverable: true,
      };
      await supabase.from('profiles').insert(newProfile);
      setIsDemoMode(false);
      setIsAuthenticated(true);
      await loadSupabaseData(data.user.id);
    }
    return {};
  };

  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Google OAuth requires Supabase configuration.' };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) return { error: error.message };
    return {};
  };

  const resetPassword = async (email: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Password reset requires Supabase configuration.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth`,
    });
    if (error) return { error: error.message };
    return {};
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase && !isDemoMode) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(DEMO_STORAGE_KEY);
    setIsDemoMode(false);
    setIsAuthenticated(false);
    setCurrentProfile(null);
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!currentProfile) return { error: 'Not authenticated' };
    const updated: Profile = {
      ...currentProfile,
      ...updates,
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase && !isDemoMode) {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', currentProfile.id);
      if (error) return { error: error.message };
    }

    setCurrentProfile(updated);
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    return {};
  };

  const getProfileById = (id: string) => profiles.find((p) => p.id === id);

  const getProfileByQrToken = (token: string) => {
    const clean = token.trim().split('/').pop() || token.trim();
    return profiles.find((p) => p.qr_token === clean || p.id === clean);
  };

  const getRelationshipStatus = (targetProfileId: string) => {
    if (!currentProfile) return { status: 'none' as RelationshipStatus };

    const existingConn = connections.find(
      (c) =>
        (c.user_a_id === currentProfile.id && c.user_b_id === targetProfileId) ||
        (c.user_b_id === currentProfile.id && c.user_a_id === targetProfileId)
    );
    if (existingConn) {
      return { status: 'connected' as RelationshipStatus, connection: existingConn };
    }

    const sentReq = connectionRequests.find(
      (r) => r.sender_id === currentProfile.id && r.receiver_id === targetProfileId
    );
    if (sentReq) {
      if (sentReq.status === 'pending') return { status: 'request_sent' as RelationshipStatus, request: sentReq };
      if (sentReq.status === 'declined') return { status: 'declined' as RelationshipStatus, request: sentReq };
    }

    const receivedReq = connectionRequests.find(
      (r) => r.sender_id === targetProfileId && r.receiver_id === currentProfile.id
    );
    if (receivedReq) {
      if (receivedReq.status === 'pending') return { status: 'request_received' as RelationshipStatus, request: receivedReq };
      if (receivedReq.status === 'declined') return { status: 'declined' as RelationshipStatus, request: receivedReq };
    }

    return { status: 'none' as RelationshipStatus };
  };

  const sendConnectionRequest = async (
    receiverId: string,
    eventId?: string,
    message?: string
  ) => {
    if (!currentProfile) return { error: 'Not authenticated' };
    if (receiverId === currentProfile.id) return { error: 'Cannot connect with yourself' };

    const eventObj = eventId ? events.find((e) => e.id === eventId) : undefined;
    const newReq: ConnectionRequest = {
      id: `req-${Date.now()}`,
      sender_id: currentProfile.id,
      receiver_id: receiverId,
      event_id: eventId,
      event_name: eventObj?.name,
      message,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase && !isDemoMode) {
      const { error } = await supabase.from('connection_requests').insert({
        sender_id: currentProfile.id,
        receiver_id: receiverId,
        event_id: eventId || null,
        message: message || null,
      });
      if (error) return { error: error.message };
    }

    setConnectionRequests((prev) => [newReq, ...prev]);
    return {};
  };

  const respondToConnectionRequest = async (
    requestId: string,
    decision: 'accepted' | 'declined'
  ) => {
    if (!currentProfile) return { error: 'Not authenticated' };
    const req = connectionRequests.find((r) => r.id === requestId);
    if (!req) return { error: 'Request not found' };

    if (isSupabaseConfigured && supabase && !isDemoMode) {
      const { error } = await supabase
        .from('connection_requests')
        .update({ status: decision, updated_at: new Date().toISOString() })
        .eq('id', requestId);
      if (error) return { error: error.message };

      if (decision === 'accepted') {
        await supabase.from('connections').insert({
          user_a_id: req.sender_id,
          user_b_id: req.receiver_id,
          event_id: req.event_id || null,
        });
      }
    }

    setConnectionRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: decision, updated_at: new Date().toISOString() } : r
      )
    );

    if (decision === 'accepted') {
      const newConn: Connection = {
        id: `conn-${Date.now()}`,
        user_a_id: req.sender_id,
        user_b_id: req.receiver_id,
        event_id: req.event_id,
        event_name: req.event_name,
        connected_at: new Date().toISOString(),
      };
      setConnections((prev) => [newConn, ...prev]);
    }
    return {};
  };

  const removeConnection = async (connectionId: string) => {
    if (isSupabaseConfigured && supabase && !isDemoMode) {
      await supabase.from('connections').delete().eq('id', connectionId);
    }
    setConnections((prev) => prev.filter((c) => c.id !== connectionId));
  };

  const getPrivateNote = (targetProfileId: string) => {
    if (!currentProfile) return '';
    return (
      privateNotes.find(
        (n) => n.author_id === currentProfile.id && n.target_profile_id === targetProfileId
      )?.content || ''
    );
  };

  const savePrivateNote = async (targetProfileId: string, content: string) => {
    if (!currentProfile) return;
    const now = new Date().toISOString();

    if (isSupabaseConfigured && supabase && !isDemoMode) {
      await supabase.from('private_notes').upsert(
        {
          author_id: currentProfile.id,
          target_profile_id: targetProfileId,
          content,
          updated_at: now,
        },
        { onConflict: 'author_id,target_profile_id' }
      );
    }

    setPrivateNotes((prev) => {
      const exists = prev.some(
        (n) => n.author_id === currentProfile.id && n.target_profile_id === targetProfileId
      );
      if (exists) {
        return prev.map((n) =>
          n.author_id === currentProfile.id && n.target_profile_id === targetProfileId
            ? { ...n, content, updated_at: now }
            : n
        );
      }
      return [
        ...prev,
        {
          id: `note-${Date.now()}`,
          author_id: currentProfile.id,
          target_profile_id: targetProfileId,
          content,
          updated_at: now,
        },
      ];
    });
  };

  const joinEventByCode = async (code: string) => {
    if (!currentProfile) return { error: 'Not authenticated' };
    const cleanCode = code.trim().toUpperCase();
    const found = events.find((e) => e.join_code.toUpperCase() === cleanCode);
    if (!found) return { error: `No event found with code "${cleanCode}". Try CSS2026.` };

    const alreadyJoined = eventMembers.some(
      (em) => em.event_id === found.id && em.profile_id === currentProfile.id
    );
    if (!alreadyJoined) {
      if (isSupabaseConfigured && supabase && !isDemoMode) {
        await supabase.from('event_members').insert({
          event_id: found.id,
          profile_id: currentProfile.id,
        });
      }
      setEventMembers((prev) => [
        ...prev,
        {
          id: `em-${Date.now()}`,
          event_id: found.id,
          profile_id: currentProfile.id,
          joined_at: new Date().toISOString(),
        },
      ]);
    }
    return { event: found };
  };

  const createEvent = async (data: {
    name: string;
    description: string;
    location: string;
    category: string;
    date: string;
  }) => {
    if (!currentProfile) return { error: 'Not authenticated' };
    const joinCode =
      data.name
        .replace(/[^A-Za-z0-9]/g, '')
        .slice(0, 4)
        .toUpperCase() + Math.floor(100 + Math.random() * 900);

    const newEvent: Event = {
      id: `event-${Date.now()}`,
      name: data.name,
      description: data.description,
      location: data.location,
      category: data.category,
      date: data.date,
      join_code: joinCode,
      organizer_id: currentProfile.id,
      organizer_name: currentProfile.full_name,
      is_demo: isDemoMode,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseConfigured && supabase && !isDemoMode) {
      const { error } = await supabase.from('events').insert(newEvent);
      if (error) return { error: error.message };
    }

    setEvents((prev) => [newEvent, ...prev]);
    setEventMembers((prev) => [
      ...prev,
      {
        id: `em-${Date.now()}`,
        event_id: newEvent.id,
        profile_id: currentProfile.id,
        joined_at: new Date().toISOString(),
      },
    ]);
    return { event: newEvent };
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const computeFollowUpStatus = (dueAt: string): FollowUpStatus => {
    const dueDate = dueAt.split('T')[0];
    const today = new Date().toISOString().split('T')[0];
    if (dueDate < today) return 'overdue';
    if (dueDate === today) return 'due_today';
    return 'pending';
  };

  const logInteraction = (targetProfileId: string, type: InteractionType, summary: string) => {
    if (!currentProfile) return;
    setInteractionLogs((prev) => [
      {
        id: `int-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: currentProfile.id,
        target_profile_id: targetProfileId,
        type,
        summary,
        created_at: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const addFollowUp: AppContextValue['addFollowUp'] = (input) => {
    if (!currentProfile) return;
    const now = new Date().toISOString();
    const status = computeFollowUpStatus(input.due_at);
    const newFu: FollowUp = {
      id: `fu-${Date.now()}`,
      user_id: currentProfile.id,
      target_profile_id: input.target_profile_id,
      next_action: input.next_action,
      due_at: input.due_at,
      status,
      discussion_summary: input.discussion_summary,
      event_name: input.event_name,
      notes: input.notes,
      created_at: now,
      updated_at: now,
    };
    setFollowUps((prev) => [newFu, ...prev]);
    logInteraction(input.target_profile_id, 'follow_up_created', `Scheduled: ${input.next_action}`);
    if (status === 'due_today' || status === 'overdue') {
      const target = getProfileById(input.target_profile_id);
      setNotifications((prev) => [
        {
          id: `notif-fu-${Date.now()}`,
          user_id: currentProfile.id,
          type: 'follow_up_reminder',
          title: status === 'overdue' ? 'Overdue Follow-up' : 'Follow-up Due Today',
          body: `${input.next_action}${target ? ` with ${target.full_name}` : ''}`,
          link_to: '/follow-ups',
          related_profile_id: input.target_profile_id,
          read: false,
          created_at: now,
        },
        ...prev,
      ]);
    }
  };

  const updateFollowUpStatus = (id: string, status: FollowUpStatus) => {
    const now = new Date().toISOString();
    setFollowUps((prev) =>
      prev.map((fu) => {
        if (fu.id !== id) return fu;
        if (status === 'completed') {
          logInteraction(fu.target_profile_id, 'follow_up_completed', `Completed: ${fu.next_action}`);
        }
        return {
          ...fu,
          status,
          completed_at: status === 'completed' ? now : fu.completed_at,
          updated_at: now,
        };
      })
    );
  };

  const rescheduleFollowUp = (id: string, newDueAt: string) => {
    const now = new Date().toISOString();
    const status = computeFollowUpStatus(newDueAt);
    setFollowUps((prev) =>
      prev.map((fu) =>
        fu.id === id ? { ...fu, due_at: newDueAt, status, updated_at: now } : fu
      )
    );
  };

  const sendMessage = (receiverId: string, content: string) => {
    if (!currentProfile || !content.trim()) return;
    const now = new Date().toISOString();
    const msg: DirectMessage = {
      id: `msg-${Date.now()}`,
      sender_id: currentProfile.id,
      receiver_id: receiverId,
      content: content.trim(),
      created_at: now,
    };
    setMessages((prev) => [...prev, msg]);
    logInteraction(receiverId, 'message_sent', `Sent message: "${content.trim().slice(0, 60)}"`);
  };

  const markMessagesRead = (senderId: string) => {
    if (!currentProfile) return;
    const now = new Date().toISOString();
    setMessages((prev) =>
      prev.map((m) =>
        m.sender_id === senderId && m.receiver_id === currentProfile.id && !m.read_at
          ? { ...m, read_at: now }
          : m
      )
    );
  };

  const rsvpEvent = (eventId: string, status: 'going' | 'interested', interests: string[] = []) => {
    if (!currentProfile) return;
    setEventRsvps((prev) => {
      const existing = prev.find((r) => r.event_id === eventId && r.profile_id === currentProfile.id);
      if (existing) {
        return prev.map((r) =>
          r.id === existing.id ? { ...r, status, interests: interests.length ? interests : r.interests } : r
        );
      }
      return [
        ...prev,
        {
          id: `rsvp-${Date.now()}`,
          event_id: eventId,
          profile_id: currentProfile.id,
          status,
          interests,
          created_at: new Date().toISOString(),
        },
      ];
    });
  };

  const checkInEvent = (eventId: string) => {
    if (!currentProfile) return;
    const now = new Date().toISOString();
    setEventRsvps((prev) => {
      const existing = prev.find((r) => r.event_id === eventId && r.profile_id === currentProfile.id);
      if (existing) {
        return prev.map((r) =>
          r.id === existing.id ? { ...r, status: 'checked_in', checked_in_at: now } : r
        );
      }
      return [
        ...prev,
        {
          id: `rsvp-${Date.now()}`,
          event_id: eventId,
          profile_id: currentProfile.id,
          status: 'checked_in',
          interests: [],
          checked_in_at: now,
          created_at: now,
        },
      ];
    });
  };

  const requestEventMeeting: AppContextValue['requestEventMeeting'] = (input) => {
    if (!currentProfile) return;
    const now = new Date().toISOString();
    setMeetingRequests((prev) => [
      {
        id: `meet-${Date.now()}`,
        event_id: input.event_id,
        requester_id: currentProfile.id,
        recipient_id: input.recipient_id,
        proposed_time: input.proposed_time,
        topic: input.topic,
        status: 'pending',
        created_at: now,
      },
      ...prev,
    ]);
    logInteraction(input.recipient_id, 'meeting_scheduled', `Requested meeting: ${input.topic}`);
  };

  const respondToMeetingRequest = (id: string, decision: 'accepted' | 'declined') => {
    setMeetingRequests((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status: decision } : m))
    );
  };

  const getConnectionStrength = (targetProfileId: string) => {
    const logs = interactionLogs.filter((l) => l.target_profile_id === targetProfileId).length;
    const msgs = messages.filter(
      (m) => m.sender_id === targetProfileId || m.receiver_id === targetProfileId
    ).length;
    const completedFus = followUps.filter(
      (f) => f.target_profile_id === targetProfileId && f.status === 'completed'
    ).length;
    const score = Math.min(100, 20 + logs * 15 + msgs * 10 + completedFus * 20);
    const label: 'New' | 'Warm' | 'Strong' = score >= 70 ? 'Strong' : score >= 40 ? 'Warm' : 'New';
    return { score, label };
  };

  return (
    <AppContext.Provider
      value={{
        isLoading,
        isDemoMode,
        isSupabaseConfigured,
        isAuthenticated,
        currentProfile,
        profiles,
        connectionRequests,
        connections,
        events,
        eventMembers,
        privateNotes,
        notifications,
        followUps,
        messages,
        eventRsvps,
        meetingRequests,
        interactionLogs,
        enterDemoMode,
        signIn,
        signUp,
        signInWithGoogle,
        resetPassword,
        signOut,
        updateProfile,
        getProfileById,
        getProfileByQrToken,
        getRelationshipStatus,
        sendConnectionRequest,
        respondToConnectionRequest,
        removeConnection,
        getPrivateNote,
        savePrivateNote,
        joinEventByCode,
        createEvent,
        markNotificationRead,
        markAllNotificationsRead,
        addFollowUp,
        updateFollowUpStatus,
        rescheduleFollowUp,
        sendMessage,
        markMessagesRead,
        rsvpEvent,
        checkInEvent,
        requestEventMeeting,
        respondToMeetingRequest,
        logInteraction,
        getConnectionStrength,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
