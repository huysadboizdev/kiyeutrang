import test from 'node:test';
import assert from 'node:assert/strict';

import {
  encodeInvitation,
  decodeInvitation,
  buildInvitationUrl,
  parseBatchEntries,
  formatVietnameseEventDateTime,
  parseVietnameseEventDateTime,
  buildMonthlyCalendarGrid,
} from '../assets/js/codec.js';

const DEFAULTS = {
  salutation: 'Thân gửi',
  to: 'Bạn thương mến',
  msg: 'Hẹn gặp bạn trong buổi chụp kỷ yếu lưu giữ thanh xuân cùng mình nhé!',
  eventDateTime: '08:00 – 11:30 | Chủ nhật, 09/05/2027',
};

test('encodeInvitation and decodeInvitation round-trip Vietnamese text, newlines, and custom eventDateTime', () => {
  const input = {
    salutation: 'Trân trọng kính mời',
    to: 'Nguyễn Minh Anh',
    msg: 'Cảm ơn cậu vì 3 năm cấp 3 rực rỡ.\nHôm đó nhất định phải có mặt chụp cùng tớ một tấm nhé!',
    eventDateTime: '14:00 – 17:00 | Thứ bảy, 15/05/2027',
  };

  const token = encodeInvitation(input);
  assert.match(token, /^[A-Za-z0-9_-]+$/);

  const decoded = decodeInvitation(`?i=${token}`, DEFAULTS);
  assert.deepEqual(decoded, {
    salutation: 'Trân trọng kính mời',
    to: 'Nguyễn Minh Anh',
    msg: 'Cảm ơn cậu vì 3 năm cấp 3 rực rỡ.\nHôm đó nhất định phải có mặt chụp cùng tớ một tấm nhé!',
    eventDateTime: '14:00 – 17:00 | Thứ bảy, 15/05/2027',
    isPersonalized: true,
    fallbackReason: null,
  });
});

test('decodeInvitation falls back cleanly when query string is empty', () => {
  const decoded = decodeInvitation('', DEFAULTS);
  assert.deepEqual(decoded, {
    salutation: DEFAULTS.salutation,
    to: DEFAULTS.to,
    msg: DEFAULTS.msg,
    eventDateTime: DEFAULTS.eventDateTime,
    isPersonalized: false,
    fallbackReason: 'empty',
  });
});

test('decodeInvitation falls back cleanly on corrupted base64url token', () => {
  const decoded = decodeInvitation('?i=not-valid-base64!!!', DEFAULTS);
  assert.deepEqual(decoded, {
    salutation: DEFAULTS.salutation,
    to: DEFAULTS.to,
    msg: DEFAULTS.msg,
    eventDateTime: DEFAULTS.eventDateTime,
    isPersonalized: false,
    fallbackReason: 'invalid-token',
  });
});

test('decodeInvitation supports plain query params (?to=&msg=&s=&dt=) as secondary fallback', () => {
  const decoded = decodeInvitation(
    '?s=G%E1%BB%ADi&to=Ho%C3%A0ng%20Nam&msg=Nh%E1%BB%9B%20%C4%91i%20nh%C3%A9&dt=09%3A00%20%7C%20Th%E1%BB%A9%20b%E1%BA%A3y%2C%2015%2F05%2F2027',
    DEFAULTS,
  );
  assert.deepEqual(decoded, {
    salutation: 'Gửi',
    to: 'Hoàng Nam',
    msg: 'Nhớ đi nhé',
    eventDateTime: '09:00 | Thứ bảy, 15/05/2027',
    isPersonalized: true,
    fallbackReason: null,
  });
});

test('decodeInvitation normalizes CRLF and fills missing fields from defaults', () => {
  const token = encodeInvitation({ to: '  Lan Chi  ', msg: 'Dòng 1\r\nDòng 2', salutation: '' });
  const decoded = decodeInvitation(`?i=${token}`, DEFAULTS);
  assert.equal(decoded.to, 'Lan Chi');
  assert.equal(decoded.msg, 'Dòng 1\nDòng 2');
  assert.equal(decoded.salutation, DEFAULTS.salutation);
  assert.equal(decoded.eventDateTime, DEFAULTS.eventDateTime);
  assert.equal(decoded.isPersonalized, true);
});

test('buildInvitationUrl preserves GitHub Pages repository subpath and custom eventDateTime', () => {
  const url = buildInvitationUrl('https://username.github.io/ky-yeu-12a6/tao-thiep.html', {
    salutation: 'Thân gửi',
    to: 'Thảo Vy',
    msg: 'Hẹn gặp cậu!',
    eventDateTime: '07:30 – 10:30 | Chủ nhật, 16/05/2027',
  });

  const parsed = new URL(url);
  assert.equal(parsed.origin, 'https://username.github.io');
  assert.equal(parsed.pathname, '/ky-yeu-12a6/');
  assert.ok(parsed.searchParams.has('i'));

  const decoded = decodeInvitation(parsed.search, DEFAULTS);
  assert.equal(decoded.to, 'Thảo Vy');
  assert.equal(decoded.msg, 'Hẹn gặp cậu!');
  assert.equal(decoded.eventDateTime, '07:30 – 10:30 | Chủ nhật, 16/05/2027');
});

test('parseBatchEntries parses lines and applies shared eventDateTime', () => {
  const raw = [
    '',
    'Minh Anh | Nhớ mang áo dài nha!',
    'Gia Huy',
    '  Khánh Linh  |  Đi sớm chụp riêng với tớ nhé | phần dư vẫn giữ  ',
  ].join('\n');

  const entries = parseBatchEntries(raw, DEFAULTS.msg, DEFAULTS.salutation, DEFAULTS.eventDateTime);
  assert.deepEqual(entries, [
    {
      salutation: 'Thân gửi',
      to: 'Minh Anh',
      msg: 'Nhớ mang áo dài nha!',
      eventDateTime: DEFAULTS.eventDateTime,
    },
    {
      salutation: 'Thân gửi',
      to: 'Gia Huy',
      msg: DEFAULTS.msg,
      eventDateTime: DEFAULTS.eventDateTime,
    },
    {
      salutation: 'Thân gửi',
      to: 'Khánh Linh',
      msg: 'Đi sớm chụp riêng với tớ nhé | phần dư vẫn giữ',
      eventDateTime: DEFAULTS.eventDateTime,
    },
  ]);
});

test('formatVietnameseEventDateTime formats calendar dates without timezone drift', () => {
  assert.equal(
    formatVietnameseEventDateTime({ date: '2027-05-09', startTime: '08:00', endTime: '11:30' }),
    '08:00 – 11:30 | Chủ nhật, 09/05/2027',
  );
  assert.equal(
    formatVietnameseEventDateTime({ date: '2027-05-15', startTime: '14:15', endTime: '' }),
    '14:15 | Thứ bảy, 15/05/2027',
  );
  assert.equal(
    formatVietnameseEventDateTime({ date: '2027-05-15', startTime: '', endTime: '' }),
    'Thứ bảy, 15/05/2027',
  );
  assert.equal(
    formatVietnameseEventDateTime({ date: 'invalid-date', startTime: '08:00', endTime: '10:00' }),
    '',
  );
});

test('parseVietnameseEventDateTime extracts split date parts and falls back on free-form text', () => {
  assert.deepEqual(parseVietnameseEventDateTime('08:00 – 11:30 | Chủ nhật, 09/05/2027'), {
    isStructured: true,
    timeRange: '08:00 – 11:30',
    weekday: 'Chủ nhật',
    day: 9,
    dayPadded: '09',
    month: 5,
    monthPadded: '05',
    year: 2027,
    rawText: '08:00 – 11:30 | Chủ nhật, 09/05/2027',
  });

  assert.deepEqual(parseVietnameseEventDateTime('15/05/2027'), {
    isStructured: true,
    timeRange: '',
    weekday: 'Thứ bảy',
    day: 15,
    dayPadded: '15',
    month: 5,
    monthPadded: '05',
    year: 2027,
    rawText: '15/05/2027',
  });

  assert.deepEqual(parseVietnameseEventDateTime('Sáng cuối tuần này nhé'), {
    isStructured: false,
    rawText: 'Sáng cuối tuần này nhé',
  });
});

test('buildMonthlyCalendarGrid creates Monday-first calendar cells for May 2027', () => {
  // May 1, 2027 is Saturday -> Monday-first row has 5 leading nulls, then 1, 2
  const grid = buildMonthlyCalendarGrid(2027, 5);
  assert.deepEqual(grid[0], [null, null, null, null, null, 1, 2]);
  assert.deepEqual(grid[1], [3, 4, 5, 6, 7, 8, 9]);
  assert.equal(grid.at(-1)[0], 31);
  assert.equal(grid.flat().filter(Boolean).length, 31);
});
