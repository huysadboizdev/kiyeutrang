const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder('utf-8', { fatal: true });

const LIMITS = Object.freeze({
  salutation: 60,
  to: 80,
  msg: 1200,
  eventDateTime: 120,
});

const VIETNAMESE_WEEKDAYS = Object.freeze([
  'Chủ nhật',
  'Thứ hai',
  'Thứ ba',
  'Thứ tư',
  'Thứ năm',
  'Thứ sáu',
  'Thứ bảy',
]);

function normalizeText(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.replace(/\r\n?/g, '\n').trim().slice(0, maxLength);
}

function bytesToBase64Url(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(token) {
  if (typeof token !== 'string' || !/^[A-Za-z0-9_-]+$/.test(token)) {
    throw new Error('Malformed base64url token');
  }
  const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (token.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Format an ISO calendar date (YYYY-MM-DD) and optional wall-clock time range into Vietnamese without timezone shift.
 */
export function formatVietnameseEventDateTime({ date = '', startTime = '', endTime = '' } = {}) {
  const match = typeof date === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim()) : null;
  if (!match) return '';

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  let weekdayIndex;
  if (typeof globalThis.Temporal?.PlainDate?.from === 'function') {
    try {
      const plainDate = globalThis.Temporal.PlainDate.from({ year, month, day, calendar: 'iso8601' }, { overflow: 'reject' });
      // Temporal dayOfWeek: 1 (Monday) .. 7 (Sunday) -> JS 0 (Sunday) .. 6 (Saturday)
      weekdayIndex = plainDate.dayOfWeek % 7;
    } catch {
      return '';
    }
  } else {
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    if (
      utcDate.getUTCFullYear() !== year
      || utcDate.getUTCMonth() !== month - 1
      || utcDate.getUTCDate() !== day
    ) {
      return '';
    }
    weekdayIndex = utcDate.getUTCDay();
  }

  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');
  const datePart = `${VIETNAMESE_WEEKDAYS[weekdayIndex]}, ${dd}/${mm}/${year}`;

  const cleanStart = typeof startTime === 'string' ? startTime.trim() : '';
  const cleanEnd = typeof endTime === 'string' ? endTime.trim() : '';
  if (cleanStart && cleanEnd) {
    return `${cleanStart} – ${cleanEnd} | ${datePart}`;
  }
  if (cleanStart) {
    return `${cleanStart} | ${datePart}`;
  }
  return datePart;
}

/**
 * Encode invitation personalization data into a compact URL-safe token.
 */
export function encodeInvitation({ salutation = '', to = '', msg = '', eventDateTime = '' } = {}) {
  const payload = {};
  const cleanSalutation = normalizeText(salutation, LIMITS.salutation);
  const cleanTo = normalizeText(to, LIMITS.to);
  const cleanMsg = normalizeText(msg, LIMITS.msg);
  const cleanDateTime = normalizeText(eventDateTime, LIMITS.eventDateTime);

  if (cleanSalutation) payload.s = cleanSalutation;
  if (cleanTo) payload.t = cleanTo;
  if (cleanMsg) payload.m = cleanMsg;
  if (cleanDateTime) payload.dt = cleanDateTime;

  const jsonBytes = textEncoder.encode(JSON.stringify(payload));
  return bytesToBase64Url(jsonBytes);
}

/**
 * Decode invitation personalization from URL query string with safe fallbacks.
 */
export function decodeInvitation(searchString, defaults) {
  const fallback = {
    salutation: normalizeText(defaults?.salutation, LIMITS.salutation) || 'Thân gửi',
    to: normalizeText(defaults?.to, LIMITS.to) || 'Bạn thương mến',
    msg: normalizeText(defaults?.msg, LIMITS.msg),
    eventDateTime: normalizeText(defaults?.eventDateTime, LIMITS.eventDateTime),
  };

  const params = new URLSearchParams(typeof searchString === 'string' ? searchString : '');
  const token = params.get('i');

  if (token) {
    try {
      const bytes = base64UrlToBytes(token.trim());
      const parsed = JSON.parse(textDecoder.decode(bytes));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Unexpected payload shape');
      }

      const salutation = normalizeText(parsed.s, LIMITS.salutation) || fallback.salutation;
      const to = normalizeText(parsed.t, LIMITS.to) || fallback.to;
      const msg = normalizeText(parsed.m, LIMITS.msg) || fallback.msg;
      const eventDateTime = normalizeText(parsed.dt, LIMITS.eventDateTime) || fallback.eventDateTime;
      const isPersonalized = Boolean(
        normalizeText(parsed.t, LIMITS.to)
        || normalizeText(parsed.m, LIMITS.msg)
        || normalizeText(parsed.dt, LIMITS.eventDateTime),
      );

      return {
        salutation,
        to,
        msg,
        eventDateTime,
        isPersonalized,
        fallbackReason: isPersonalized ? null : 'empty',
      };
    } catch {
      return {
        ...fallback,
        isPersonalized: false,
        fallbackReason: 'invalid-token',
      };
    }
  }

  const plainTo = normalizeText(params.get('to'), LIMITS.to);
  const plainMsg = normalizeText(params.get('msg'), LIMITS.msg);
  const plainSalutation = normalizeText(params.get('s'), LIMITS.salutation);
  const plainDateTime = normalizeText(params.get('dt'), LIMITS.eventDateTime);

  if (plainTo || plainMsg || plainSalutation || plainDateTime) {
    return {
      salutation: plainSalutation || fallback.salutation,
      to: plainTo || fallback.to,
      msg: plainMsg || fallback.msg,
      eventDateTime: plainDateTime || fallback.eventDateTime,
      isPersonalized: Boolean(plainTo || plainMsg || plainDateTime),
      fallbackReason: null,
    };
  }

  return {
    ...fallback,
    isPersonalized: false,
    fallbackReason: 'empty',
  };
}

/**
 * Build a shareable invitation URL preserving GitHub Pages subpaths.
 */
export function buildInvitationUrl(currentUrl, payload) {
  const url = new URL(currentUrl);
  url.pathname = url.pathname.replace(/\/[^/]*\.html$/i, '/');
  if (!url.pathname.endsWith('/')) {
    url.pathname += '/';
  }
  url.hash = '';
  url.search = '';
  url.searchParams.set('i', encodeInvitation(payload));
  return url.toString();
}

/**
 * Parse batch lines in "Friend Name | Custom Message" format.
 */
export function parseBatchEntries(rawText, defaultMsg, defaultSalutation = 'Thân gửi', eventDateTime = '') {
  if (typeof rawText !== 'string') return [];
  const cleanDateTime = normalizeText(eventDateTime, LIMITS.eventDateTime);

  return rawText
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separatorIndex = line.indexOf('|');
      if (separatorIndex === -1) {
        return {
          salutation: normalizeText(defaultSalutation, LIMITS.salutation),
          to: normalizeText(line, LIMITS.to),
          msg: normalizeText(defaultMsg, LIMITS.msg),
          eventDateTime: cleanDateTime,
        };
      }

      const rawName = line.slice(0, separatorIndex);
      const rawMessage = line.slice(separatorIndex + 1);
      return {
        salutation: normalizeText(defaultSalutation, LIMITS.salutation),
        to: normalizeText(rawName, LIMITS.to),
        msg: normalizeText(rawMessage, LIMITS.msg) || normalizeText(defaultMsg, LIMITS.msg),
        eventDateTime: cleanDateTime,
      };
    })
    .filter((entry) => entry.to.length > 0);
}
