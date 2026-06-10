import styles from "./GuardListOverlay.module.css";
export default function GuardListOverlay({
  guards = [],
  eventName,
  onClose,
  title = "Охранники",
  emptyText = "Нет назначенных охранников"
}) {
  return <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>{title}</h2>
            {eventName && <p className={styles.subtitle}>{eventName}</p>}
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>

        {guards.length === 0 ? <p className={styles.empty}>{emptyText}</p> : <ul className={styles.list}>
            {guards.map(g => <li key={g.id} className={styles.item}>
                <div className={styles.nameRow}>
                  <span className={styles.username}>{g.fullName || g.username}</span>
                  <span className={`${styles.badge} ${g.active ? styles.badgeActive : styles.badgeInactive}`}>
                    {g.active ? "Активен" : "Неактивен"}
                  </span>
                </div>
                <div className={styles.metaRow}>
                  <span className={styles.meta}>{g.checkpointName || "КПП не назначен"}</span>
                </div>
              </li>)}
          </ul>}
      </div>
    </div>;
}