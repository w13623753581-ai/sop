export interface Contact {
  id: string;
  name: string;
  avatar: string;
  relationship: string;
  closeness: 1 | 2 | 3 | 4 | 5;
  lastContact: number;
  contactFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  notes: string;
  tags: string[];
  socialMedia: {
    wechat?: string;
    qq?: string;
    email?: string;
    phone?: string;
  };
  importantDates: {
    birthday?: number;
    anniversary?: number;
    other?: { name: string; date: number }[];
  };
  interactions: Interaction[];
}

export interface SocialGroup {
  id: string;
  name: string;
  color: string;
  contacts: string[];
  description: string;
}

export interface Interaction {
  id: string;
  type: 'message' | 'call' | 'meeting' | 'gift' | 'help';
  date: number;
  note: string;
  sentiment: 'positive' | 'neutral' | 'negative';
}

export interface Message {
  id: string;
  contactId: string;
  content: string;
  timestamp: number;
  read: boolean;
  type: 'sent' | 'received';
}