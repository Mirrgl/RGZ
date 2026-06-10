import styles from "./UserListOverlay.module.css";
const ROLE_LABELS = {
  admin: "Администратор",
  guard: "Охранник",
  employee: "Сотрудник"
};
export default function UserListOverlay({
  users = [],
  title = "Сотрудники",
  emptyText = "Нет сотрудников",
  onClose
}) {
  return <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>{title}</h2>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Закрыть">
            ✕
          </button>
        </div>

        {users.length === 0 ? <p className={styles.empty}>{emptyText}</p> : <ul className={styles.list}>
            {users.map(u => <li key={u.id} className={styles.item}>
                <div className={styles.nameRow}>
                  <span className={styles.username}>{u.fullName || u.username}</span>
                  <span className={`${styles.badge} ${u.active ? styles.badgeActive : styles.badgeInactive}`}>
                    {u.active ? "Активен" : "Неактивен"}
                  </span>
                </div>
                <div className={styles.metaRow}>
                  <span className={styles.meta}>{ROLE_LABELS[u.role] || u.role}</span>
                  {u.checkpointName && <span className={styles.meta}>{u.checkpointName}</span>}
                </div>
              </li>)}
          </ul>}
      </div>
    </div>;
}