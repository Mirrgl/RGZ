import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getEventsList, deleteEvent } from "../../api/events";
import { getUsersByEvent } from "../../api/reference";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast/Toast";
import Spinner from "../../components/Spinner/Spinner";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import UserListOverlay from "../../components/UserListOverlay/UserListOverlay";
import styles from "./Events.module.css";
function formatDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
}
export default function Events() {
  const navigate = useNavigate();
  const {
    isAdmin
  } = useAuth();
  const {
    push
  } = useToast();
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmEvent, setConfirmEvent] = useState(null);
  const [showUsers, setShowUsers] = useState(false);
  const [users, setUsers] = useState([]);
  const [usersEventName, setUsersEventName] = useState("");
  const load = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await getEventsList();
      setEvents(res.data.data || []);
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка загрузки мероприятий", "error");
    } finally {
      setIsLoading(false);
    }
  }, [push]);
  useEffect(() => {
    load();
  }, [load]);
  async function confirmDelete() {
    if (!confirmEvent) return;
    try {
      await deleteEvent(confirmEvent.id);
      push("Мероприятие удалено", "success");
      load();
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка удаления", "error");
    } finally {
      setConfirmEvent(null);
    }
  }
  async function openUsers(eventId, eventName) {
    try {
      const res = await getUsersByEvent(eventId);
      setUsers(res.data.data || []);
      setUsersEventName(eventName);
      setShowUsers(true);
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка загрузки сотрудников", "error");
    }
  }
  if (isLoading) return <Spinner />;
  return <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <span className={styles.subtitle}>Управление объектами</span>
          <h1 className={styles.title}>Мероприятия</h1>
        </div>
        <div className={styles.headerActions}>
          {isAdmin && <button type="button" className={styles.addButton} onClick={() => navigate("/events/new")}>
              + Добавить мероприятие
            </button>}
          <button type="button" className={styles.backButton} onClick={() => navigate("/")}>
            ← Назад
          </button>
        </div>
      </div>

      {confirmEvent && <ConfirmModal title="Удаление мероприятия" message={`Удалить мероприятие «${confirmEvent.name}»?`} onConfirm={confirmDelete} onCancel={() => setConfirmEvent(null)} />}

      {showUsers && <UserListOverlay users={users} title={`Сотрудники: ${usersEventName}`} onClose={() => setShowUsers(false)} />}

      {events.length === 0 ? <p className={styles.empty}>Мероприятий не найдено.</p> : <div className={styles.grid}>
          {events.map(event => <article key={event.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>{event.name}</h2>
              </div>

              <dl className={styles.details}>
                <div>
                  <dt>Объект</dt>
                  <dd>{event.objectName || "—"}</dd>
                </div>
                <div>
                  <dt>Адрес</dt>
                  <dd>{event.objectAddress || "—"}</dd>
                </div>
                <div>
                  <dt>Начало</dt>
                  <dd>{formatDate(event.startDate)}</dd>
                </div>
                <div>
                  <dt>Окончание</dt>
                  <dd>{formatDate(event.endDate)}</dd>
                </div>
                <div>
                  <dt>КПП (всего)</dt>
                  <dd>{event.totalCheckpoints ?? 0}</dd>
                </div>
                <div>
                  <dt>Активных КПП</dt>
                  <dd>{event.activeCheckpoints ?? 0}</dd>
                </div>
                <div>
                  <dt>Инцидентов</dt>
                  <dd>{event.totalIncidents ?? 0}</dd>
                </div>
              </dl>

              <div className={styles.cardActions}>
                <button type="button" className={styles.actionBtn} onClick={() => navigate(`/checkpoints?eventId=${event.id}`)}>
                  КПП
                </button>
                <button type="button" className={styles.actionBtn} onClick={() => openUsers(event.id, event.name)}>
                  Все сотрудники
                </button>
                {isAdmin && <>
                    <button type="button" className={styles.actionBtn} onClick={() => navigate(`/events/${event.id}/edit`)}>
                      Редактировать
                    </button>
                    <button type="button" className={styles.deleteBtn} onClick={() => setConfirmEvent(event)}>
                      Удалить
                    </button>
                  </>}
              </div>
            </article>)}
        </div>}
    </div>;
}