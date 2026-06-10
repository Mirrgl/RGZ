import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { getEvent, createEvent, updateEvent } from "../../api/events";
import { getObjects } from "../../api/reference";
import { useToast } from "../../components/Toast/Toast";
import Spinner from "../../components/Spinner/Spinner";
import styles from "./EventForm.module.css";
export default function EventForm() {
  const {
    id
  } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const {
    push
  } = useToast();
  const [objects, setObjects] = useState([]);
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
        const [objRes, evtRes] = await Promise.all([getObjects(), isEdit ? getEvent(id) : Promise.resolve(null)]);
        setObjects(objRes.data.data || []);
        if (isEdit && evtRes) {
          const e = evtRes.data.data;
          reset({
            name: e.name || "",
            startDate: e.startDate ? e.startDate.slice(0, 16) : "",
            endDate: e.endDate ? e.endDate.slice(0, 16) : "",
            objectId: e.objectId ?? ""
          });
        }
      } catch (err) {
        push(err.response?.data?.error?.message || "Ошибка загрузки", "error");
        navigate("/events");
      } finally {
        setIsLoading(false);
      }
    }
    init();
  }, [id, isEdit, reset, push, navigate]);
  async function onSubmit(data) {
    const payload = {
      name: data.name.trim(),
      startDate: data.startDate || null,
      endDate: data.endDate || null,
      objectId: data.objectId ? Number(data.objectId) : null
    };
    try {
      if (isEdit) {
        await updateEvent(id, payload);
        push("Мероприятие обновлено", "success");
      } else {
        await createEvent(payload);
        push("Мероприятие создано", "success");
      }
      navigate("/events");
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка сохранения", "error");
    }
  }
  if (isLoading) return <Spinner />;
  return <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>
          {isEdit ? "Редактировать мероприятие" : "Новое мероприятие"}
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="name">
              Название <span className={styles.required}>*</span>
            </label>
            <input id="name" type="text" className={`${styles.input} ${errors.name != null ? styles.inputError : ""}`} aria-invalid={errors.name != null ? "true" : "false"} aria-errormessage="name-error" {...register("name", {
            required: "Обязательное поле",
            maxLength: {
              value: 150,
              message: "Максимум 150 символов"
            }
          })} />
            {errors.name != null && <span id="name-error" className={styles.error} role="alert">
                {errors.name.message}
              </span>}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="startDate">Дата начала</label>
              <input id="startDate" type="datetime-local" className={styles.input} {...register("startDate")} />
            </div>
            <div className={styles.field}>
              <label className={styles.label} htmlFor="endDate">Дата окончания</label>
              <input id="endDate" type="datetime-local" className={styles.input} {...register("endDate")} />
            </div>
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="objectId">Объект</label>
            <select id="objectId" className={styles.input} {...register("objectId")}>
              <option value="">— Не выбрано —</option>
              {objects.map(obj => <option key={obj.id} value={obj.id}>{obj.name}</option>)}
            </select>
          </div>

          <div className={styles.actions}>
            <button type="submit" className={styles.submitBtn} disabled={isSubmitting}>
              {isSubmitting ? "Сохранение…" : isEdit ? "Сохранить изменения" : "Создать мероприятие"}
            </button>
            <button type="button" className={styles.cancelBtn} onClick={() => navigate("/events")}>
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>;
}