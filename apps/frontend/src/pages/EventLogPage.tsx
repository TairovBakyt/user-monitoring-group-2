import { EventLogTable } from '../modules/events/components/EventLogTable';
import { mockEvents } from '../modules/events/mockEvents';
import '../modules/events/events.css';

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export function EventLogPage() {
  return (
    <div className="events-page">
      <h1 className="events-title">Журнал событий</h1>
      <p className="events-subtitle">История входов и завершения сессий</p>

      <div className="events-card">
        <EventLogTable events={mockEvents} />
        <div className="events-footer">
          1–{mockEvents.length} из {mockEvents.length}
        </div>
      </div>

      <p className="events-tz">Часовой пояс: {timeZone}</p>
    </div>
  );
}