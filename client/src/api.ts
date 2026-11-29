import {
  CommunityEvent,
  MonitoredSource,
  SyncStatus,
} from './types';

const API_BASE = '/api';

export interface AvailableFilters {
  organizations: string[];
  orgGroups: string[];
  neighborhoods: string[];
  categories: string[];
}

export async function fetchUpcomingEvents(params?: {
  filter?: 'upcoming' | 'all' | 'past' | 'weekend' | 'week' | 'month';
  search?: string;
  platform?: string;
  organization?: string;
  neighborhood?: string;
  category?: string;
  excludeOrgs?: string[];
  excludeSites?: string[];
}): Promise<{
  events: CommunityEvent[];
  total: number;
  filter: string;
  availableFilters?: AvailableFilters;
}> {
  const query = new URLSearchParams();
  query.set('_t', Date.now().toString());
  if (params?.filter) query.set('filter', params.filter);
  if (params?.search) query.set('search', params.search);
  if (params?.platform && params.platform !== 'ALL') query.set('platform', params.platform);
  if (params?.organization && params.organization !== 'ALL') query.set('organization', params.organization);
  if (params?.neighborhood && params.neighborhood !== 'ALL') query.set('neighborhood', params.neighborhood);
  if (params?.category && params.category !== 'ALL') query.set('category', params.category);
  if (params?.excludeOrgs && params.excludeOrgs.length > 0) {
    query.set('excludeOrgs', params.excludeOrgs.join(','));
  }
  if (params?.excludeSites && params.excludeSites.length > 0) {
    query.set('excludeSites', params.excludeSites.join(','));
  }

  // Request /api/community-feed to prevent ad-blockers and privacy shields from blocking /api/events/*
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/community-feed?${query.toString()}`);
    if (!res.ok) {
      res = await fetch(`${API_BASE}/events/upcoming?${query.toString()}`);
    }
  } catch {
    res = await fetch(`${API_BASE}/events/upcoming?${query.toString()}`);
  }

  if (!res.ok) throw new Error('Failed to fetch events');
  return await res.json();
}

export async function fetchSources(): Promise<MonitoredSource[]> {
  const res = await fetch(`${API_BASE}/sources?_t=${Date.now()}`);
  if (!res.ok) throw new Error('Failed to fetch monitored sources');
  const data = await res.json();
  return data.sources || [];
}

export async function addSource(url: string, name?: string): Promise<MonitoredSource> {
  const res = await fetch(`${API_BASE}/sources`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, name }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to add source');
  return data.source;
}

export async function deleteSource(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/sources/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete source');
}

export async function triggerSync(): Promise<{ success: boolean; results?: any[] }> {
  const res = await fetch(`${API_BASE}/sources/sync`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to trigger synchronization');
  return await res.json();
}

export async function fetchSyncStatus(): Promise<SyncStatus> {
  const res = await fetch(`${API_BASE}/sync/status?_t=${Date.now()}`);
  if (!res.ok) throw new Error('Failed to fetch sync status');
  return await res.json();
}

export interface CommunitySuggestion {
  url: string;
  title?: string;
  organization?: string;
  neighborhood?: string;
  notes?: string;
}

export async function submitCommunityEvent(data: CommunitySuggestion): Promise<{
  success: boolean;
  message: string;
}> {
  const res = await fetch(`${API_BASE}/submit-event`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const resData = await res.json();
  if (!res.ok) throw new Error(resData.error || 'Failed to submit event');
  return resData;
}
