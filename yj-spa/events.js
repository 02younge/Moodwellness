const eventCards = [...document.querySelectorAll('[data-event-start][data-event-end]')];
const emptyEvents = document.querySelector('#events-empty');
let eventTimer;
function refreshEvents() {
  clearTimeout(eventTimer);
  const now = Date.now();
  let nextChange = Infinity;
  let visible = false;
  for (const card of eventCards) {
    const start = Date.parse(card.dataset.eventStart);
    const end = Date.parse(card.dataset.eventEnd);
    card.hidden = !(start <= now && now < end);
    visible ||= !card.hidden;
    if (start > now) nextChange = Math.min(nextChange, start);
    if (end > now) nextChange = Math.min(nextChange, end);
  }
  emptyEvents.hidden = visible;
  if (Number.isFinite(nextChange)) {
    eventTimer = setTimeout(refreshEvents, Math.min(nextChange - now, 2147483647));
  }
}
refreshEvents();
window.addEventListener('pageshow', refreshEvents);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshEvents();
});
