/**
 * Chicago Shabbat Times & Parsha Utilities
 * Coordinates for Chicago: Lat 41.8781° N, Lon 87.6298° W (America/Chicago timezone)
 */

export interface ShabbatInfo {
  parsha: string;
  candleLightingStr: string;
  havdalahStr: string;
  fridayDateStr: string;
  saturdayDateStr: string;
}

function isChicagoDst(date: Date): boolean {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Chicago',
      timeZoneName: 'short',
    }).formatToParts(date);
    return parts.find((p) => p.type === 'timeZoneName')?.value === 'CDT';
  } catch {
    const year = date.getFullYear();
    const marchFirst = new Date(year, 2, 1);
    const secondSundayMarch = 1 + ((7 - marchFirst.getDay()) % 7) + 7;
    const dstStart = new Date(year, 2, secondSundayMarch, 2, 0, 0);

    const novFirst = new Date(year, 10, 1);
    const firstSundayNov = 1 + ((7 - novFirst.getDay()) % 7);
    const dstEnd = new Date(year, 10, firstSundayNov, 2, 0, 0);

    return date >= dstStart && date < dstEnd;
  }
}

// Fallback astronomical calculation for Chicago sunset if API & Hebcal are offline
function getChicagoSunTimes(date: Date) {
  const dayOfYear = Math.floor(
    (date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24)
  );
  const rad = Math.PI / 180;
  const dec = -23.45 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10)) * rad;
  const lat = 41.8781 * rad;
  const hourAngle = Math.acos(-Math.tan(lat) * Math.tan(dec));
  const sunsetHoursUtc = 12 + (hourAngle / rad) / 15 + 87.6298 / 15;

  const isDst = isChicagoDst(date);
  const offsetHours = isDst ? -5 : -6;
  const sunsetLocal = (sunsetHoursUtc + offsetHours + 24) % 24;

  const sunsetHours = Math.floor(sunsetLocal);
  const sunsetMins = Math.floor((sunsetLocal - sunsetHours) * 60);

  // Candle lighting is 18 minutes before sunset
  let candleMins = sunsetMins - 18;
  let candleHours = sunsetHours;
  if (candleMins < 0) {
    candleMins += 60;
    candleHours -= 1;
  }

  // Havdalah is 42 minutes after sunset on Saturday
  let havdalahMins = sunsetMins + 42;
  let havdalahHours = sunsetHours;
  if (havdalahMins >= 60) {
    havdalahMins -= 60;
    havdalahHours += 1;
  }

  const fmt = (h: number, m: number) => {
    const period = h >= 12 ? 'PM' : 'AM';
    const hour12 = h % 12 === 0 ? 12 : h % 12;
    return `${hour12}:${m.toString().padStart(2, '0')} ${period}`;
  };

  return {
    candleLighting: fmt(candleHours, candleMins),
    havdalah: fmt(havdalahHours, havdalahMins),
  };
}

export async function getChicagoShabbatTimes(): Promise<ShabbatInfo> {
  // 1. Prefer same-origin backend/worker endpoint (avoids browser CORS/ad-blocker blocks)
  try {
    const apiRes = await fetch('/api/shabbat-times', { signal: AbortSignal.timeout(4000) });
    if (apiRes.ok) {
      const data = await apiRes.json();
      if (data?.candleLightingStr && data?.havdalahStr) {
        return data as ShabbatInfo;
      }
    }
  } catch {}

  // Compute upcoming Friday & Saturday in America/Chicago timezone
  const chicagoNowStr = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' });
  const now = new Date(chicagoNowStr);
  const day = now.getDay();
  const daysUntilFriday = day === 6 ? -1 : (5 - day + 7) % 7;
  const friday = new Date(now);
  friday.setDate(now.getDate() + daysUntilFriday);

  const saturday = new Date(friday);
  saturday.setDate(friday.getDate() + 1);

  const fridayDateStr = friday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const saturdayDateStr = saturday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const fallbackTimes = getChicagoSunTimes(friday);
  const result: ShabbatInfo = {
    parsha: 'Weekly Torah Portion',
    candleLightingStr: fallbackTimes.candleLighting,
    havdalahStr: fallbackTimes.havdalah,
    fridayDateStr,
    saturdayDateStr,
  };

  // 2. Fallback direct Hebcal lookup
  try {
    const res = await fetch(
      'https://www.hebcal.com/shabbat?cfg=json&geonameid=4887398&M=on&b=18',
      { signal: AbortSignal.timeout(3000) }
    );
    if (res.ok) {
      const data = await res.json();
      const items = data.items || [];
      const candleItem = items.find((i: any) => i.category === 'candles');
      const havdalahItem = items.find((i: any) => i.category === 'havdalah');
      const parshaItem = items.find((i: any) => i.category === 'parashat');

      if (candleItem?.title) {
        const match = candleItem.title.match(/(\d+:\d+\s*[ap]m)/i);
        if (match) result.candleLightingStr = match[1].toUpperCase().replace(/(AM|PM)/, ' $1').trim();
      }
      if (candleItem?.date) {
        const cd = new Date(candleItem.date);
        if (!isNaN(cd.getTime())) {
          result.fridayDateStr = cd.toLocaleDateString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric' });
        }
      }
      if (havdalahItem?.title) {
        const match = havdalahItem.title.match(/(\d+:\d+\s*[ap]m)/i);
        if (match) result.havdalahStr = match[1].toUpperCase().replace(/(AM|PM)/, ' $1').trim();
      }
      if (havdalahItem?.date) {
        const hd = new Date(havdalahItem.date);
        if (!isNaN(hd.getTime())) {
          result.saturdayDateStr = hd.toLocaleDateString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric' });
        }
      }
      if (parshaItem?.title) {
        result.parsha = parshaItem.title.replace(/^Parashat\s+/i, 'Parshat ');
      }
    }
  } catch {
    // Graceful offline fallback using accurate CST/CDT Chicago sunset calculation
  }

  return result;
}
