import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import IncidentForm from "../../components/IncidentForm/IncidentForm";
import { useIncidentForm } from "../../hooks/useIncidentForm";
import { getIncident, updateIncident, transitionIncident } from "../../api/incidents";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast/Toast";
import Spinner from "../../components/Spinner/Spinner";
import styles from "./Detail.module.css";
function IncidentEditForm({
  incident,
  onSaved,
  onTransition,
  isAdmin,
  isGuard,
  isEmployee,
  backPath
}) {
  const {
    push
  } = useToast();
  const navigate = useNavigate();
  const form = useIncidentForm({
    initialData: incident,
    eventId: incident?.eventId ?? incident?.checkpointId,
    onSubmit: async data => {
      try {
        await updateIncident(incident.id, data);
        push("Критическая ситуация обновлена", "success");
        onSaved();
      } catch (err) {
        const msg = err.response?.data?.error?.message || "Ошибка сохранения";
        push(msg, "error");
        throw err;
      }
    }
  });
  return <>
      <IncidentForm {...form} onSubmit={form.submit} submitLabel="Сохранить" readOnly={!isAdmin} showEventSelect={isAdmin} />
      <div className={styles.transitionActions}>
        {isGuard && incident.state === "В работе" && <button type="button" className={styles.transitionButton} onClick={() => onTransition("close")}>
            Закрыть охранником
          </button>}
        {(isAdmin || isEmployee) && incident.state === "Закрыт охранником" && <button type="button" className={`${styles.transitionButton} ${styles.transitionButtonConfirm}`} onClick={() => onTransition("confirm")}>
            Подтвердить ликвидацию
          </button>}
      </div>
      <button className={styles.backButton} onClick={() => navigate(backPath)}>
        ← Назад
      </button>
    </>;
}
function getIncidentBackPath(incident, backBasePath) {
  if (!incident?.eventId) return backBasePath;
  const separator = backBasePath.includes("?") ? "&" : "?";
  return `${backBasePath}${separator}eventId=${incident.eventId}`;
}
export default function Detail({
  backBasePath = "/"
}) {
  const navigate = useNavigate();
  const {
    id
  } = useParams();
  const {
    isAdmin,
    isGuard,
    isEmployee
  } = useAuth();
  const {
    push
  } = useToast();
  const [incident, setIncident] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);
        const res = await getIncident(id);
        setIncident(res.data.data);
      } catch (err) {
        setLoadError(err.response?.data?.error?.message || "Ошибка загрузки");
        push(err.response?.data?.error?.message || "Ошибка загрузки критической ситуации", "error");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [id, push]);
  async function handleTransition(action) {
    try {
      const res = await transitionIncident(id, action);
      push("Статус реагирования обновлён", "success");
      setIncident(res.data.data);
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка смены статуса", "error");
    }
  }
  if (isLoading) return <Spinner />;
  if (loadError) {
    return <div className={styles.page}>
        <div className={styles.card}>
          <h2 className={styles.title}>Ошибка</h2>
          <p>{loadError}</p>
          <button className={styles.backButton} onClick={() => navigate(backBasePath)}>
            Назад
          </button>
        </div>
      </div>;
  }
  return <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Критическая ситуация #{id}</h1>
          {!isAdmin && <span className={styles.badge}>Только просмотр</span>}
        </div>
        {incident?.createdByName && <p style={{
        color: "#6b7280",
        fontSize: "14px",
        marginBottom: "16px"
      }}>
            Автор: <strong>{incident.createdByName}</strong>
          </p>}
        {incident && <IncidentEditForm key={incident.id} incident={incident} onSaved={() => navigate(getIncidentBackPath(incident, backBasePath))} onTransition={handleTransition} isAdmin={isAdmin} isGuard={isGuard} isEmployee={isEmployee} backPath={getIncidentBackPath(incident, backBasePath)} />}
      </div>
    </div>;
}