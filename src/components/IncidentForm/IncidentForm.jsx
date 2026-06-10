import styles from "./IncidentForm.module.css";
export default function IncidentForm({
  register,
  errors,
  isSubmitting,
  checkpoints = [],
  states,
  threatLevels,
  onSubmit,
  submitLabel = "Сохранить",
  readOnly = false,
  showEventSelect = true,
  isCreate = false,
  ready = true
}) {
  const selectedCheckpoint = checkpoints.length === 1 ? checkpoints[0] : null;
  if (!ready) {
    return <p className={styles.label}>Загрузка справочников…</p>;
  }
  return <form className={styles.form} onSubmit={onSubmit}>
      <div className={styles.grid}>
        {showEventSelect ? <div className={styles.field}>
            <label className={styles.label}>КПП *</label>
            <select className={styles.select} disabled={readOnly} {...register("checkpointId", {
          required: "Выберите КПП"
        })}>
              <option value="">— Выберите —</option>
              {checkpoints.map(c => <option key={c.id} value={c.id}>
                  {c.objectName ? `${c.objectName}: ${c.name}` : c.name}
                  {c.status === "inactive" ? " (отключён)" : ""}
                </option>)}
            </select>
            {errors.checkpointId && <span className={styles.error}>{errors.checkpointId.message}</span>}
          </div> : <div className={styles.field}>
            <input type="hidden" {...register("checkpointId")} />
            <input type="hidden" {...register("eventId")} />
            <label className={styles.label}>КПП</label>
            <div className={styles.readOnlyValue}>{selectedCheckpoint?.name || "Назначается автоматически"}</div>
          </div>}

        {!isCreate && <div className={styles.field}>
            <label className={styles.label}>Дата и время *</label>
            <div className={styles.datetimeRow}>
              <input type="date" className={styles.input} disabled={readOnly} {...register("date", {
            required: "Укажите дату"
          })} />
              <input type="time" className={styles.input} disabled={readOnly} {...register("time", {
            required: "Укажите время"
          })} />
            </div>
            {(errors.date || errors.time) && <span className={styles.error}>{errors.date?.message || errors.time?.message}</span>}
          </div>}

        <div className={styles.field}>
          <label className={styles.label}>Тип ситуации *</label>
          <input type="text" className={styles.input} placeholder="Например, Несанкционированный проход" disabled={readOnly} {...register("type", {
          required: "Укажите тип ситуации"
        })} />
          {errors.type && <span className={styles.error}>{errors.type.message}</span>}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Уровень опасности *</label>
          <select className={styles.select} disabled={readOnly} {...register("threatLevel", {
          required: "Выберите уровень опасности"
        })}>
            <option value="">— Выберите —</option>
            {threatLevels.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          {errors.threatLevel && <span className={styles.error}>{errors.threatLevel.message}</span>}
        </div>

        {!isCreate && <div className={styles.field}>
            <label className={styles.label}>Статус реагирования</label>
            <select className={styles.select} disabled={readOnly} {...register("state")}>
              <option value="">— Не указан —</option>
              {states.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>}
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Описание</label>
        <textarea className={styles.textarea} rows={5} placeholder="Подробное описание критической ситуации..." disabled={readOnly} {...register("description")} />
      </div>

      {!readOnly && <button type="submit" className={styles.button} disabled={isSubmitting}>
          {isSubmitting ? "Сохранение..." : submitLabel}
        </button>}
    </form>;
}