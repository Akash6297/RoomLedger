/**
 * WhatsApp chat export parser.
 *
 * Supports the two common export layouts:
 *   "25/12/23, 9:30 PM - Akash: Water - 12"
 *   "[25/12/23, 9:30:00 PM] Akash: Water - 12"
 *
 * And a wide range of inline expense notations:
 *   "Water - 12", "Water-12", "Water :12", "Water 12",
 *   "Water ₹12", "Water Rs 12", "Balti + Mug -110"
 */

// Zero-width / directionality marks WhatsApp inserts around dates on some platforms
const INVISIBLE_CHARS = /[‎‏﻿]/g;

// Matches a message header line, with or without square brackets around the timestamp
const MESSAGE_HEADER = new RegExp(
  '^(?:\\[(?<d1>\\d{1,2}[/.]\\d{1,2}[/.]\\d{2,4}),?\\s*(?<t1>\\d{1,2}:\\d{2}(?::\\d{2})?\\s?(?:[AaPp]\\.?[Mm]\\.?)?)\\]|' +
    '(?<d2>\\d{1,2}[/.]\\d{1,2}[/.]\\d{2,4}),?\\s*(?<t2>\\d{1,2}:\\d{2}(?::\\d{2})?\\s?(?:[AaPp]\\.?[Mm]\\.?)?)\\s*-)' +
    '\\s*(?<sender>[^:]+):\\s(?<body>.*)$'
);

// Matches "<item name> <separator?> <currency?> <amount> <currency?>"
const EXPENSE_LINE = new RegExp(
  "^(?<item>[A-Za-z][A-Za-z0-9\\s+&/.'-]*?)\\s*[-:–—]?\\s*(?:₹|rs\\.?|inr\\.?)?\\s*" +
    '(?<amount>\\d+(?:\\.\\d{1,2})?)\\s*(?:₹|rs\\.?|inr\\.?)?$',
  'i'
);

const SYSTEM_MESSAGE_PATTERNS = [
  /<media omitted>/i,
  /this message was deleted/i,
  /you deleted this message/i,
  /missed voice call/i,
  /missed video call/i,
  /messages and calls are end-to-end encrypted/i,
  /changed the subject/i,
  /changed this group's icon/i,
  /added you/i,
  /left$/i,
  /joined using this group's invite link/i,
  /created group/i,
  /^https?:\/\//i,
];

const STOPWORD_ITEMS = new Set([
  'ok', 'okay', 'yes', 'no', 'call', 'time', 'at', 'pm', 'am', 'good', 'morning', 'night', 'hi', 'hello', 'thanks',
  'done', 'see', 'today', 'tomorrow', 'you', 'coming', 'are', 'is', 'the', 'a', 'will', 'be', 'there', 'we',
  'i', 'me', 'my', 'your', 'please', 'can', 'come', 'going', 'go', 'when', 'where', 'why', 'how', 'what',
]);

const MAX_MESSAGE_LENGTH = 60;
const MAX_ITEM_WORDS = 4;

function stripInvisible(text) {
  return text.replace(INVISIBLE_CHARS, '').trim();
}

/** Converts DD/MM/YY(YY) or MM/DD/YY(YY) style dates + a 12h/24h time string into an ISO 8601 datetime */
function toIsoDateTime(dateStr, timeStr) {
  const parts = dateStr.split(/[/.]/).map((p) => parseInt(p, 10));
  let [a, b, year] = parts;
  if (year < 100) year += year < 70 ? 2000 : 1900;

  // Disambiguate DD/MM vs MM/DD: if the first part can't be a month, it must be a day
  let day = a;
  let month = b;
  if (a > 12 && b <= 12) {
    day = a;
    month = b;
  } else if (b > 12 && a <= 12) {
    day = b;
    month = a;
  }
  // else ambiguous (both <= 12): default to DD/MM/YYYY, the common WhatsApp export locale

  const timeMatch = timeStr.trim().match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s?([AaPp]\.?[Mm]\.?)?/);
  let hours = parseInt(timeMatch[1], 10);
  const minutes = parseInt(timeMatch[2], 10);
  const seconds = parseInt(timeMatch[3] || '0', 10);
  const meridiem = (timeMatch[4] || '').toLowerCase().replace(/\./g, '');

  if (meridiem === 'pm' && hours < 12) hours += 12;
  if (meridiem === 'am' && hours === 12) hours = 0;

  const date = new Date(year, month - 1, day, hours, minutes, seconds);
  return date.toISOString();
}

function isSystemMessage(body) {
  return SYSTEM_MESSAGE_PATTERNS.some((re) => re.test(body));
}

/** Attempts to extract { item, amount } from a single message body. Returns null if it's not an expense line. */
function extractExpense(body) {
  const trimmed = body.trim();
  if (!trimmed || trimmed.length > MAX_MESSAGE_LENGTH) return null;
  if (isSystemMessage(trimmed)) return null;
  if (/\n/.test(trimmed)) return null;
  if (/[?!]/.test(trimmed)) return null;

  const match = trimmed.match(EXPENSE_LINE);
  if (!match) return null;

  const item = match.groups.item.trim().replace(/\s+/g, ' ');
  const amount = parseFloat(match.groups.amount);

  if (!item || amount <= 0 || amount > 1000000) return null;
  // Reject item names that are just a lone number-like token (e.g. accidental phone/time fragments)
  if (/^\d+$/.test(item)) return null;

  const words = item.toLowerCase().split(' ');
  if (words.length > MAX_ITEM_WORDS) return null;
  if (words.some((w) => STOPWORD_ITEMS.has(w))) return null;

  return { item: toTitleCase(item), amount };
}

function toTitleCase(str) {
  return str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
}

/**
 * Groups raw WhatsApp export lines into logical messages (continuation lines that
 * don't start with a new timestamp are appended to the previous message).
 */
function groupIntoMessages(rawText) {
  const lines = stripInvisible(rawText).split(/\r?\n/);
  const messages = [];
  let current = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const match = line.match(MESSAGE_HEADER);
    if (match) {
      if (current) messages.push(current);
      const g = match.groups;
      const date = g.d1 || g.d2;
      const time = g.t1 || g.t2;
      current = {
        date,
        time,
        sender: g.sender.trim(),
        body: g.body.trim(),
      };
    } else if (current) {
      current.body += `\n${line}`;
    }
  }
  if (current) messages.push(current);

  return messages;
}

/**
 * Parses a raw WhatsApp .txt export into candidate expense entries.
 * Does not touch the database — pure text-in, structured-data-out for easy testing/preview.
 */
function parseChat(rawText) {
  const messages = groupIntoMessages(rawText);
  const parsed = [];
  let matchedLines = 0;

  for (const msg of messages) {
    const expense = extractExpense(msg.body);
    if (!expense) continue;

    matchedLines += 1;
    let isoDate;
    try {
      isoDate = toIsoDateTime(msg.date, msg.time);
    } catch {
      isoDate = new Date().toISOString();
    }

    parsed.push({
      sender: msg.sender,
      itemName: expense.item,
      amount: expense.amount,
      expenseDate: isoDate,
      message: msg.body.replace(/\n/g, ' '),
    });
  }

  return {
    totalLines: messages.length,
    matchedLines,
    expenses: parsed,
  };
}

module.exports = { parseChat, extractExpense, groupIntoMessages, toIsoDateTime };
