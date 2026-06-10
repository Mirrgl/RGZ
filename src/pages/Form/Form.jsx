import { useNavigate, useSearchParams } from "react-router-dom";
import IncidentForm from "../../components/IncidentForm/IncidentForm";
import { useIncidentForm } from "../../hooks/useIncidentForm";
import { createIncident } from "../../api/incidents";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../components/Toast/Toast";
import styles from "./Form.module.css";
function getBackPath(eventId, backBasePath) {
  if (!eventId) return backBasePath;
  const separator = backBasePath.includes("?") ? "&" : "?";
  return `${backBasePath}${separator}eventId=${eventId}`;
}
export default function Form({
  backBasePath = "/"
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get("eventId");
  const {
    isAdmin,
    isEmployee
  } = useAuth();
  const {
    push
  } = useToast();
  const form = useIncidentForm({
    initialData: null,
    isCreate: true,
    eventId,
    onSubmit: async data => {
      try {
        await createIncident(data);
        push("Критическая ситуация создана", "success");
        navigate(getBackPath(eventId, backBasePath));
      } catch (err) {
        const msg = err.response?.data?.error?.message || "Ошибка создания";
        push(msg, "error");
        throw err;
      }
    }
  });
  if (!isAdmin && !isEmployee) {
    return <div className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.title}>Доступ запрещён</h1>
          <p>Создание критических ситуаций доступно только администраторам и сотрудникам.</p>
          <button className={styles.backButton} onClick={() => navigate(backBasePath)}>
            Назад
          </button>
        </div>
      </div>;
  }
  return <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Новая критическая ситуация</h1>
        <IncidentForm {...form} onSubmit={form.submit} submitLabel="Сообщить" showEventSelect={isAdmin} isCreate />
        <button className={styles.backButton} onClick={() => navigate(getBackPath(eventId, backBasePath))}>
          ← Назад
        </button>
      </div>
    </div>;
}