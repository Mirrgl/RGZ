import { useState } from "react";
import { ROLE_LABELS, USER_ROLES } from "../../../constants/roles";
import styles from "../Users.module.css";
function ScopeLine({
  label,
  value
}) {
  return <div className={styles.scopeLine}>
      <span className={styles.scopeLabel}>{label}</span>
      <span className={styles.scopeValue}>{value || "—"}</span>
    </div>;
}
function UserScope({
  user
}) {
  if (user.role === "admin") {
    return <span className={styles.scopeLabel}>Полный доступ</span>;
  }
  if (user.role === "ГБР") {
    return <ScopeLine label="Мероприятие" value={user.eventName} />;
  }
  return <>
      <ScopeLine label="Мероприятие" value={user.eventName} />
      <ScopeLine label="КПП" value={user.checkpointName} />
    </>;
}
function EventSelect({
  user,
  events,
  onChange
}) {
  if (user.role === "admin") return null;
  return <select className={styles.controlSelect} value={user.eventId || ""} onChange={event => onChange(user, event.target.value)} title="Мероприятие">
      <option value="" disabled>— Мероприятие —</option>
      {events.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>;
}
function CheckpointSelect({
  user,
  checkpointsByEvent,
  onChange
}) {
  if (user.role !== "Охрана") return null;
  const checkpoints = checkpointsByEvent.get(String(user.eventId ?? "")) || [];
  return <select className={styles.controlSelect} value={user.checkpointId || ""} disabled={!user.eventId} onChange={event => onChange(user, event.target.value)} title="КПП">
      <option value="" disabled>— КПП —</option>
      {checkpoints.map(checkpoint => <option key={checkpoint.id} value={checkpoint.id}>{checkpoint.name}</option>)}
    </select>;
}
function RoleBadge({
  role
}) {
  return <span className={styles.infoLabel}>{ROLE_LABELS[role] || role}</span>;
}
function UserRow({
  user,
  currentUserId,
  events,
  checkpointsByEvent,
  actions
}) {
  const isSelf = user.id === currentUserId;
  const [isEditing, setIsEditing] = useState(false);
  return <tr className={`${styles.userRow} ${isSelf ? styles.selfRow : ""}`}>
      <td className={styles.userId}>{user.id}</td>
      <td className={styles.userMain}>
        <div className={styles.userFullName}>{user.fullName || user.username}</div>
        <div className={styles.userMeta}>{user.username} · {user.email}</div>
      </td>
      <td className={styles.userScope}>
        <div className={styles.scopeBlock}>
          <UserScope user={user} />
        </div>
      </td>
      <td className={styles.userControls}>
        <div className={styles.controlsBlock}>
          {isEditing && !isSelf ? <div className={styles.editControls}>
              <select className={styles.controlSelect} value={user.role} onChange={event => actions.onRoleChange(user, event.target.value)} title="Роль">
                {USER_ROLES.map(role => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}
              </select>
              <EventSelect user={user} events={events} onChange={actions.onEventChange} />
              <CheckpointSelect user={user} checkpointsByEvent={checkpointsByEvent} onChange={actions.onCheckpointChange} />
              <button type="button" className={styles.editBtn} onClick={() => setIsEditing(false)}>
                Готово
              </button>
            </div> : <div className={styles.actionRow}>
              <RoleBadge role={user.role} />
              {!isSelf && <button type="button" className={styles.editBtn} onClick={() => setIsEditing(true)}>
                  Изменить
                </button>}
            </div>}
          <div className={styles.actionRow}>
            <label className={styles.toggle} title="Активен">
              <input type="checkbox" checked={user.active !== false} disabled={isSelf} onChange={event => actions.onActiveChange(user, event.target.checked)} />
              <span>Активен</span>
            </label>
            {!isSelf && <button type="button" className={styles.deleteBtn} onClick={() => actions.onDelete(user)} title="Удалить">
                Удалить
              </button>}
          </div>
        </div>
      </td>
    </tr>;
}
export default function UsersSection({
  users,
  currentUserId,
  events,
  checkpointsByEvent,
  actions
}) {
  return <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Пользователи</h2>
      <div className={styles.userTableWrap}>
        <table className={styles.userList}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Пользователь</th>
              <th>Доступ</th>
              <th>Управление</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? <tr>
                <td className={styles.emptyCell} colSpan="4">Пользователи не найдены</td>
              </tr> : users.map(user => <UserRow key={user.id} user={user} currentUserId={currentUserId} events={events} checkpointsByEvent={checkpointsByEvent} actions={actions} />)}
          </tbody>
        </table>
      </div>
    </section>;
}