import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { getCheckpoint, createCheckpoint, updateCheckpoint } from "../../api/checkpoints";
import { getEventsList } from "../../api/events";
import { useToast } from "../../components/Toast/Toast";
import Spinner from "../../components/Spinner/Spinner";
import styles from "./CheckpointForm.module.css";
const STATUSES = [{
  value: "active",
  label: "Работает"
}, {
  value: "inactive",
  label: "Отключён"
}, {
  value: "emergency",
  label: "Критическая ситуация"
}];
export default function CheckpointForm() {
  const {
    id
  } = useParams();
  const [searchParams] = useSearchParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const {
    push
  } = useToast();
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const {
    register,
    handleSubmit,
    reset,
    formState: {
      errors,
      isSubmitting
    }
  } = useForm({
    mode: "onBlur"
  });
  useEffect(() => {
    async function init() {
      try {
        const [evtRes, cpRes] = await Promise.all([getEventsList(), isEdit ? getCheckpoint(id) : Promise.resolve(null)]);
        setEvents(evtRes.data.data || []);
        if (isEdit && cpRes) {
          const cp = cpRes.data.data;
          reset({
            name: cp.name || "",
            type: cp.type || "",
            status: cp.status || "active",
            checkpointLocation: cp.checkpointLocation || cp.location || "",
            eventId: cp.eventId ?? ""
          });
        } else {
          const preselected = searchParams.get("eventId") || "";
          reset({
            status: "active",
            eventId: preselected
          });
        }
      } catch (err) {
        push(err.response?.data?.error?.message || "Ошибка загрузки", "error");
        navigate("/checkpoints");
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, [id, isEdit, reset, push, navigate, searchParams]);
  async function onSubmit(data) {
    const payload = {
      name: data.name.trim(),
      type: data.type || null,
      status: data.status || "active",
      checkpointLocation: data.checkpointLocation || null,
      eventId: data.eventId ? Number(data.eventId) : null
    };
    try {
      if (isEdit) {
        await updateCheckpoint(id, payload);
        push("КПП обновлён", "success");
      } else {
        await createCheckpoint(payload);
        push("КПП создан", "success");
      }
      const backUrl = payload.eventId ? `/checkpoints?eventId=${payload.eventId}` : "/checkpoints";
      navigate(backUrl);
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка сохранения", "error");
    }
  }
  if (isLoading) return <Spinner />;
  return <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>{isEdit ? "Редактировать КПП" : "Новый КПП"}</h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="name">
              Название <span className={styles.required}>*</span>
            </label>
            <input id="name" type="text" className={`${styles.input} ${errors.name != null ? styles.inputError : ""}`} aria-invalid={errors.name != null ? "true" : "false"} aria-errormessage="cp-name-error" {...register("name", {
            required: "Обязательное поле",
            maxLength: {
              value: 150,
              message: "Максимум 150 символов"
            }
          })} />
            {errors.name != null && <span id="cp-name-error" className={styles.error} role="alert">
                {errors.name.message}
              </span>}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="eventId">
              Мероприятие {!isEdit && <span className={styles.required}>*</span>}
            </label>
            <select id="eventId" className={`${styles.input} ${errors.eventId != null ? styles.inputError : ""}`} disabled={isEdit} aria-invalid={errors.eventId != null ? "true" : "false"} {...register("eventId", {
            validate: v => isEdit || v && v !== "" || "Выберите мероприятие"
          })}>
              <option value="">— Выберите мероприятие —</option>
              {events.map(evt => <option key={evt.id} value={evt.id}>{evt.name}</option>)}
            </select>
            {errors.eventId != null && <span className={styles.error} role="alert">{errors.eventId.message}</span>}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="type">Тип</label>
              <input id="type" type="text" className={styles.input} placeholder="Пешеходный КПП" {...register("type", {
              maxLength: {
                value: 100,
                message: "Максимум 100 символов"
              }
            })} />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="status">Статус</label>
              <select id="status" className={styles.input} {...register("status")}>
                {STATUSES.map(({
                value,
                label
              }) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="checkpointLocation">Местоположение</label>
            <input id="checkpointLocation" type="text" className={styles.input} placeholder="Главный вход" {...register("checkpointLocation", {
            maxLength: {
              value: 500,
              message: "Максимум 500 символов"
            }
          })} />
          </div>

          <div className={styles.actions}>
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? "Сохранение…" : isEdit ? "Сохранить изменения" : "Создать КПП"}
            </button>
            <button type="button" className={styles.cancelBtn} onClick={() => navigate(-1)}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>;
}