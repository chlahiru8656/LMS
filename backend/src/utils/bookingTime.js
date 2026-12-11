function isFutureBooking(date, time, now = new Date(), timeZone = process.env.APP_TIMEZONE || 'Asia/Colombo') {
  if (typeof date !== 'string' || typeof time !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}(:\d{2})?$/.test(time)) {
    return false;
  }

  const normalizedTime = time.length === 5 ? `${time}:00` : time;
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute, second] = normalizedTime.split(':').map(Number);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    return false;
  }

  const currentParts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(now);
  const current = Object.fromEntries(currentParts.map(part => [part.type, part.value]));
  const currentKey = `${current.year}-${current.month}-${current.day}T${current.hour}:${current.minute}:${current.second}`;

  return `${date}T${normalizedTime}` > currentKey;
}

module.exports = { isFutureBooking };
