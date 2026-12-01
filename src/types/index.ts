export type CompanyStage =
  | 'Idea'
  | 'MVP'
  | 'Early Stage'
  | 'Growth'
  | 'Established';

export type NetworkingIntention =
  | 'Looking for investors'
  | 'Looking for co-founders'
  | 'Looking for mentors'
  | 'Looking for customers'
  | 'Looking for business partnerships'
  | 'Hiring talent'
  | 'Looking for job opportunities'
  | 'Learning and networking';

export const NETWORKING_INTENTIONS: NetworkingIntention[] = [
  'Looking for investors',
  'Looking for co-founders',
  'Looking for mentors',
  'Looking for customers',
  'Looking for business partnerships',
  'Hiring talent',
  'Looking for job opportunities',
  'Learning and networking',
];

export const COMPANY_STAGES: CompanyStage[] = [
  'Idea',
  'MVP',
  'Early Stage',
  'Growth',
  'Established',
];

export const INDUSTRIES = [
  'SaaS & Cloud',
  'AI & Machine Learning',
  'FinTech',
  'HealthTech',
  'EdTech',
  'E-Commerce & D2C',
  'CleanTech & Sustainability',
  'AgriTech',
  'DeepTech & Hardware',
  'Venture Capital & Angel',
  'Consulting & Services',
  'Other',
];

export interface Profile {
  id: string;
  qr_token: string; // Public, non-sequential token used in QR URLs
  full_name: string;
  avatar_url?: string;
  headline: string;
  designation: string;
  company_name: string;
  industry: string;
  city: string;
  bio: string;
  building_what: string;
  company_website?: string;
  linkedin_url?: string;
  company_stage: CompanyStage;
  networking_intentions: NetworkingIntention[];
  email: string;
  phone?: string;
  show_email: boolean;
  show_phone: boolean;
  event_discoverable: boolean;
  is_demo?: boolean;
  created_at: string;
  updated_at: string;
}

export type ConnectionRequestStatus =
  | 'pending'
  | 'accepted'
  | 'declined';

export type RelationshipStatus =
  | 'none'
  | 'request_sent'
  | 'request_received'
  | 'connected'
  | 'declined';

export interface ConnectionRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  event_id?: string;
  event_name?: string;
  message?: string;
  status: ConnectionRequestStatus;
  created_at: string;
  updated_at: string;
}

export interface Connection {
  id: string;
  user_a_id: string;
  user_b_id: string;
  event_id?: string;
  event_name?: string;
  connected_at: string;
}

export interface PrivateNote {
  id: string;
  author_id: string;
  target_profile_id: string;
  content: string;
  updated_at: string;
}

export interface Event {
  id: string;
  name: string;
  description: string;
  location: string;
  category: string;
  date: string;
  join_code: string;
  organizer_id: string;
  organizer_name: string;
  is_demo?: boolean;
  created_at: string;
}

export interface EventMember {
  id: string;
  event_id: string;
  profile_id: string;
  joined_at: string;
}

export type NotificationType =
  | 'connection_request'
  | 'connection_accepted'
  | 'event_invite'
  | 'event_announcement';

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  body: string;
  link_to: string;
  related_profile_id?: string;
  related_event_id?: string;
  read: boolean;
  created_at: string;
}
