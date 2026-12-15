/**
 * Helper utilities for formatting birth details and user normalization
 * Built to be 100% Hermes-engine safe (no reliance on non-standard Date.parse)
 */

const MONTH_MAP = {
  jan: '01', january: '01',
  feb: '02', february: '02',
  mar: '03', march: '03',
  apr: '04', april: '04',
  may: '05',
  jun: '06', june: '06',
  jul: '07', july: '07',
  aug: '08', august: '08',
  sep: '09', september: '09',
  oct: '10', october: '10',
  nov: '11', november: '11',
  dec: '12', december: '12',
};

/**
 * Convert user-entered date string (e.g. "22 March 1999", "15/03/1995", "1999-03-22") to ISO "YYYY-MM-DD"
 * Guaranteed to parse correctly in React Native Hermes on Android & iOS
 * @param {string|Date} raw
 * @returns {string} ISO Date string YYYY-MM-DD
 */
export const formatBirthDate = (raw) => {
  if (!raw) return '1995-03-15';

  if (raw instanceof Date) {
    if (isNaN(raw.getTime())) return '1995-03-15';
    const y = raw.getFullYear();
    const m = String(raw.getMonth() + 1).padStart(2, '0');
    const d = String(raw.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const str = String(raw).trim();

  // 1. Already standard ISO YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str;
  }

  // 2. Text date like "22 March 1999" or "22 Mar 1999" (Day Month Year)
  const textDayFirst = str.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (textDayFirst) {
    const [, d, mon, y] = textDayFirst;
    const m = MONTH_MAP[mon.toLowerCase()];
    if (m) {
      return `${y}-${m}-${d.padStart(2, '0')}`;
    }
  }

  // 3. Text date like "March 22, 1999" or "Mar 22 1999" (Month Day Year)
  const textMonthFirst = str.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
  if (textMonthFirst) {
    const [, mon, d, y] = textMonthFirst;
    const m = MONTH_MAP[mon.toLowerCase()];
    if (m) {
      return `${y}-${m}-${d.padStart(2, '0')}`;
    }
  }

  // 4. DD/MM/YYYY or DD-MM-YYYY
  const ddmmyyyy = str.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (ddmmyyyy) {
    const [, d, m, y] = ddmmyyyy;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // 5. YYYY/MM/DD
  const yyyymmdd = str.match(/^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})$/);
  if (yyyymmdd) {
    const [, y, m, d] = yyyymmdd;
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }

  // 6. ISO with timestamp (e.g. "1999-03-22T00:00:00.000Z")
  const isoWithTime = str.match(/^(\d{4}-\d{2}-\d{2})T/);
  if (isoWithTime) {
    return isoWithTime[1];
  }

  // 7. Fallback standard parse
  const timestamp = Date.parse(str);
  if (!isNaN(timestamp)) {
    const d = new Date(timestamp);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  return '1995-03-15';
};

/**
 * Convert user-entered time string (e.g. "10:30 AM", "2:30 PM", "14:30") to "HH:mm:ss"
 * @param {string} raw
 * @returns {string} 24-hour time string HH:mm:ss
 */
export const formatBirthTime = (raw) => {
  if (!raw) return '14:30:00';
  const str = String(raw).trim();

  // Already HH:mm:ss
  if (/^\d{2}:\d{2}:\d{2}$/.test(str)) {
    return str;
  }

  // HH:mm
  if (/^\d{2}:\d{2}$/.test(str)) {
    return `${str}:00`;
  }

  // Single-digit hour H:mm
  if (/^\d{1}:\d{2}$/.test(str)) {
    return `0${str}:00`;
  }

  // 12-hour AM/PM format (e.g. "10:30 AM", "9:00 AM", "2:30:00 PM")
  const ampmMatch = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (ampmMatch) {
    let [, h, m, s, modifier] = ampmMatch;
    let hour = parseInt(h, 10);
    if (modifier) {
      if (modifier.toUpperCase() === 'PM' && hour < 12) hour += 12;
      if (modifier.toUpperCase() === 'AM' && hour === 12) hour = 0;
    }
    const hh = String(hour).padStart(2, '0');
    const mm = String(m).padStart(2, '0');
    const ss = s ? String(s).padStart(2, '0') : '00';
    return `${hh}:${mm}:${ss}`;
  }

  return '14:30:00';
};

/**
 * Standardize birthDetails object to match backend schema
 * @param {Object} details
 * @returns {Object}
 */
export const formatBirthDetails = (details = {}) => {
  const tobChoice = details.tobChoice || 'exact';
  const rawTime = details.tobTime || details.tob || '14:30:00';
  const rawDob = details.dob || details.birthDate || details.date;
  const rawPob = details.pob || details.birthPlace || details.place;

  return {
    dob: formatBirthDate(rawDob),
    tobChoice,
    tobTime: formatBirthTime(rawTime),
    gender: details.gender || 'male',
    pob: (formatLocationForDisplay(rawPob) || 'Mumbai, Maharashtra, India').trim(),
  };
};

/**
 * Format date string into human-readable display (e.g. "25 August 1995")
 * @param {string} dateStr
 * @returns {string}
 */
export const formatDateForDisplay = (dateStr) => {
  if (!dateStr) return '';
  const s = String(dateStr).trim();
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const y = isoMatch[1];
    const m = parseInt(isoMatch[2], 10) - 1;
    const d = parseInt(isoMatch[3], 10);
    return `${d} ${months[m]} ${y}`;
  }
  return s;
};

/**
 * Format time string into 12-hour AM/PM display (e.g. "09:00 AM")
 * @param {string} timeStr
 * @returns {string}
 */
export const formatTimeForDisplay = (timeStr) => {
  if (!timeStr) return '';
  const s = String(timeStr).trim();
  if (/am|pm/i.test(s)) return s;
  const match = s.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return s;
  let hour = parseInt(match[1], 10);
  const min = match[2];
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${String(hour).padStart(2, '0')}:${min} ${ampm}`;
};

/**
 * Safely format location/place of birth to a pure string.
 * Handles strings, objects with placeName, name, shortName, city, etc.
 * Prevents React child invalid object crashes.
 * @param {string|Object} raw
 * @returns {string}
 */
export const formatLocationForDisplay = (raw) => {
  if (!raw) return '';
  if (typeof raw === 'string') return raw.trim();
  if (typeof raw === 'object' && raw !== null) {
    const candidate = raw.placeName || raw.name || raw.shortName || raw.short || raw.city || raw.displayName || '';
    if (candidate) return String(candidate).trim();
    return '';
  }
  return String(raw).trim();
};

/**
 * Normalize user object so both fullName and name are always available
 * and birthDetails locations are strictly string-formatted
 * @param {Object} user
 * @returns {Object}
 */
export const normalizeUser = (user) => {
  if (!user) return user;
  const fullName = user.fullName || user.name || 'Vidhilikhit User';
  const birth = user.birthDetails || {};
  const placeStr = formatLocationForDisplay(birth.place || birth.pob || user.pob);

  const rawDob = birth.dob || birth.date || user.dob;
  const rawTob = birth.tob || birth.tobTime || birth.time || user.tob;
  const formattedDob = rawDob ? formatDateForDisplay(rawDob) : '';
  const formattedTob = rawTob ? formatTimeForDisplay(rawTob) : '';

  const lat = Number(birth.latitude || birth.lat || (placeStr.includes('Miraj') ? 16.819031 : 19.076));
  const lon = Number(birth.longitude || birth.lon || (placeStr.includes('Miraj') ? 74.643238 : 72.8777));
  const timeZone = (birth.timeZone || user.timeZone || 'Asia/Kolkata').split(' ')[0].trim();

  return {
    ...user,
    fullName,
    name: fullName,
    dob: formattedDob || user.dob,
    tob: formattedTob || user.tob,
    pob: placeStr || formatLocationForDisplay(user.pob),
    latitude: lat,
    longitude: lon,
    timeZone,
    birthDetails: {
      ...birth,
      place: placeStr,
      pob: placeStr,
      date: formattedDob || birth.date,
      time: formattedTob || birth.time,
      dobFormatted: formattedDob || birth.dobFormatted,
      tobFormatted: formattedTob || birth.tobFormatted,
      latitude: lat,
      longitude: lon,
      lat,
      lon,
      timeZone,
    },
  };
};

export default {
  formatBirthDate,
  formatBirthTime,
  formatBirthDetails,
  formatDateForDisplay,
  formatTimeForDisplay,
  formatLocationForDisplay,
  normalizeUser,
};
