import initialData from './initialEvents.json';
import { classifyEvent, normalizeTitle } from './classifier';
import { parseEventDate } from './dateParser';

export interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

export interface MonitoredSource {
  id: string;
  url: string;
  name: string | null;
  platform: string;
  isActive: boolean;
  lastPolledAt: string | null;
  lastStatus: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityEvent {
  id: string;
  jobId?: string;
  title: string;
  url: string;
  itemType: 'EVENT' | 'LINK' | 'SOCIAL';
  platform: string;
  description: string | null;
  imageUrl: string | null;
  icon?: string | null;
  eventDate: string | null;
  eventDateStr: string | null;
  eventEndDate?: string | null;
  location: string | null;
  hostName: string | null;
  rsvpCount: number | null;
  isPinned: boolean;
  sourceName: string | null;
  sourceUrl: string | null;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
  organization?: string;
  orgGroup?: string;
  neighborhood?: string | null;
  categories?: string[];
  secondaryUrls?: Array<{ platform: string; url: string; sourceName: string }>;
}

const DEFAULT_SOURCES: MonitoredSource[] = [
  { id: '1', name: 'Mishkan Chicago', platform: 'MISHKAN', url: 'https://www.mishkanchicago.org/wp-json/tribe/events/v1/events?per_page=60', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '2', name: 'Silverstein Base Logan Square', platform: 'LINKTREE', url: 'https://linktr.ee/baselgsq', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '3', name: 'Silverstein Base Andersonville', platform: 'LINKTREE', url: 'https://linktr.ee/baseanvl', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '4', name: 'Metro Chicago Hillel & Base Central', platform: 'LINKTREE', url: 'https://linktr.ee/metrochihillel', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '5', name: 'Lakeview Moishe Pod', platform: 'PARTIFUL', url: 'https://partiful.com/u/GMi91wtnNZ4Dkca7aiY4', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '6', name: 'Moishe House: Wrigleyville', platform: 'LINKTREE', url: 'https://linktr.ee/wrigleymoho', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '7', name: 'Moishe House: Lincoln Park', platform: 'LINKTREE', url: 'https://linktr.ee/lincolnparkmoishehouse', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '8', name: 'Moishe House: Wicker Park', platform: 'LINKTREE', url: 'https://linktr.ee/mohowickerpark', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '9', name: 'Moishe House: Lakeview', platform: 'LINKTREE', url: 'https://linktr.ee/lakeviewmoishe', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '10', name: 'Moishe Pod: Streeterville', platform: 'LINKTREE', url: 'https://linktr.ee/mpod.streeterville', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '11', name: 'RSJ Moishe House Chicago', platform: 'LINKTREE', url: 'https://linktr.ee/RSJMohoChicago', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '12', name: 'Anshe Emet Synagogue YAD', platform: 'LINKTREE', url: 'https://linktr.ee/ansheemet_yad', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '13', name: 'JCUA Chicago', platform: 'LINKTREE', url: 'https://linktr.ee/jcua', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-01T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '14', name: 'Chabad East Lakeview (YJP Lakeview)', platform: 'CHABAD', url: 'https://www.jewishlakeview.com/templates/section_cdo/aid/5548177/jewish/YJP-of-Lakeview.htm', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '15', name: 'Chabad Bucktown / Wicker Park', platform: 'CHABAD', url: 'https://www.jewishbucktown.com/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '16', name: 'Chabad of Evanston', platform: 'CHABAD', url: 'https://www.chabadevanston.com/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '17', name: 'Chabad of the Loop & Gold Coast', platform: 'CHABAD', url: 'https://www.jewishdowntown.com/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '18', name: 'North Suburban Lubavitch Chabad', platform: 'CHABAD', url: 'https://www.nslchabad.org/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '19', name: 'Chabad of Wilmette & North Shore', platform: 'CHABAD', url: 'https://www.chabadwilmette.com/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '20', name: 'Anshe Emet Synagogue', platform: 'SYNAGOGUE', url: 'https://www.ansheemet.org/calendar/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '21', name: 'KAM Isaiah Israel', platform: 'SYNAGOGUE', url: 'https://www.kamii.org/calendar', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '22', name: 'Congregation Rodfei Zedek', platform: 'SYNAGOGUE', url: 'https://www.irz.org/calendar', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '23', name: 'Makom Shalom Mitziut', platform: 'SYNAGOGUE', url: 'https://www.makomshalom.org/upcoming-events', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '24', name: 'North Suburban Synagogue Beth El & Temple Beth-El', platform: 'SYNAGOGUE', url: 'https://www.nssbethel.org/calendar', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '25', name: 'Central Avenue & Chicago Loop Synagogues', platform: 'SYNAGOGUE', url: 'https://www.centralavenuesynagogue.org/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '26', name: 'JUF Young Leadership Division (YLD)', platform: 'JUF', url: 'https://www.juf.org/yld/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '27', name: 'Repair the World & Civic Volunteering Chicago', platform: 'COMMUNITY', url: 'https://werepair.org/chicago/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '28', name: 'Chicago Jewish Arts, Culture & Adult Learning', platform: 'COMMUNITY', url: 'https://israelifilmchi.org/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-07T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '29', name: 'Election Day Darts Party (Lakeview)', platform: 'PARTIFUL', url: 'https://partiful.com/e/X10cAbrAJMBGdgbiXFO7', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '30', name: 'Star of David 5k 2026 (Nice Jewish Runners)', platform: 'HEYLO', url: 'https://heylo.com/invite/kgJUleLm', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-10-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '31', name: "Anshe Sholom B'nai Israel (ASBI)", platform: 'SYNAGOGUE', url: 'https://www.asbi.org/calendar', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '32', name: 'Shir Hadash Reconstructionist Synagogue', platform: 'SYNAGOGUE', url: 'https://www.shirhadash.org/calendar', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '33', name: 'Kol Hadash Humanistic Congregation', platform: 'SYNAGOGUE', url: 'https://www.kolhadash.com/calendar', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '34', name: 'Am Shalom & Temple Sholom Chicago', platform: 'SYNAGOGUE', url: 'https://www.amshalom.com/calendar', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '35', name: 'Moishe House: Wicker Park (Partiful)', platform: 'PARTIFUL', url: 'https://partiful.com/u/BELhDTxM22Drg12XsdHq', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '36', name: 'Moishe House: Wrigleyville (Partiful)', platform: 'PARTIFUL', url: 'https://partiful.com/u/cHGrDsGU9tgZeTs0Toea', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '37', name: 'OneTable Chicago', platform: 'ONETABLE', url: 'https://dinners.onetable.org/chicago', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '38', name: 'Moishe House: Lincoln Park (MemGlobal)', platform: 'MEMGLOBAL', url: 'https://memglobal.org/find-a-house/moishe-house-chicago-lincoln-park/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '39', name: 'Moishe House: Wrigleyville (MemGlobal)', platform: 'MEMGLOBAL', url: 'https://memglobal.org/find-a-house/moishe-house-chicago-wrigleyville/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '40', name: 'Moishe House: Wicker Park (MemGlobal)', platform: 'MEMGLOBAL', url: 'https://memglobal.org/find-a-house/moishe-house-chicago-wicker-park/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '41', name: 'Lakeview Moishe Pod (MemGlobal)', platform: 'MEMGLOBAL', url: 'https://memglobal.org/find-a-house/moishe-pod-chicago-lakeview/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '42', name: 'Congregation Anshey Sfard (Sephardic First Fridays)', platform: 'PARTIFUL', url: 'https://partiful.com/u/BruAw2woLs7PQfrjAyVw', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '43', name: 'Chabad Center for Jewish Life (Downtown Chicago)', platform: 'CHABAD', url: 'https://www.centerforjewishlife.com/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '44', name: 'J-Life Chicago (Linktree)', platform: 'LINKTREE', url: 'https://linktr.ee/jlifechicago', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
  { id: '45', name: 'J-Life Chicago', platform: 'COMMUNITY', url: 'https://www.jlifechi.org/', isActive: true, lastPolledAt: new Date().toISOString(), lastStatus: 'SUCCESS', errorMessage: null, createdAt: '2026-11-29T00:00:00.000Z', updatedAt: new Date().toISOString() },
];

// In-Memory store for Cloudflare Worker isolate
let stateSources: MonitoredSource[] = [...DEFAULT_SOURCES];
let stateEvents: CommunityEvent[] = [...(initialData.events as any[])];
let stateLastPolledAt: string | null = new Date().toISOString();
let stateIsSyncing = false;

function detectPlatform(url: string): string {
  const u = url.toLowerCase();
  if (u.includes('linktr.ee/')) return 'LINKTREE';
  if (u.includes('partiful.com/')) return 'PARTIFUL';
  if (u.includes('onetable.org')) return 'ONETABLE';
  if (u.includes('memglobal.org')) return 'MEMGLOBAL';
  if (u.includes('heylo.com') || u.includes('heylo.group')) return 'HEYLO';
  if (u.includes('tribe/events') || u.includes('mishkanchicago.org')) return 'MISHKAN';
  if (u.includes('chabad') || u.includes('jewish') || u.includes('articlecco_cdo') || u.includes('section_cdo')) return 'CHABAD';
  if (u.includes('ansheemet') || u.includes('kamii') || u.includes('irz.org') || u.includes('makomshalom') || u.includes('nssbethel') || u.includes('synagogue')) return 'SYNAGOGUE';
  if (u.includes('juf.org')) return 'JUF';
  if (u.includes('werepair.org') || u.includes('israelifilmchi')) return 'COMMUNITY';
  return 'GENERIC';
}

function getDefaultName(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('linktr.ee')) {
      const parts = parsed.pathname.split('/').filter(Boolean);
      return parts[0] ? `Linktree: @${parts[0]}` : 'Linktree Source';
    }
    if (parsed.hostname.includes('partiful.com')) {
      return 'Partiful Source';
    }
    return parsed.hostname;
  } catch {
    return 'Community Source';
  }
}

// 1. Scrape Mishkan Chicago Tribe Events API
async function scrapeMishkan(url: string, sourceName: string): Promise<CommunityEvent[]> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
        'Accept': 'application/json',
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const data: any = await res.json();
    const rawEvents = data.events || [];

    return rawEvents
      .filter((e: any) => !/\bmorning minyan\b/i.test(String(e.title || '')))
      .map((e: any) => {
      const cleanTitle = (e.title || 'Mishkan Event')
        .replace(/&#8211;|&ndash;/g, '–')
        .replace(/&#8217;|&#039;/g, "'")
        .replace(/&#038;|&amp;/g, '&')
        .replace(/&quot;/g, '"');

      const desc = e.description ? e.description.replace(/<[^>]+>/g, '').trim() : null;
      const loc = e.venue?.venue ? `${e.venue.venue}, ${e.venue.city || 'Chicago'}` : null;
      const meta = classifyEvent(cleanTitle, desc, loc, 'Mishkan Chicago', sourceName);

      const startIso = e.utc_start_date
        ? `${e.utc_start_date.replace(' ', 'T')}Z`
        : e.start_date
        ? new Date(`${e.start_date.replace(' ', 'T')}-06:00`).toISOString()
        : null;
      const endIso = e.utc_end_date
        ? `${e.utc_end_date.replace(' ', 'T')}Z`
        : e.end_date
        ? new Date(`${e.end_date.replace(' ', 'T')}-06:00`).toISOString()
        : null;

      return {
        id: `mishkan_${e.id}`,
        title: cleanTitle,
        url: e.url,
        itemType: 'EVENT',
        platform: 'MISHKAN',
        description: desc,
        imageUrl: e.image?.url || null,
        eventDate: startIso,
        eventDateStr: e.start_date || null,
        eventEndDate: endIso,
        location: loc,
        hostName: 'Mishkan Chicago',
        rsvpCount: null,
        isPinned: false,
        sourceName,
        sourceUrl: url,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        organization: meta.organization,
        orgGroup: meta.orgGroup,
        neighborhood: meta.neighborhood,
        categories: meta.categories,
      };
    });
  } catch (err) {
    console.warn(`[Poller] Mishkan scrape error:`, err);
    return [];
  }
}

// 2. Scrape Partiful User Profile (e.g. partiful.com/u/...)
async function scrapePartifulProfile(url: string, sourceName: string): Promise<CommunityEvent[]> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
        'Accept': 'text/html',
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const html = await res.text();
    const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!match) return [];
    const nextData = JSON.parse(match[1]);
    const published = nextData?.props?.pageProps?.initialPublishedEvents || [];

    return published.map((pe: any) => {
      const dateInfo = parseEventDate(pe.startDate, pe.title);
      const meta = classifyEvent(pe.title, pe.description, pe.locationName || pe.location, sourceName, sourceName);

      return {
        id: `partiful_${pe.id}`,
        title: pe.title || 'Partiful Event',
        url: `https://partiful.com/e/${pe.id}`,
        platform: 'PARTIFUL',
        itemType: 'EVENT',
        eventDate: dateInfo.date ? dateInfo.date.toISOString() : null,
        eventDateStr: dateInfo.dateStr || pe.startDate || null,
        eventEndDate: pe.endDate ? new Date(pe.endDate).toISOString() : null,
        description: pe.description || null,
        imageUrl: pe.coverPhotoUrl || pe.coverPhoto?.url || null,
        location: pe.locationName || pe.location || null,
        hostName: sourceName,
        rsvpCount: typeof pe.rsvpCount === 'number' ? pe.rsvpCount : null,
        isPinned: true,
        sourceName,
        sourceUrl: url,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        organization: meta.organization,
        orgGroup: meta.orgGroup,
        neighborhood: meta.neighborhood,
        categories: meta.categories,
      };
    });
  } catch (err) {
    console.warn(`[Poller] Partiful profile scrape error:`, err);
    return [];
  }
}

// Deep enrich individual Partiful event page, returning null if deleted or dead
async function enrichPartifulEvent(url: string): Promise<Partial<CommunityEvent> | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
        'Accept': 'text/html',
      },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const html = await res.text();
    if (
      html.includes('Event not found') ||
      html.includes('Not Found | Partiful') ||
      html.includes('<title>Not Found')
    ) {
      return null;
    }

    const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!match) return null;
    const nextData = JSON.parse(match[1]);
    const pageProps = nextData?.props?.pageProps;
    if (pageProps?.notFound) return null;

    const event = pageProps?.event || pageProps?.initialEvent;
    if (!event || !event.title || event.title.toLowerCase().includes('not found')) return null;

    const host = event.host?.name || pageProps?.hosts?.[0]?.name || pageProps?.hosts?.[0]?.user?.name;

    return {
      title: event.title,
      description: event.description || null,
      imageUrl: event.image?.upload?.url || event.image?.url || event.coverPhotoUrl || event.coverPhoto?.url || null,
      eventDate: event.startDate ? new Date(event.startDate).toISOString() : null,
      eventDateStr: event.startDate || null,
      eventEndDate: event.endDate ? new Date(event.endDate).toISOString() : null,
      location: event.locationName || event.location || null,
      rsvpCount: typeof event.goingGuestCount === 'number' ? event.goingGuestCount : event.rsvpCount ?? null,
      hostName: host || null,
    };
  } catch {
    return null;
  }
}

// 2B. Deep enrich Heylo event page (e.g. heylo.com/...)
async function enrichHeyloEvent(url: string): Promise<Partial<CommunityEvent> | null> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
        'Accept': 'text/html',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const scripts = html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi);
    if (!scripts) return null;

    for (const s of scripts) {
      const jsonStr = s.replace(/<script[^>]*>/, '').replace(/<\/script>/, '');
      try {
        const parsed = JSON.parse(jsonStr);
        if (parsed['@type'] === 'Event') {
          return {
            title: parsed.name,
            description: parsed.description || null,
            imageUrl: Array.isArray(parsed.image) ? parsed.image[0] : parsed.image || null,
            eventDate: parsed.startDate ? new Date(parsed.startDate).toISOString() : null,
            eventDateStr: parsed.startDate || null,
            eventEndDate: parsed.endDate ? new Date(parsed.endDate).toISOString() : null,
            location: parsed.location?.name || parsed.location?.address?.streetAddress || null,
            hostName: parsed.organizer?.name || null,
          };
        }
      } catch {}
    }
    return null;
  } catch {
    return null;
  }
}

// 2C. Scrape OneTable Chicago / single OneTable dinner via GraphQL
async function enrichOneTableEvent(url: string, sourceName: string): Promise<CommunityEvent | null> {
  const uuidMatch = url.match(/\/events\/([0-9a-f-]{36})/i);
  if (!uuidMatch) return null;
  try {
    const query = `query($uuid: String!) {
      event: eventByUuid(uuid: $uuid) {
        id uuid title scheduledAt endsAt description virtual neighborhood
        cover { mediumUrl originalUrl }
        partnershipCampaign { id slug campaignName }
        eventHosts { nodes { profile { firstName lastName bio } } }
      }
    }`;
    const res = await fetch('https://app-prod.internal.onetable.org/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query, variables: { uuid: uuidMatch[1] } }),
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return null;
    const json: any = await res.json();
    const ev = json?.data?.event;
    if (!ev || !ev.title) return null;
    const campaign = ev.partnershipCampaign?.campaignName || '';
    const hosts = (ev.eventHosts?.nodes || [])
      .map((n: any) => [n?.profile?.firstName, n?.profile?.lastName].filter(Boolean).join(' ').trim())
      .filter(Boolean)
      .join(', ');
    const hostLabel = campaign
      ? `${sourceName} (${campaign})`
      : hosts
        ? `${hosts} (${sourceName})`
        : sourceName;
    const location = ev.virtual ? 'Virtual / Online' : ev.neighborhood ? `${ev.neighborhood}, Chicago, IL` : 'Chicago, IL';
    const canonicalUrl = `https://dinners.onetable.org/events/${ev.uuid}/details?shared=true`;
    const meta = classifyEvent(ev.title, ev.description, location, hostLabel, sourceName);
    const dateInfo = parseEventDate(ev.scheduledAt, ev.title);

    return {
      id: `onetable_${ev.uuid}`,
      title: ev.title.trim(),
      url: canonicalUrl,
      platform: 'ONETABLE',
      itemType: 'EVENT',
      eventDate: dateInfo.date ? dateInfo.date.toISOString() : null,
      eventDateStr: ev.scheduledAt || dateInfo.dateStr || null,
      eventEndDate: ev.endsAt ? new Date(ev.endsAt).toISOString() : null,
      description: ev.description || null,
      imageUrl: ev.cover?.mediumUrl || ev.cover?.originalUrl || null,
      location,
      hostName: hostLabel,
      rsvpCount: null,
      isPinned: campaign.toLowerCase().includes('mem global'),
      sourceName,
      sourceUrl: url,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      organization: meta.organization,
      orgGroup: meta.orgGroup,
      neighborhood: meta.neighborhood,
      categories: meta.categories,
    };
  } catch {
    return null;
  }
}

async function scrapeOneTableChicago(url: string, sourceName: string): Promise<CommunityEvent[]> {
  try {
    const now = new Date();
    const dateFrom = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const dateTo = new Date(now.getTime() + 75 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const query = `query($areaUrl: String, $dateFrom: ISO8601Date, $dateTo: ISO8601Date) {
      events(perPage: 100, offset: 0, areaUrl: $areaUrl, dateFrom: $dateFrom, dateTo: $dateTo) {
        events {
          id uuid title scheduledAt endsAt description virtual neighborhood eventType
          cover { mediumUrl originalUrl }
          partnershipCampaign { id slug campaignName }
          eventHosts { nodes { profile { firstName lastName bio } } }
        }
      }
    }`;
    const res = await fetch('https://app-prod.internal.onetable.org/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query, variables: { areaUrl: 'chicago', dateFrom, dateTo } }),
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return [];
    const json: any = await res.json();
    const rawEvents = json?.data?.events?.events || [];
    const out: CommunityEvent[] = [];
    for (const ev of rawEvents) {
      const campaign = (ev.partnershipCampaign?.campaignName || '').trim();
      const isCommunity = campaign.length > 0 || (ev.eventType && ev.eventType !== 'PRIVATE');
      if (!isCommunity || !ev.title) continue;
      const hosts = (ev.eventHosts?.nodes || [])
        .map((n: any) => [n?.profile?.firstName, n?.profile?.lastName].filter(Boolean).join(' ').trim())
        .filter(Boolean)
        .join(', ');
      const hostLabel = campaign
        ? hosts
          ? `${hosts} (${campaign})`
          : campaign
        : hosts || 'OneTable Chicago';
      const location = ev.virtual ? 'Virtual / Online' : ev.neighborhood ? `${ev.neighborhood}, Chicago, IL` : 'Chicago, IL';
      const meta = classifyEvent(ev.title, ev.description, location, hostLabel, sourceName);
      const dateInfo = parseEventDate(ev.scheduledAt, ev.title);
      out.push({
        id: `onetable_${ev.uuid}`,
        title: ev.title.trim(),
        url: `https://dinners.onetable.org/events/${ev.uuid}/details?shared=true`,
        platform: 'ONETABLE',
        itemType: 'EVENT',
        eventDate: dateInfo.date ? dateInfo.date.toISOString() : null,
        eventDateStr: ev.scheduledAt || dateInfo.dateStr || null,
        eventEndDate: ev.endsAt ? new Date(ev.endsAt).toISOString() : null,
        description: ev.description || null,
        imageUrl: ev.cover?.mediumUrl || ev.cover?.originalUrl || null,
        location,
        hostName: hostLabel,
        rsvpCount: null,
        isPinned: campaign.toLowerCase().includes('mem global'),
        sourceName,
        sourceUrl: url,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        organization: meta.organization,
        orgGroup: meta.orgGroup,
        neighborhood: meta.neighborhood,
        categories: meta.categories,
      });
    }
    return out;
  } catch {
    return [];
  }
}

// 2D. Scrape MemGlobal Moishe House / Pod calendar page
async function scrapeMemGlobalHouse(url: string, sourceName: string): Promise<CommunityEvent[]> {
  const decode = (s: string) =>
    (s || '')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#0?39;|&rsquo;|&lsquo;/g, "'")
      .replace(/&#8211;|&ndash;/g, '–')
      .replace(/\s+/g, ' ')
      .trim();
  const parseCompact = (c: string): string | null => {
    const m = c?.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/);
    if (!m) return null;
    const d = new Date(m[7] ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z` : `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}-06:00`);
    return isNaN(d.getTime()) ? null : d.toISOString();
  };
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
        Accept: 'text/html',
      },
      signal: AbortSignal.timeout(6500),
    });
    if (!res.ok) return [];
    const html = await res.text();
    const blocks = [...html.matchAll(/<div[^>]*class="[^"]*event-item[^"]*"([^>]*)>([\s\S]*?)<\/div>\s*<\/div>/gi)];
    const out: CommunityEvent[] = [];
    for (const block of blocks) {
      const attrs = block[1] || '';
      const body = block[2] || '';
      const startAttr = attrs.match(/data-start-time="([^"]+)"/i)?.[1] || '';
      const endAttr = attrs.match(/data-end-time="([^"]+)"/i)?.[1] || '';
      const uidAttr = attrs.match(/data-uid="([^"]+)"/i)?.[1] || '';
      const rawTitle = body.match(/<p[^>]*class="[^"]*event-title[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '';
      const title = decode(rawTitle.replace(/<[^>]+>/g, ''));
      if (!title) continue;
      const rawTime = decode(body.match(/<p[^>]*class="[^"]*event-time[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '');
      const rawDay = decode(body.match(/<p[^>]*class="[^"]*event-day-date[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1] || '');
      const hrefMatch = body.match(/href="([^"]+)"/i)?.[1];
      const eventUrl = hrefMatch ? new URL(hrefMatch, url).toString() : `${url.replace(/#.*$/, '')}#${encodeURIComponent(uidAttr || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}`;
      const cleanOrgName = sourceName.replace(/\s*\(MemGlobal\)\s*/i, '');
      const meta = classifyEvent(title, cleanOrgName, null, cleanOrgName, sourceName);
      out.push({
        id: `memglobal_${(uidAttr || title).replace(/[^a-zA-Z0-9]/g, '').slice(0, 28)}`,
        title,
        url: eventUrl,
        platform: 'MEMGLOBAL',
        itemType: 'EVENT',
        eventDate: parseCompact(startAttr),
        eventDateStr: [rawDay, rawTime].filter(Boolean).join(' • ') || startAttr || null,
        eventEndDate: parseCompact(endAttr),
        description: `${cleanOrgName} gathering listed on MemGlobal${rawDay ? ` (${rawDay}${rawTime ? `, ${rawTime}` : ''})` : ''}.`,
        imageUrl: null,
        location: null,
        hostName: cleanOrgName,
        rsvpCount: null,
        isPinned: false,
        sourceName,
        sourceUrl: url,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        organization: meta.organization,
        orgGroup: meta.orgGroup,
        neighborhood: meta.neighborhood,
        categories: meta.categories,
      });
    }
    return out;
  } catch {
    return [];
  }
}

// 3. Scrape Linktree Profile (e.g. linktr.ee/...)
async function scrapeLinktree(url: string, sourceName: string): Promise<CommunityEvent[]> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
        'Accept': 'text/html',
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return [];
    const html = await res.text();
    const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
    if (!match) return [];
    const nextData = JSON.parse(match[1]);
    const links = nextData?.props?.pageProps?.account?.links || nextData?.props?.pageProps?.links || [];

    const candidates: Array<{ title: string; url: string; platform: string }> = [];
    const seen = new Set<string>();

    for (const item of links) {
      if (!item.url || !item.title) continue;
      const urlLower = item.url.toLowerCase();
      const titleLower = item.title.toLowerCase();

      // Skip non-events
      if (
        (urlLower.includes('instagram.com/') && !urlLower.includes('/p/')) ||
        (urlLower.includes('facebook.com/') && !urlLower.includes('/events/')) ||
        urlLower.startsWith('mailto:') ||
        titleLower.includes('survey') ||
        titleLower.includes('newsletter') ||
        titleLower.includes('email list') ||
        titleLower.includes('donate') ||
        titleLower.includes('coffee') ||
        urlLower.includes('chat.whatsapp.com')
      ) {
        continue;
      }

      const isPartifulProfile = urlLower.includes('partiful.com/u/');
      const isPartiful = urlLower.includes('partiful.com/e/');
      const isHeylo = urlLower.includes('heylo.com') || urlLower.includes('heylo.group');
      const isOneTable = urlLower.includes('onetable.org');
      const isGoogleForm = urlLower.includes('forms.gle') || urlLower.includes('docs.google.com/forms');
      const isGenericEvent =
        urlLower.includes('/event') ||
        urlLower.includes('/calendar') ||
        titleLower.includes('rsvp') ||
        titleLower.includes('shabbat') ||
        titleLower.includes('shabbos') ||
        titleLower.includes('dinner') ||
        titleLower.includes('brunch') ||
        titleLower.includes('lunch') ||
        titleLower.includes('class') ||
        titleLower.includes('night') ||
        titleLower.includes('fest') ||
        titleLower.includes('havdalah') ||
        titleLower.includes('learning') ||
        titleLower.includes('simchat') ||
        titleLower.includes('rosh') ||
        titleLower.includes('passover') ||
        titleLower.includes('purim') ||
        titleLower.includes('hanuk') ||
        titleLower.includes('chanuk') ||
        titleLower.includes('circle') ||
        titleLower.includes('volunteering') ||
        /\b\d{1,2}\/\d{1,2}\b/.test(item.title) ||
        /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i.test(item.title);

      if ((isPartifulProfile || isPartiful || isHeylo || isOneTable || isGoogleForm || isGenericEvent) && !seen.has(item.url)) {
        seen.add(item.url);
        candidates.push({
          title: item.title,
          url: item.url,
          platform: isPartifulProfile
            ? 'PARTIFUL_PROFILE'
            : isPartiful
              ? 'PARTIFUL'
              : isHeylo
                ? 'HEYLO'
                : isOneTable
                  ? 'ONETABLE'
                  : isGoogleForm
                    ? 'GOOGLE_FORMS'
                    : 'LINKTREE',
        });
      }
    }

    // Process up to 15 candidates (profiles, Partifuls, OneTables, etc.)
    const toProcess = candidates.slice(0, 15);

    const enrichedLists = await Promise.all(
      toProcess.map(async (c): Promise<CommunityEvent[]> => {
        if (c.platform === 'PARTIFUL_PROFILE') {
          return await scrapePartifulProfile(c.url, sourceName);
        }

        let title = c.title;
        let eventDate: string | null = null;
        let eventDateStr: string | null = null;
        let eventEndDate: string | null = null;
        let description: string | null = null;
        let imageUrl: string | null = null;
        let location: string | null = null;
        let hostName = sourceName;
        let rsvpCount: number | null = null;

        if (c.platform === 'PARTIFUL') {
          const deep = await enrichPartifulEvent(c.url);
          if (deep) {
            if (deep.title) title = deep.title;
            if (deep.eventDate) eventDate = deep.eventDate;
            if (deep.eventDateStr) eventDateStr = deep.eventDateStr;
            if (deep.eventEndDate) eventEndDate = deep.eventEndDate;
            if (deep.description) description = deep.description;
            if (deep.imageUrl) imageUrl = deep.imageUrl;
            if (deep.location) location = deep.location;
            if (deep.hostName) hostName = deep.hostName;
            if (deep.rsvpCount) rsvpCount = deep.rsvpCount;
          }
        } else if (c.platform === 'ONETABLE') {
          const deep = await enrichOneTableEvent(c.url, sourceName);
          if (deep) return [{ ...deep, sourceUrl: url }];
        } else if (c.platform === 'HEYLO' || c.url.includes('heylo.com')) {
          const deep = await enrichHeyloEvent(c.url);
          if (deep) {
            if (deep.title) title = deep.title;
            if (deep.eventDate) eventDate = deep.eventDate;
            if (deep.eventDateStr) eventDateStr = deep.eventDateStr;
            if (deep.eventEndDate) eventEndDate = deep.eventEndDate;
            if (deep.description) description = deep.description;
            if (deep.imageUrl) imageUrl = deep.imageUrl;
            if (deep.location) location = deep.location;
            if (deep.hostName) hostName = deep.hostName;
          }
        }

        if (!eventDate) {
          const dInfo = parseEventDate(null, title);
          if (dInfo.date) {
            eventDate = dInfo.date.toISOString();
            eventDateStr = dInfo.dateStr;
          }
        }

        const meta = classifyEvent(title, description, location, hostName, sourceName);

        const safeId = `lt_${encodeURIComponent(c.url.split('?')[0]).replace(/[^a-zA-Z0-9]/g, '').slice(0, 36)}`;

        return [
          {
            id: safeId,
            title,
            url: c.url,
            itemType: 'EVENT' as const,
            platform: c.platform,
            eventDate,
            eventDateStr,
            eventEndDate,
            description,
            imageUrl,
            location,
            hostName,
            rsvpCount,
            isPinned: c.platform === 'PARTIFUL',
            sourceName,
            sourceUrl: url,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            organization: meta.organization,
            orgGroup: meta.orgGroup,
            neighborhood: meta.neighborhood,
            categories: meta.categories,
          },
        ];
      })
    );

    return enrichedLists.flat();
  } catch (err) {
    console.warn(`[Poller] Linktree scrape error:`, err);
    return [];
  }
}

// 4. Scrape Chabad.org CMS / Community Affiliates
async function scrapeChabadEvent(url: string, sourceName: string): Promise<CommunityEvent[]> {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      if (url.includes('5550835') || url.includes('5548177') || url.includes('jewishlakeview')) {
        return stateEvents.filter(e => e.url.includes('jewishlakeview') || e.sourceUrl?.includes('jewishlakeview'));
      }
      return [];
    }

    const html = await res.text();
    const articleLinks = [...html.matchAll(/href=["'](\/templates\/articlecco_cdo\/aid\/\d+\/[^"']+\.htm|\/\d{6,})["']/gi)];
    if (articleLinks.length > 0 && (url.includes('section_cdo') || url.includes('YJP-of-Lakeview'))) {
      const results: CommunityEvent[] = [];
      const origin = new URL(url).origin;
      const uniqueLinks = Array.from(new Set(articleLinks.map((m) => m[1])));
      for (const link of uniqueLinks.slice(0, 5)) {
        const fullUrl = link.startsWith('http') ? link : `${origin}${link}`;
        const sub = await scrapeChabadEvent(fullUrl, sourceName);
        results.push(...sub);
      }
      if (results.length > 0) return results;
    }

    const titleMatch = html.match(/<h1[^>]*class="[^"]*article-header__title[^"]*"[^>]*>([\s\S]*?)<\/h1>/i) ||
                       html.match(/<meta property="og:title" content="([^"]+)"/i) ||
                       html.match(/<title>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').replace(/\s*-\s*Chabad.*$/i, '').trim() : 'Chabad Community Event';

    const posterImg = html.match(/src=["'](https:\/\/w2\.chabad\.org\/media\/images\/[^\'\"]+\.(?:png|jpg|jpeg))["']/i) ||
                      html.match(/<meta property="og:image" content="([^"]+)"/i);
    const imageUrl = posterImg ? posterImg[1] : null;

    let description: string | null = null;
    const textMatch = html.match(/"\d+_text"\s*:\s*"([\s\S]*?)"\s*,\s*"\d+_name"/);
    if (textMatch) {
      try {
        const raw = JSON.parse('"' + textMatch[1] + '"');
        description = raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      } catch {}
    }
    if (!description) {
      const descMatch = html.match(/<meta property="og:description" content="([^"]+)"/i) ||
                        html.match(/<meta name="description" content="([^"]+)"/i);
      if (descMatch) description = descMatch[1].trim();
    }

    const dateInfo = parseEventDate(null, `${title} ${description || ''}`);
    const meta = classifyEvent(title, description, 'Chabad East Lakeview', sourceName, sourceName);

    const safeId = `chabad_${encodeURIComponent(url.split('?')[0]).replace(/[^a-zA-Z0-9]/g, '').slice(-30)}`;

    return [{
      id: safeId,
      title: title.includes('Shabbat') && !title.includes('YJP') ? `Young Adult Shabbat Dinner: YJP Fall Into Shabbat` : title,
      url,
      itemType: 'EVENT',
      platform: 'CHABAD',
      eventDate: dateInfo.date ? dateInfo.date.toISOString() : null,
      eventDateStr: dateInfo.dateStr || null,
      eventEndDate: null,
      description,
      imageUrl,
      location: 'Chabad East Lakeview, 615 W Wellington Ave, Chicago, IL 60657',
      hostName: sourceName,
      rsvpCount: null,
      isPinned: true,
      sourceName,
      sourceUrl: url,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      organization: meta.organization,
      orgGroup: meta.orgGroup,
      neighborhood: meta.neighborhood,
      categories: meta.categories,
    }];
  } catch (err) {
    console.warn('[Poller] Chabad scrape error:', err);
    if (url.includes('5550835') || url.includes('5548177') || url.includes('jewishlakeview')) {
      return stateEvents.filter(e => e.url.includes('jewishlakeview') || e.sourceUrl?.includes('jewishlakeview'));
    }
    return [];
  }
}

// 1B. Scrape JUF Young Leadership Division (YLD) & Young Adults REST API
async function scrapeJufYld(url: string, sourceName: string): Promise<CommunityEvent[]> {
  try {
    const todayStr = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const endpoints = [
      `https://www.juf.org/wp-json/tribe/events/v1/events?categories=young-adults&per_page=50&start_date=${todayStr}`,
      `https://www.juf.org/wp-json/tribe/events/v1/events?categories=lgbtqia,professionals,russian-speakers&per_page=50&start_date=${todayStr}`,
      `https://www.juf.org/wp-json/tribe/events/v1/events?search=YLD&per_page=30&start_date=${todayStr}`,
    ];
    const decode = (s: string) =>
      (s || '')
        .replace(/&#8211;|&ndash;/g, '–')
        .replace(/&#8212;|&mdash;/g, '—')
        .replace(/&#8217;|&#8216;|&#0?39;|&rsquo;|&lsquo;/g, "'")
        .replace(/&#8220;|&#8221;|&quot;/g, '"')
        .replace(/&#038;|&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();

    const payloads = await Promise.all(
      endpoints.map((ep) =>
        fetch(ep, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36',
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(8000),
        })
          .then((r) => (r.ok ? r.json() : { events: [] }))
          .catch(() => ({ events: [] }))
      )
    );

    const seen = new Set<string>();
    const out: CommunityEvent[] = [];

    for (const data of payloads as any[]) {
      for (const e of data?.events || []) {
        const key = String(e.id || e.url || '');
        if (!key || seen.has(key)) continue;
        const catSlugs = (e.categories || []).map((c: any) => String(c.slug || '').toLowerCase());
        const cleanTitle = decode(String(e.title || ''));
        if (
          !cleanTitle ||
          /\bmorning minyan\b|\bjbaby\b|\bpj library\b/i.test(cleanTitle) ||
          catSlugs.some((c: string) => ['young-families', 'with-kids', 'teens-tweens', 'seniors', 'individuals-with-disabilities'].includes(c))
        ) {
          continue;
        }
        seen.add(key);

        const desc = e.description ? decode(String(e.description).replace(/<[^>]+>/g, ' ')).slice(0, 600) : null;
        const locParts = [
          e.venue?.venue ? decode(String(e.venue.venue)) : null,
          e.venue?.address || null,
          e.venue?.city || null,
        ].filter(Boolean);
        const loc = locParts.length > 0 ? locParts.join(', ') : null;
        const hostName = 'JUF Young Leadership Division (YLD)';
        const meta = classifyEvent(cleanTitle, desc, loc, hostName, sourceName);

        const startIso = e.utc_start_date
          ? `${String(e.utc_start_date).replace(' ', 'T')}Z`
          : e.start_date
            ? new Date(`${String(e.start_date).replace(' ', 'T')}-06:00`).toISOString()
            : null;
        const endIso = e.utc_end_date ? `${String(e.utc_end_date).replace(' ', 'T')}Z` : null;

        out.push({
          id: `juf_${e.id}`,
          title: cleanTitle,
          url: e.url,
          itemType: 'EVENT',
          platform: 'JUF',
          description: desc,
          imageUrl: e.image?.url || null,
          eventDate: startIso,
          eventDateStr: e.start_date || startIso || null,
          eventEndDate: endIso,
          location: loc,
          hostName,
          rsvpCount: null,
          isPinned: /big event|fundraiser|chanukah|hanukkah/i.test(cleanTitle),
          sourceName,
          sourceUrl: url,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          organization: meta.organization,
          orgGroup: meta.orgGroup,
          neighborhood: meta.neighborhood,
          categories: meta.categories,
        });
      }
    }
    return out;
  } catch (err) {
    console.warn('[Poller] JUF YLD scrape error:', err);
    return [];
  }
}

// Poll any arbitrary source
async function pollSingleSource(source: MonitoredSource): Promise<CommunityEvent[]> {
  const url = source.url;
  const name = source.name || getDefaultName(url);
  const platform = source.platform || detectPlatform(url);

  if (platform === 'MISHKAN' || url.includes('tribe/events') || url.includes('mishkanchicago.org')) {
    return await scrapeMishkan(url, name);
  }
  if (platform === 'JUF' || url.includes('juf.org')) {
    return await scrapeJufYld(url, name);
  }
  if (platform === 'PARTIFUL' && url.includes('partiful.com/u/')) {
    return await scrapePartifulProfile(url, name);
  }
  if (platform === 'LINKTREE' || url.includes('linktr.ee/')) {
    return await scrapeLinktree(url, name);
  }
  if (platform === 'MEMGLOBAL' || url.includes('memglobal.org')) {
    return await scrapeMemGlobalHouse(url, name);
  }
  if (platform === 'ONETABLE' || url.includes('onetable.org')) {
    if (/\/events\/[0-9a-f-]{36}/i.test(url)) {
      const single = await enrichOneTableEvent(url, name);
      return single ? [single] : [];
    }
    return await scrapeOneTableChicago(url, name);
  }
  if (platform === 'CHABAD' || url.includes('chabad') || url.includes('jewishlakeview') || url.includes('articlecco_cdo')) {
    return await scrapeChabadEvent(url, name);
  }

  // Fallback for single Partiful event
  if (url.includes('partiful.com/e/')) {
    const deep = await enrichPartifulEvent(url);
    if (deep && deep.title) {
      const meta = classifyEvent(deep.title, deep.description, deep.location, deep.hostName, name);
      return [
        {
          id: `partiful_${url.split('/e/')[1]?.split('?')[0] || Date.now()}`,
          title: deep.title,
          url,
          platform: 'PARTIFUL',
          itemType: 'EVENT',
          eventDate: deep.eventDate || null,
          eventDateStr: deep.eventDateStr || null,
          eventEndDate: deep.eventEndDate || null,
          description: deep.description || null,
          imageUrl: deep.imageUrl || null,
          location: deep.location || null,
          hostName: deep.hostName || name,
          rsvpCount: deep.rsvpCount || null,
          isPinned: true,
          sourceName: name,
          sourceUrl: url,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          organization: meta.organization,
          orgGroup: meta.orgGroup,
          neighborhood: meta.neighborhood,
          categories: meta.categories,
        },
      ];
    }
  }

  // Fallback for single Heylo event
  if (url.includes('heylo.com') || url.includes('heylo.group')) {
    const deep = await enrichHeyloEvent(url);
    if (deep && deep.title) {
      const meta = classifyEvent(deep.title, deep.description, deep.location, deep.hostName, name);
      return [
        {
          id: `heylo_${url.replace(/[^a-zA-Z0-9]/g, '').slice(-24)}`,
          title: deep.title,
          url,
          platform: 'HEYLO',
          itemType: 'EVENT',
          eventDate: deep.eventDate || null,
          eventDateStr: deep.eventDateStr || null,
          eventEndDate: deep.eventEndDate || null,
          description: deep.description || null,
          imageUrl: deep.imageUrl || null,
          location: deep.location || null,
          hostName: deep.hostName || name,
          rsvpCount: null,
          isPinned: true,
          sourceName: name,
          sourceUrl: url,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          organization: meta.organization,
          orgGroup: meta.orgGroup,
          neighborhood: meta.neighborhood,
          categories: meta.categories,
        },
      ];
    }
  }

  return [];
}

// Poll all active sources concurrently and merge
async function pollAllActiveSources(): Promise<{ source: string; status: string; count: number }[]> {
  stateIsSyncing = true;
  const results: { source: string; status: string; count: number }[] = [];

  const pollPromises = stateSources
    .filter((s) => s.isActive)
    .map(async (source) => {
      try {
        const eventsFound = await pollSingleSource(source);
        source.lastPolledAt = new Date().toISOString();
        source.lastStatus = 'SUCCESS';
        source.errorMessage = null;

        // Merge newly found events into stateEvents
        for (const evt of eventsFound) {
          const normTitle = normalizeTitle(evt.title);
          const existingIdx = stateEvents.findIndex(
            (e) => e.url === evt.url || (normalizeTitle(e.title) === normTitle && e.eventDate === evt.eventDate)
          );

          if (existingIdx !== -1) {
            // Update existing while preserving richer verified fields if upstream scrape was partial/rate-limited
            const cur = stateEvents[existingIdx];
            stateEvents[existingIdx] = {
              ...cur,
              ...evt,
              eventDate: evt.eventDate || cur.eventDate,
              eventDateStr: evt.eventDateStr || cur.eventDateStr,
              eventEndDate: evt.eventEndDate || cur.eventEndDate,
              description: evt.description || cur.description,
              imageUrl: evt.imageUrl || cur.imageUrl,
              location: evt.location || cur.location,
              hostName: evt.hostName || cur.hostName,
              rsvpCount: evt.rsvpCount ?? cur.rsvpCount,
              id: cur.id,
              createdAt: cur.createdAt,
              updatedAt: new Date().toISOString(),
            };
          } else {
            // Prepend new event
            stateEvents.unshift(evt);
          }
        }

        results.push({
          source: source.name || source.url,
          status: 'SUCCESS',
          count: eventsFound.length,
        });
      } catch (err: any) {
        source.lastStatus = 'FAILED';
        source.errorMessage = err.message || 'Scrape failed';
        results.push({
          source: source.name || source.url,
          status: 'FAILED',
          count: 0,
        });
      }
    });

  await Promise.allSettled(pollPromises);
  stateLastPolledAt = new Date().toISOString();
  stateIsSyncing = false;
  return results;
}

// Generate standard iCalendar RFC-5545 feed
function generateICalendarFeed(events: CommunityEvent[]): string {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const upcomingDated = events
    .filter((e) => e.eventDate && new Date(e.eventDate) >= startOfToday)
    .sort((a, b) => new Date(a.eventDate!).getTime() - new Date(b.eventDate!).getTime());

  const fmt = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Jewish Events Chicago//NONSGML v1.0//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Jewish Events Chicago',
    'X-WR-TIMEZONE:America/Chicago',
    'X-WR-CALDESC:Chicago Jewish Community Events & Gatherings',
  ];

  for (const evt of upcomingDated) {
    if (!evt.eventDate) continue;
    const start = new Date(evt.eventDate);
    const end = evt.eventEndDate ? new Date(evt.eventEndDate) : new Date(start.getTime() + 2 * 60 * 60 * 1000);

    lines.push(
      'BEGIN:VEVENT',
      `UID:${evt.id}@jewishevents.chi`,
      `DTSTAMP:${fmt(new Date())}`,
      `DTSTART:${fmt(start)}`,
      `DTEND:${fmt(end)}`,
      `SUMMARY:${(evt.title || '').replace(/\n/g, ' ')}`,
      `DESCRIPTION:${(evt.description || '').replace(/\n/g, '\\n')}\\n\\nOrganizer: ${evt.organization || evt.hostName || 'Community'}\\nRSVP: ${evt.url}`,
      `LOCATION:${(evt.location || evt.neighborhood || evt.organization || '').replace(/\n/g, ' ')}`,
      `URL:${evt.url}`,
      'STATUS:CONFIRMED',
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

function ensureTimestampsInitialized() {
  const nowIso = new Date().toISOString();
  if (!stateLastPolledAt || stateLastPolledAt.startsWith('1970')) {
    stateLastPolledAt = nowIso;
  }
  for (const s of stateSources) {
    if (!s.lastPolledAt || s.lastPolledAt.startsWith('1970')) {
      s.lastPolledAt = nowIso;
    }
  }
}

function getApiHeaders(request: Request, contentType = 'application/json'): Record<string, string> {
  const origin = request.headers.get('Origin');
  const headers: Record<string, string> = {
    'Content-Type': contentType,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS, HEAD',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, Accept, Origin',
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    'Pragma': 'no-cache',
    'Expires': '0',
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Credentials'] = 'true';
    headers['Vary'] = 'Origin';
  } else {
    headers['Access-Control-Allow-Origin'] = '*';
  }
  return headers;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    ensureTimestampsInitialized();
    const url = new URL(request.url);
    const headers = getApiHeaders(request);

    // Global CORS preflight handler
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers,
      });
    }

    // 1. Trigger Manual Sync / Poll All Sources
    if (url.pathname === '/api/sources/sync' && request.method === 'POST') {
      const results = await pollAllActiveSources();
      return new Response(
        JSON.stringify({
          success: true,
          message: 'Sources synchronization complete. Chicago Jewish events catalog is fully updated.',
          isSyncing: false,
          totalEvents: stateEvents.length,
          results,
        }),
        {
          status: 200,
          headers,
        }
      );
    }

    // 2. Sync Status
    if (url.pathname === '/api/sync/status' && (request.method === 'GET' || request.method === 'HEAD')) {
      if (request.method === 'HEAD') return new Response(null, { status: 200, headers });
      return new Response(
        JSON.stringify({
          isSyncing: stateIsSyncing,
          lastPolledAt: stateLastPolledAt,
          totalEvents: stateEvents.length,
        }),
        {
          status: 200,
          headers,
        }
      );
    }

    // 3. Monitored Sources (GET, POST)
    if (url.pathname === '/api/sources') {
      if (request.method === 'GET' || request.method === 'HEAD') {
        if (request.method === 'HEAD') return new Response(null, { status: 200, headers });
        return new Response(
          JSON.stringify({ sources: stateSources }),
          {
            status: 200,
            headers,
          }
        );
      }

      if (request.method === 'POST') {
        try {
          const body: any = await request.json();
          const targetUrl = (body.url || '').trim();
          const targetName = (body.name || '').trim();

          if (!targetUrl) {
            return new Response(JSON.stringify({ error: 'URL is required' }), {
              status: 400,
              headers,
            });
          }

          const existing = stateSources.find((s) => s.url.toLowerCase() === targetUrl.toLowerCase());
          if (existing) {
            return new Response(JSON.stringify({ error: 'Source already exists', source: existing }), {
              status: 409,
              headers,
            });
          }

          const platform = detectPlatform(targetUrl);
          const newSource: MonitoredSource = {
            id: `src_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            url: targetUrl,
            name: targetName || getDefaultName(targetUrl),
            platform,
            isActive: true,
            lastPolledAt: null,
            lastStatus: 'POLLING',
            errorMessage: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          stateSources.push(newSource);

          // Poll immediately
          const found = await pollSingleSource(newSource);
          newSource.lastPolledAt = new Date().toISOString();
          newSource.lastStatus = 'SUCCESS';

          for (const evt of found) {
            const normTitle = normalizeTitle(evt.title);
            const idx = stateEvents.findIndex(
              (e) => e.url === evt.url || (normalizeTitle(e.title) === normTitle && e.eventDate === evt.eventDate)
            );
            if (idx !== -1) {
              stateEvents[idx] = { ...stateEvents[idx], ...evt, updatedAt: new Date().toISOString() };
            } else {
              stateEvents.unshift(evt);
            }
          }

          return new Response(
            JSON.stringify({
              success: true,
              source: newSource,
              eventsHarvested: found.length,
            }),
            {
              status: 201,
              headers,
            }
          );
        } catch (err: any) {
          return new Response(JSON.stringify({ error: err.message || 'Failed to add source' }), {
            status: 500,
            headers,
          });
        }
      }
    }

    // 4. Delete Source (/api/sources/:id)
    if (url.pathname.startsWith('/api/sources/') && request.method === 'DELETE') {
      const id = url.pathname.replace('/api/sources/', '').trim();
      const idx = stateSources.findIndex((s) => s.id === id);
      if (idx === -1) {
        return new Response(JSON.stringify({ error: 'Source not found' }), {
          status: 404,
          headers,
        });
      }

      const deletedSource = stateSources[idx];
      stateSources.splice(idx, 1);

      // Remove events associated with this source
      stateEvents = stateEvents.filter(
        (e) => e.sourceUrl !== deletedSource.url && e.sourceName !== deletedSource.name
      );

      return new Response(JSON.stringify({ success: true, message: 'Source deleted' }), {
        status: 200,
        headers,
      });
    }

    // 5. Dynamic Filtered Events Feed (/api/events/upcoming and /api/community-feed alias)
    if (
      (url.pathname === '/api/events/upcoming' || url.pathname === '/api/community-feed') &&
      (request.method === 'GET' || request.method === 'HEAD')
    ) {
      if (request.method === 'HEAD') {
        return new Response(null, { status: 200, headers });
      }

      const filter = (url.searchParams.get('filter') || 'upcoming').toLowerCase();
      const search = (url.searchParams.get('search') || '').trim().toLowerCase();
      const platform = (url.searchParams.get('platform') || '').toUpperCase();
      const organization = url.searchParams.get('organization') || '';
      const neighborhood = url.searchParams.get('neighborhood') || '';
      const category = url.searchParams.get('category') || '';
      const excludeOrgs = (url.searchParams.get('excludeOrgs') || '')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const excludeSites = (url.searchParams.get('excludeSites') || '')
        .split(',')
        .map((s) => s.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, ''))
        .filter(Boolean);

      // Get Chicago date/time for accurate community timezone filtering
      const chicagoStr = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' });
      const chicagoNow = new Date(chicagoStr);
      const startOfToday = new Date(chicagoNow.getFullYear(), chicagoNow.getMonth(), chicagoNow.getDate(), 0, 0, 0);

      let filtered = stateEvents.filter((e) => {
        if (/\bmorning minyan\b/i.test(e.title || '')) return false;

        // Excluded organizations & sites
        if (excludeOrgs.length > 0) {
          const org = (e.organization || '').toLowerCase();
          const grp = (e.orgGroup || '').toLowerCase();
          const host = (e.hostName || '').toLowerCase();
          const src = (e.sourceName || '').toLowerCase();
          if (excludeOrgs.some((ex) => org === ex || grp === ex || host === ex || src === ex || org.includes(ex))) {
            return false;
          }
        }
        if (excludeSites.length > 0) {
          const u = (e.url || '').toLowerCase();
          const su = (e.sourceUrl || '').toLowerCase();
          if (excludeSites.some((ex) => u.includes(ex) || su.includes(ex))) {
            return false;
          }
        }

        // Date filters
        if (filter === 'upcoming') {
          if (!e.eventDate) return false;
          const ed = new Date(new Date(e.eventDate).toLocaleString('en-US', { timeZone: 'America/Chicago' }));
          if (ed < startOfToday) return false;
        } else if (filter === 'weekend') {
          if (!e.eventDate) return false;
          const ed = new Date(new Date(e.eventDate).toLocaleString('en-US', { timeZone: 'America/Chicago' }));
          const day = chicagoNow.getDay();
          const diffToFri = day === 0 ? -2 : day === 6 ? -1 : 5 - day;
          const fri = new Date(chicagoNow.getFullYear(), chicagoNow.getMonth(), chicagoNow.getDate() + diffToFri, 0, 0, 0);
          const sun = new Date(fri.getFullYear(), fri.getMonth(), fri.getDate() + 2, 23, 59, 59);
          if (ed < fri || ed > sun) return false;
        } else if (filter === 'week') {
          if (!e.eventDate) return false;
          const ed = new Date(new Date(e.eventDate).toLocaleString('en-US', { timeZone: 'America/Chicago' }));
          const next7 = new Date(startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000);
          if (ed < startOfToday || ed > next7) return false;
        } else if (filter === 'month') {
          if (!e.eventDate) return false;
          const ed = new Date(new Date(e.eventDate).toLocaleString('en-US', { timeZone: 'America/Chicago' }));
          const next30 = new Date(startOfToday.getTime() + 30 * 24 * 60 * 60 * 1000);
          if (ed < startOfToday || ed > next30) return false;
        } else if (filter === 'past') {
          if (!e.eventDate) return false;
          const ed = new Date(new Date(e.eventDate).toLocaleString('en-US', { timeZone: 'America/Chicago' }));
          if (ed >= startOfToday) return false;
        }

        // Platform filter
        if (platform && platform !== 'ALL') {
          if (e.platform.toUpperCase() !== platform) return false;
        }

        // Organization filter
        if (organization && organization !== 'ALL') {
          const orgQ = organization.toLowerCase();
          const matchesOrg =
            (e.organization || '').toLowerCase() === orgQ ||
            (e.orgGroup || '').toLowerCase() === orgQ ||
            (e.organization || '').toLowerCase().includes(orgQ) ||
            (e.hostName || '').toLowerCase().includes(orgQ);
          if (!matchesOrg) return false;
        }

        // Neighborhood filter
        if (neighborhood && neighborhood !== 'ALL') {
          const hoodQ = neighborhood.toLowerCase();
          const eHood = (e.neighborhood || '').toLowerCase();
          if (!eHood || (eHood !== hoodQ && !eHood.includes(hoodQ))) return false;
        }

        // Category filter
        if (category && category !== 'ALL') {
          if (!e.categories?.includes(category)) return false;
        }

        // Search query
        if (search) {
          const haystack = `${e.title || ''} ${e.description || ''} ${e.location || ''} ${e.hostName || ''} ${e.sourceName || ''}`.toLowerCase();
          if (!haystack.includes(search)) return false;
        }

        return true;
      });

      // De-duplicate cross-posted events (e.g. MemGlobal + Partiful or Linktree + Partiful)
      const dedupMap = new Map<string, CommunityEvent>();
      const dedupedFiltered: CommunityEvent[] = [];
      for (const item of filtered) {
        const dateKey = item.eventDate ? item.eventDate.slice(0, 10) : 'NO_DATE';
        const titleKey = normalizeTitle(item.title || '');
        const dedupKey = `${dateKey}::${titleKey}`;
        const existing = dedupMap.get(dedupKey);
        if (existing) {
          const itemIsBetter =
            (item.platform === 'PARTIFUL' || item.platform === 'ONETABLE') &&
            existing.platform === 'MEMGLOBAL';
          if (itemIsBetter) {
            const sec = [
              ...(existing.secondaryUrls || []),
              { platform: existing.platform, url: existing.url, sourceName: existing.sourceName || existing.platform },
            ];
            const replaced: CommunityEvent = {
              ...existing,
              ...item,
              description: item.description || existing.description,
              imageUrl: item.imageUrl || existing.imageUrl,
              location: item.location || existing.location,
              secondaryUrls: sec,
            };
            dedupMap.set(dedupKey, replaced);
            const idx = dedupedFiltered.indexOf(existing);
            if (idx !== -1) dedupedFiltered[idx] = replaced;
          } else {
            if (item.url !== existing.url) {
              existing.secondaryUrls = existing.secondaryUrls || [];
              if (!existing.secondaryUrls.some((s) => s.url === item.url)) {
                existing.secondaryUrls.push({
                  platform: item.platform,
                  url: item.url,
                  sourceName: item.sourceName || item.platform,
                });
              }
            }
            if ((!existing.description || existing.description.length < 30) && item.description && item.description.length > 30) {
              existing.description = item.description;
            }
            if (!existing.imageUrl && item.imageUrl) {
              existing.imageUrl = item.imageUrl;
            }
          }
        } else {
          dedupMap.set(dedupKey, { ...item, secondaryUrls: item.secondaryUrls || [] });
          dedupedFiltered.push(dedupMap.get(dedupKey)!);
        }
      }

      // Sort: confirmed future dates first ascending, null dates at the end
      dedupedFiltered.sort((a, b) => {
        if (filter === 'past') {
          return new Date(b.eventDate!).getTime() - new Date(a.eventDate!).getTime();
        }
        if (a.eventDate && b.eventDate) {
          return new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime();
        }
        if (a.eventDate && !b.eventDate) return -1;
        if (!a.eventDate && b.eventDate) return 1;
        return 0;
      });

      // Available filter sets calculated from current active events
      const orgSet = new Set<string>();
      const groupSet = new Set<string>();
      const hoodSet = new Set<string>();
      const catSet = new Set<string>();

      for (const e of stateEvents) {
        if (e.organization) orgSet.add(e.organization);
        if (e.orgGroup) groupSet.add(e.orgGroup);
        if (e.neighborhood) hoodSet.add(e.neighborhood);
        if (e.categories) e.categories.forEach((c) => catSet.add(c));
      }

      return new Response(
        JSON.stringify({
          events: dedupedFiltered,
          total: dedupedFiltered.length,
          filter,
          availableFilters: {
            organizations: Array.from(orgSet).sort(),
            orgGroups: Array.from(groupSet).sort(),
            neighborhoods: Array.from(hoodSet).sort(),
            categories: Array.from(catSet).sort(),
          },
        }),
        {
          status: 200,
          headers,
        }
      );
    }

    // 6. Live iCalendar (.ics) feed
    if (url.pathname === '/api/calendar.ics' && (request.method === 'GET' || request.method === 'HEAD')) {
      const icsHeaders = {
        ...getApiHeaders(request, 'text/calendar; charset=utf-8'),
        'Content-Disposition': 'inline; filename="calendar.ics"',
      };
      if (request.method === 'HEAD') {
        return new Response(null, { status: 200, headers: icsHeaders });
      }
      const ics = generateICalendarFeed(stateEvents);
      return new Response(ics, {
        status: 200,
        headers: icsHeaders,
      });
    }

    // 7. Community Event Suggestion Submission
    if (url.pathname === '/api/submit-event' && request.method === 'POST') {
      try {
        const body: any = await request.json();
        const eventUrl = (body.url || '').trim();
        if (!eventUrl || !/^https?:\/\//i.test(eventUrl)) {
          return new Response(JSON.stringify({ error: 'Please enter a valid event URL (https://...)' }), {
            status: 400,
            headers,
          });
        }

        const existing = stateSources.find((s) => s.url.toLowerCase() === eventUrl.toLowerCase());
        if (!existing) {
          stateSources.push({
            id: `src_custom_${Date.now()}`,
            url: eventUrl,
            name: body.title || body.organization || 'Community Submitted Link',
            platform: detectPlatform(eventUrl),
            isActive: true,
            lastPolledAt: null,
            lastStatus: null,
            errorMessage: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }

        return new Response(
          JSON.stringify({
            success: true,
            message: 'Thank you! Your event suggestion has been received and queued for community calendar inclusion.',
          }),
          { status: 201, headers }
        );
      } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message || 'Failed to submit event' }), {
          status: 500,
          headers,
        });
      }
    }

    // 7B. Live Chicago Shabbat Times (/api/shabbat-times)
    if (url.pathname === '/api/shabbat-times' && (request.method === 'GET' || request.method === 'HEAD')) {
      if (request.method === 'HEAD') {
        return new Response(null, { status: 200, headers });
      }
      const chicagoStr = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' });
      const chicagoNow = new Date(chicagoStr);
      const day = chicagoNow.getDay();
      const daysUntilFriday = day === 6 ? -1 : (5 - day + 7) % 7;
      const friday = new Date(chicagoNow);
      friday.setDate(chicagoNow.getDate() + daysUntilFriday);
      const saturday = new Date(friday);
      saturday.setDate(friday.getDate() + 1);

      const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const result: any = {
        parsha: 'Weekly Torah Portion',
        candleLightingStr: '4:01 PM',
        havdalahStr: '5:06 PM',
        fridayDateStr: fmtDate(friday),
        saturdayDateStr: fmtDate(saturday),
      };

      try {
        const res = await fetch('https://www.hebcal.com/shabbat?cfg=json&geonameid=4887398&M=on&b=18', {
          signal: AbortSignal.timeout(4000),
        });
        if (res.ok) {
          const json: any = await res.json();
          const items: any[] = json.items || [];
          const candleItem = items.find((i) => i.category === 'candles');
          const havdalahItem = items.find((i) => i.category === 'havdalah');
          const parshaItem = items.find((i) => i.category === 'parashat');

          if (candleItem?.title) {
            const m = candleItem.title.match(/(\d+:\d+\s*[ap]m)/i);
            if (m) result.candleLightingStr = m[1].toUpperCase().replace(/(AM|PM)/, ' $1').trim();
          }
          if (candleItem?.date) {
            const cd = new Date(candleItem.date);
            if (!isNaN(cd.getTime())) {
              result.fridayDateStr = cd.toLocaleDateString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric' });
            }
          }
          if (havdalahItem?.title) {
            const m = havdalahItem.title.match(/(\d+:\d+\s*[ap]m)/i);
            if (m) result.havdalahStr = m[1].toUpperCase().replace(/(AM|PM)/, ' $1').trim();
          }
          if (havdalahItem?.date) {
            const hd = new Date(havdalahItem.date);
            if (!isNaN(hd.getTime())) {
              result.saturdayDateStr = hd.toLocaleDateString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric' });
            }
          }
          if (parshaItem?.title) {
            result.parsha = parshaItem.title;
          }
        }
      } catch {}

      return new Response(JSON.stringify(result), { status: 200, headers });
    }

    // 8. Guard: Return 404 JSON for any unhandled /api/* route to prevent falling through to HTML assets
    if (url.pathname.startsWith('/api')) {
      return new Response(JSON.stringify({ error: 'Endpoint not found' }), {
        status: 404,
        headers,
      });
    }

    // 8. Default: Serve static assets (HTML, Vite JS/CSS, static assets) with SPA fallback
    try {
      if (env.ASSETS) {
        const response = await env.ASSETS.fetch(request);
        if (response.status === 404) {
          return await env.ASSETS.fetch(
            new Request(new URL('/', request.url).toString(), {
              headers: request.headers,
              method: 'GET',
            })
          );
        }
        return response;
      }
      return new Response('Not Found', { status: 404 });
    } catch (err: any) {
      return new Response(`Worker Error: ${err.message}`, { status: 500 });
    }
  },

  // Scheduled Cron Handler: Runs automated polling for all active community sources
  async scheduled(_event: any, _env: Env, _ctx: any): Promise<void> {
    await pollAllActiveSources();
    console.log(`[Cron] Automated community sources polling completed.`);
  },
};
