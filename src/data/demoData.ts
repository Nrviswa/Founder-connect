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
  InteractionLog,
  PrivateNote,
  Profile,
} from '@/types';

export const DEMO_CURRENT_USER_ID = 'demo-user-arjun';

export const DEMO_PROFILES: Profile[] = [
  {
    id: DEMO_CURRENT_USER_ID,
    qr_token: 'fc_arjun_9x8k2m',
    full_name: 'Arjun Sundaram',
    headline: 'Building AI-powered supply chain visibility for D2C brands',
    designation: 'Co-Founder & CEO',
    company_name: 'KovaiFlow AI',
    industry: 'AI & Machine Learning',
    city: 'Chennai, Tamil Nadu',
    bio: 'Previously led product engineering at a B2B SaaS unicorn. Passionate about solving logistics bottlenecks for emerging Indian consumer brands.',
    building_what:
      'Real-time predictive inventory & dispatch orchestration platform for 500+ D2C brands.',
    company_website: 'https://kovaiflow.example.com',
    linkedin_url: 'https://linkedin.com/in/arjunsundaram-demo',
    company_stage: 'Early Stage',
    networking_intentions: [
      'Looking for investors',
      'Looking for customers',
      'Looking for business partnerships',
    ],
    email: 'arjun@kovaiflow.example.com',
    phone: '+91 98400 11223',
    show_email: true,
    show_phone: false,
    event_discoverable: true,
    is_demo: true,
    created_at: '2026-11-10T09:00:00Z',
    updated_at: '2026-11-20T10:30:00Z',
  },
  {
    id: 'demo-user-priya',
    qr_token: 'fc_priya_4p7v9q',
    full_name: 'Priya Venkatesh',
    headline: 'Partner at Cauvery Seed Fund | Backing pre-seed & seed founders',
    designation: 'Managing Partner',
    company_name: 'Cauvery Seed Fund',
    industry: 'Venture Capital & Angel',
    city: 'Bengaluru, Karnataka',
    bio: 'Investing ₹2Cr–₹10Cr checks in SaaS, FinTech, and DeepTech startups emerging from Tier-1 & Tier-2 India.',
    building_what:
      'Fund II ($35M) focused on technical founders building global products from South India.',
    company_website: 'https://cauveryfund.example.com',
    linkedin_url: 'https://linkedin.com/in/priyavenkatesh-demo',
    company_stage: 'Established',
    networking_intentions: [
      'Looking for business partnerships',
      'Learning and networking',
    ],
    email: 'priya@cauveryfund.example.com',
    phone: '+91 98801 44556',
    show_email: true,
    show_phone: false,
    event_discoverable: true,
    is_demo: true,
    created_at: '2026-11-05T08:00:00Z',
    updated_at: '2026-11-18T14:00:00Z',
  },
  {
    id: 'demo-user-karthik',
    qr_token: 'fc_karthik_7m3n5w',
    full_name: 'Karthik Rajagopal',
    headline: 'Founder @ AgriSense | IoT soil intelligence for precision farming',
    designation: 'Founder',
    company_name: 'AgriSense Labs',
    industry: 'AgriTech',
    city: 'Coimbatore, Tamil Nadu',
    bio: 'Hardware + AI engineer building low-cost solar soil sensors for delta farmers.',
    building_what:
      'Solar-powered IoT nodes + Tamil voice advisory app used by 4,200+ farmers.',
    company_website: 'https://agrisense.example.com',
    linkedin_url: 'https://linkedin.com/in/karthikrajagopal-demo',
    company_stage: 'MVP',
    networking_intentions: [
      'Looking for investors',
      'Looking for co-founders',
      'Looking for mentors',
    ],
    email: 'karthik@agrisense.example.com',
    phone: '+91 97890 33445',
    show_email: false,
    show_phone: false,
    event_discoverable: true,
    is_demo: true,
    created_at: '2026-11-12T11:00:00Z',
    updated_at: '2026-11-22T09:15:00Z',
  },
  {
    id: 'demo-user-meera',
    qr_token: 'fc_meera_2k9j8z',
    full_name: 'Meera Krishnan',
    headline: 'Scaling vernacular FinTech for MSMEs | Ex-Razorpay',
    designation: 'Co-Founder & COO',
    company_name: 'NidhiPay',
    industry: 'FinTech',
    city: 'Madurai, Tamil Nadu',
    bio: 'Helping textile and manufacturing MSMEs automate GST invoicing and instant working capital.',
    building_what:
      'Embedded credit & automated reconciliation suite for regional distributors.',
    company_website: 'https://nidhipay.example.com',
    linkedin_url: 'https://linkedin.com/in/meerakrishnan-demo',
    company_stage: 'Growth',
    networking_intentions: [
      'Hiring talent',
      'Looking for business partnerships',
      'Looking for customers',
    ],
    email: 'meera@nidhipay.example.com',
    phone: '+91 99401 77889',
    show_email: true,
    show_phone: true,
    event_discoverable: true,
    is_demo: true,
    created_at: '2026-11-08T12:00:00Z',
    updated_at: '2026-11-25T16:40:00Z',
  },
  {
    id: 'demo-user-vikram',
    qr_token: 'fc_vikram_6t2r4x',
    full_name: 'Vikramaditya S.',
    headline: 'Final year CS @ IIT Madras | Building developer tools',
    designation: 'Student & Indie Hacker',
    company_name: 'TraceLens',
    industry: 'SaaS & Cloud',
    city: 'Chennai, Tamil Nadu',
    bio: 'Open-source contributor passionate about observability, Rust, and developer productivity.',
    building_what:
      'Lightweight OpenTelemetry trace visualizer for serverless functions.',
    company_website: 'https://tracelens.example.com',
    linkedin_url: 'https://linkedin.com/in/vikrams-demo',
    company_stage: 'Idea',
    networking_intentions: [
      'Looking for mentors',
      'Looking for job opportunities',
      'Learning and networking',
    ],
    email: 'vikram@tracelens.example.com',
    show_email: true,
    show_phone: false,
    event_discoverable: true,
    is_demo: true,
    created_at: '2026-11-15T15:00:00Z',
    updated_at: '2026-11-26T11:20:00Z',
  },
];

export const DEMO_EVENTS: Event[] = [
  {
    id: 'demo-event-tamilpreneur',
    name: 'Chennai Startup Summit 2026',
    description:
      'Flagship annual gathering of Tamil founders, angel investors, ecosystem enablers, and aspiring entrepreneurs. Scan QR codes to exchange digital cards and build lasting collaborations.',
    location: 'Chennai Trade Centre, Tamil Nadu',
    category: 'Entrepreneurship and Business Networking',
    date: '2026-12-12',
    join_code: 'CSS2026',
    organizer_id: 'demo-user-priya',
    organizer_name: 'Priya Venkatesh',
    is_demo: true,
    created_at: '2026-11-01T08:00:00Z',
  },
  {
    id: 'demo-event-saas-chennai',
    name: 'SaaS Builders Meetup — Chennai',
    description:
      'Monthly tactical meetup for B2B SaaS founders, product leaders, and GTM operators.',
    location: 'Tidel Park, Chennai',
    category: 'SaaS & Technology',
    date: '2026-12-20',
    join_code: 'SAASCHN',
    organizer_id: DEMO_CURRENT_USER_ID,
    organizer_name: 'Arjun Sundaram',
    is_demo: true,
    created_at: '2026-11-14T10:00:00Z',
  },
];

export const DEMO_EVENT_MEMBERS: EventMember[] = [
  { id: 'em-1', event_id: 'demo-event-tamilpreneur', profile_id: DEMO_CURRENT_USER_ID, joined_at: '2026-11-15T09:00:00Z' },
  { id: 'em-2', event_id: 'demo-event-tamilpreneur', profile_id: 'demo-user-priya', joined_at: '2026-11-15T09:05:00Z' },
  { id: 'em-3', event_id: 'demo-event-tamilpreneur', profile_id: 'demo-user-karthik', joined_at: '2026-11-16T10:00:00Z' },
  { id: 'em-4', event_id: 'demo-event-tamilpreneur', profile_id: 'demo-user-meera', joined_at: '2026-11-16T11:30:00Z' },
  { id: 'em-5', event_id: 'demo-event-tamilpreneur', profile_id: 'demo-user-vikram', joined_at: '2026-11-17T14:20:00Z' },
  { id: 'em-6', event_id: 'demo-event-saas-chennai', profile_id: DEMO_CURRENT_USER_ID, joined_at: '2026-11-18T09:00:00Z' },
  { id: 'em-7', event_id: 'demo-event-saas-chennai', profile_id: 'demo-user-vikram', joined_at: '2026-11-19T12:00:00Z' },
];

export const DEMO_CONNECTION_REQUESTS: ConnectionRequest[] = [
  {
    id: 'req-1',
    sender_id: 'demo-user-karthik',
    receiver_id: DEMO_CURRENT_USER_ID,
    event_id: 'demo-event-tamilpreneur',
    event_name: 'Chennai Startup Summit 2026',
    message: 'Great chatting about logistics for AgriTech hardware! Let’s stay connected.',
    status: 'pending',
    created_at: '2026-11-27T16:00:00Z',
    updated_at: '2026-11-27T16:00:00Z',
  },
];

export const DEMO_CONNECTIONS: Connection[] = [
  {
    id: 'conn-1',
    user_a_id: DEMO_CURRENT_USER_ID,
    user_b_id: 'demo-user-meera',
    event_id: 'demo-event-tamilpreneur',
    event_name: 'Chennai Startup Summit 2026',
    connected_at: '2026-11-25T14:30:00Z',
  },
];

export const DEMO_PRIVATE_NOTES: PrivateNote[] = [
  {
    id: 'note-1',
    author_id: DEMO_CURRENT_USER_ID,
    target_profile_id: 'demo-user-meera',
    content: 'Interested in exploring NidhiPay embedded credit for our D2C merchants. Follow up next Tuesday.',
    updated_at: '2026-11-25T15:00:00Z',
  },
];

export const DEMO_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    user_id: DEMO_CURRENT_USER_ID,
    type: 'connection_request',
    title: 'New Connection Request',
    body: 'Karthik Rajagopal (AgriSense Labs) wants to connect with you.',
    link_to: '/network',
    related_profile_id: 'demo-user-karthik',
    read: false,
    created_at: '2026-11-27T16:00:00Z',
  },
  {
    id: 'notif-2',
    user_id: DEMO_CURRENT_USER_ID,
    type: 'connection_accepted',
    title: 'Connection Accepted',
    body: 'Meera Krishnan accepted your connection request at Chennai Startup Summit 2026.',
    link_to: '/network',
    related_profile_id: 'demo-user-meera',
    read: true,
    created_at: '2026-11-25T14:30:00Z',
  },
  {
    id: 'notif-3',
    user_id: DEMO_CURRENT_USER_ID,
    type: 'event_announcement',
    title: 'Event Announcement',
    body: 'Chennai Startup Summit 2026 attendee directory is now live! Join with code CSS2026.',
    link_to: '/events',
    related_event_id: 'demo-event-tamilpreneur',
    read: false,
    created_at: '2026-11-24T09:00:00Z',
  },
];

const todayIso = new Date().toISOString().split('T')[0];
const yesterdayIso = new Date(Date.now() - 86400000).toISOString().split('T')[0];
const inThreeDaysIso = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];

export const DEMO_FOLLOW_UPS: FollowUp[] = [
  {
    id: 'fu-1',
    user_id: DEMO_CURRENT_USER_ID,
    target_profile_id: 'demo-user-meera',
    next_action: 'Send seed pitch deck & Q3 unit economics',
    due_at: `${todayIso}T16:00:00Z`,
    status: 'due_today',
    discussion_summary: 'Discussed B2B SaaS GTM in Tamil Nadu and pre-seed ticket sizes.',
    event_name: 'Chennai Startup Summit 2026',
    notes: 'Meera asked for deck before Friday partner sync.',
    created_at: '2026-11-25T15:00:00Z',
    updated_at: '2026-11-25T15:00:00Z',
  },
  {
    id: 'fu-2',
    user_id: DEMO_CURRENT_USER_ID,
    target_profile_id: 'demo-user-karthik',
    next_action: 'Share supply-chain API sandbox credentials',
    due_at: `${yesterdayIso}T11:00:00Z`,
    status: 'overdue',
    discussion_summary: 'Explored integrating KovaiFlow AI into NidhiPay merchant logistics.',
    event_name: 'Chennai Startup Summit 2026',
    created_at: '2026-11-24T12:00:00Z',
    updated_at: '2026-11-24T12:00:00Z',
  },
  {
    id: 'fu-3',
    user_id: DEMO_CURRENT_USER_ID,
    target_profile_id: 'demo-user-meera',
    next_action: 'Schedule 20-min portfolio intro call',
    due_at: `${inThreeDaysIso}T10:30:00Z`,
    status: 'pending',
    discussion_summary: 'Follow up on warm intros to 2 D2C logistics founders.',
    event_name: 'Chennai Startup Summit 2026',
    created_at: '2026-11-26T09:00:00Z',
    updated_at: '2026-11-26T09:00:00Z',
  },
];

export const DEMO_MESSAGES: DirectMessage[] = [
  {
    id: 'msg-1',
    sender_id: 'demo-user-meera',
    receiver_id: DEMO_CURRENT_USER_ID,
    content: 'Great meeting you at Chennai Startup Summit! Send over your deck whenever ready.',
    read_at: '2026-11-25T15:10:00Z',
    created_at: '2026-11-25T15:05:00Z',
  },
  {
    id: 'msg-2',
    sender_id: DEMO_CURRENT_USER_ID,
    receiver_id: 'demo-user-meera',
    content: 'Thanks Meera! Polishing the Q3 retention slide and sharing it today.',
    read_at: '2026-11-25T15:15:00Z',
    created_at: '2026-11-25T15:12:00Z',
  },
];

export const DEMO_EVENT_RSVPS: EventRsvp[] = [
  {
    id: 'rsvp-1',
    event_id: 'demo-event-tamilpreneur',
    profile_id: DEMO_CURRENT_USER_ID,
    status: 'going',
    interests: ['AI & SaaS', 'Seed Fundraising', 'D2C Supply Chain'],
    created_at: '2026-11-20T10:00:00Z',
  },
];

export const DEMO_MEETING_REQUESTS: EventMeetingRequest[] = [
  {
    id: 'meet-1',
    event_id: 'demo-event-tamilpreneur',
    requester_id: 'demo-user-vikram',
    recipient_id: DEMO_CURRENT_USER_ID,
    proposed_time: '4:30 PM · Booth B2',
    topic: 'AI-driven cold-chain tracking for AgriTech',
    status: 'pending',
    created_at: '2026-11-26T08:30:00Z',
  },
];

export const DEMO_INTERACTION_LOGS: InteractionLog[] = [
  {
    id: 'int-1',
    user_id: DEMO_CURRENT_USER_ID,
    target_profile_id: 'demo-user-meera',
    type: 'connected',
    summary: 'Connected at Chennai Startup Summit 2026',
    created_at: '2026-11-25T14:30:00Z',
  },
  {
    id: 'int-2',
    user_id: DEMO_CURRENT_USER_ID,
    target_profile_id: 'demo-user-meera',
    type: 'message_sent',
    summary: 'Exchanged messages about Q3 retention & seed deck',
    created_at: '2026-11-25T15:12:00Z',
  },
  {
    id: 'int-3',
    user_id: DEMO_CURRENT_USER_ID,
    target_profile_id: 'demo-user-meera',
    type: 'follow_up_created',
    summary: 'Scheduled follow-up: Send seed pitch deck & Q3 unit economics',
    created_at: '2026-11-25T15:20:00Z',
  },
];
