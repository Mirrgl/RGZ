import styles from "../../pages/Home/Home.module.css";
export default function HomeHeader({
  user,
  selectedEvent,
  isAdmin,
  isEmployee,
  onLogout,
  navigate,
  showAdminLinks = false
}) {
  const canCreateIncident = isAdmin || isEmployee;
  return <div className={styles.homeHeader}>
      <div className={styles.homeTitleBlock}>
        <span className={styles.homeSubtitle}>{selectedEvent?.name ?? ""}</span>
        <h1 className={styles.homeTitle}>Критические ситуации</h1>
        {user && <span style={{
        fontSize: "14px",
        color: "#6b7280",
        marginTop: "4px"
      }}>
            Вы вошли как <strong>{user.fullName || user.username}</strong> ({user.role})
          </span>}
      </div>
      <div className={styles.headerActions}>
        {canCreateIncident && <button type="button" className={styles.addCheckpointButton} onClick={() => navigate(selectedEvent ? `/incidents/new?eventId=${selectedEvent.id}` : "/incidents/new")}>
            + Сообщить о ситуации
          </button>}
        {showAdminLinks && isAdmin && <button type="button" className={styles.usersButton} onClick={() => navigate(selectedEvent ? `/checkpoints?eventId=${selectedEvent.id}` : "/checkpoints")}>КПП</button>}
        {showAdminLinks && isAdmin && <button type="button" className={styles.usersButton} onClick={() => navigate("/events")}>Мероприятия</button>}
        {showAdminLinks && isAdmin && <button type="button" className={styles.usersButton} onClick={() => navigate("/users")}>Пользователи</button>}
        {showAdminLinks && <button type="button" className={styles.usersButton} onClick={() => navigate("/audit-log")}>Журнал</button>}
        <button type="button" className={styles.logoutButton} onClick={onLogout}>Выйти</button>
      </div>
    </div>;
}