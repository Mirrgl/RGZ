import { useCallback, useEffect, useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getCheckpoints, updateCheckpointStatus, deleteCheckpoint } from "../../api/checkpoints";
import { getEmployees } from "../../api/reference";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast/Toast";
import Spinner from "../../components/Spinner/Spinner";
import GuardListOverlay from "../../components/GuardListOverlay/GuardListOverlay";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import styles from "./Checkpoints.module.css";
const STATUS_LABELS = {
  active: "Работает",
  inactive: "Отключён",
  emergency: "Критическая ситуация"
};
export default function Checkpoints() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get("eventId");
  const {
    isAdmin
  } = useAuth();
  const {
    push
  } = useToast();
  const [checkpoints, setCheckpoints] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [eventName, setEventName] = useState(null);
  const [showEmployees, setShowEmployees] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [confirmCheckpoint, setConfirmCheckpoint] = useState(null);
  const load = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await getCheckpoints(eventId);
      const rows = res.data.data || [];
      setCheckpoints(rows);
      if (eventId && rows.length > 0) {
        setEventName(rows[0].eventName || null);
      }
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка загрузки КПП", "error");
    } finally {
      setIsLoading(false);
    }
  }, [push, eventId]);
  useEffect(() => {
    load();
  }, [load]);
  async function setStatus(id, status) {
    try {
      await updateCheckpointStatus(id, status);
      push("Статус КПП обновлён", "success");
      load();
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка изменения статуса", "error");
    }
  }
  async function confirmDelete() {
    if (!confirmCheckpoint) return;
    try {
      await deleteCheckpoint(confirmCheckpoint.id);
      push("КПП удалён", "success");
      load();
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка удаления", "error");
    } finally {
      setConfirmCheckpoint(null);
    }
  }
  async function openEmployees(checkpointId) {
    setShowEmployees(true);
    try {
      const res = await getEmployees(checkpointId);
      setEmployees(res.data.data || []);
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка загрузки сотрудников", "error");
      setShowEmployees(false);
    }
  }
  const groupedCheckpoints = useMemo(() => {
    const groups = {};
    checkpoints.forEach(cp => {
      const key = cp.eventId ?? "unknown";
      if (!groups[key]) {
        groups[key] = {
          name: cp.eventName || "Без мероприятия",
          checkpoints: []
        };
      }
      groups[key].checkpoints.push(cp);
    });
    return Object.values(groups).sort((a, b) => a.name.localeCompare(b.name));
  }, [checkpoints]);
  if (isLoading) return <Spinner />;
  return <div className={styles.page}>
      <div className={styles.header}>
        <div>
          {eventName && <span className={styles.subtitle}>{eventName}</span>}
          {!eventName && <span className={styles.subtitle}>Мониторинг объектов</span>}
          <h1 className={styles.title}>КПП</h1>
        </div>
        <div className={styles.headerActions}>
          {isAdmin && <button type="button" className={styles.addButton} onClick={() => navigate(eventId ? `/checkpoints/new?eventId=${eventId}` : "/checkpoints/new")}>
              + Добавить КПП
            </button>}
          <button className={styles.backButton} onClick={() => navigate(eventId ? `/?eventId=${eventId}` : "/")}>← Назад</button>
        </div>
      </div>

      {showEmployees && <GuardListOverlay guards={employees} title="Сотрудники" emptyText="Нет назначенных сотрудников" eventName={eventName || undefined} onClose={() => setShowEmployees(false)} />}

      {confirmCheckpoint && <ConfirmModal title="Удаление КПП" message={`Удалить КПП «${confirmCheckpoint.name}»?`} onConfirm={confirmDelete} onCancel={() => setConfirmCheckpoint(null)} />}

      {groupedCheckpoints.map(group => <div key={group.name} className={styles.eventGroup}>
          <div className={styles.eventDivider}>
            <span className={styles.eventName}>{group.name}</span>
          </div>
          <div className={styles.grid}>
            {group.checkpoints.map(checkpoint => <article key={checkpoint.id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <div>
                    <h2 className={styles.cardTitle}>{checkpoint.name}</h2>
                    <p className={styles.meta}>{checkpoint.objectName || "Объект не указан"}</p>
                  </div>
                  <span className={`${styles.status} ${styles[`status_${checkpoint.status}`] || ""}`}>
                    {STATUS_LABELS[checkpoint.status] || checkpoint.status}
                  </span>
                </div>

                <dl className={styles.details}>
                  <div><dt>Адрес / зона</dt><dd>{checkpoint.checkpointLocation || checkpoint.location || "—"}</dd></div>
                  <div><dt>Тип</dt><dd>{checkpoint.type || "—"}</dd></div>
                  <div><dt>На посту</dt><dd>{checkpoint.guardsCount ?? 0}</dd></div>
                  <div><dt>Активные ситуации</dt><dd>{checkpoint.activeIncidentsCount ?? 0}</dd></div>
                </dl>

                <button type="button" className={styles.guardsBtn} onClick={() => openEmployees(checkpoint.id)}>
                  Список охранников
                </button>

                {isAdmin && <div className={styles.adminActions}>
                    <button type="button" className={styles.editBtn} onClick={() => navigate(`/checkpoints/${checkpoint.id}/edit`)}>
                      Редактировать
                    </button>
                    <button type="button" className={styles.deleteBtn} onClick={() => setConfirmCheckpoint(checkpoint)}>
                      Удалить
                    </button>
                  </div>}

                {isAdmin && <div className={styles.segmented}>
                    {[{
              value: "active",
              label: "Включить"
            }, {
              value: "inactive",
              label: "Выключить"
            }, {
              value: "emergency",
              label: "Критическая ситуация"
            }].map(({
              value,
              label
            }) => <button key={value} type="button" className={`${styles.segmentedBtn} ${checkpoint.status === value ? styles[`segmentedActive_${value}`] : styles.segmentedInactive}`} onClick={() => checkpoint.status !== value && setStatus(checkpoint.id, value)}>
                        {label}
                      </button>)}
                  </div>}
              </article>)}
          </div>
        </div>)}
    </div>;
}