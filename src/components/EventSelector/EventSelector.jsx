import styles from "./EventSelector.module.css";
export default function EventSelector({
  events,
  selectedEvent,
  onChange
}) {
  if (!events.length) return null;
  return <div className={styles.eventSelector}>
      <label className={styles.eventSelectorLabel}>Мероприятие</label>
      <select className={styles.eventSelectorSelect} value={selectedEvent?.id ?? ""} onChange={onChange}>
        {events.map(evt => <option key={evt.id} value={evt.id}>{evt.name}</option>)}
      </select>
    </div>;
}