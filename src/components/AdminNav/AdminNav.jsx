import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "./AdminNav.module.css";
const links = [["/incidents", "Инциденты"], ["/events", "Мероприятия"], ["/checkpoints", "КПП"], ["/users", "Пользователи"], ["/audit-log", "Журнал"]];
export default function AdminNav() {
  const navigate = useNavigate();
  const {
    logout,
    user
  } = useAuth();
  async function handleLogout() {
    await logout();
    navigate("/login", {
      replace: true
    });
  }
  return <header className={styles.nav}>
      <div className={styles.brand}>
        <span className={styles.subtitle}>Администрирование</span>
        <strong>Мониторинг КПП</strong>
      </div>
      <nav className={styles.links}>
        {links.map(([to, label]) => <NavLink key={to} to={to} className={({
        isActive
      }) => `${styles.link} ${isActive ? styles.active : ""}`}>
            {label}
          </NavLink>)}
      </nav>
      <div className={styles.userBlock}>
        {user && <span className={styles.user}>{user.fullName || user.username}</span>}
        <button type="button" className={styles.logout} onClick={handleLogout}>Выйти</button>
      </div>
    </header>;
}