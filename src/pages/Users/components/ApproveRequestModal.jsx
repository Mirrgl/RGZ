import styles from "./ApproveRequestModal.module.css";
function RoleFields({
  form,
  setForm,
  events,
  checkpointsByEvent
}) {
  if (form.role === "ГБР") {
    return <div className={styles.field}>
        <label className={styles.label} htmlFor="approve-event">Мероприятие</label>
        <select id="approve-event" className={styles.controlSelect} value={form.eventId} onChange={event => setForm(prev => ({
        ...prev,
        eventId: event.target.value
      }))}>
          <option value="" disabled>— Выберите —</option>
          {events.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>;
  }
  const checkpoints = checkpointsByEvent.get(String(form.eventId ?? "")) || [];
  return <>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="approve-employee-event">Мероприятие</label>
        <select id="approve-employee-event" className={styles.controlSelect} value={form.eventId} onChange={event => setForm(prev => ({
        ...prev,
        eventId: event.target.value,
        checkpointId: ""
      }))}>
          <option value="" disabled>— Выберите —</option>
          {events.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor="approve-checkpoint">КПП</label>
        <select id="approve-checkpoint" className={styles.controlSelect} value={form.checkpointId} disabled={!form.eventId} onChange={event => setForm(prev => ({
        ...prev,
        checkpointId: event.target.value
      }))}>
          <option value="" disabled>— Выберите —</option>
          {checkpoints.map(checkpoint => <option key={checkpoint.id} value={checkpoint.id}>{checkpoint.name}</option>)}
        </select>
      </div>
    </>;
}
export default function ApproveRequestModal({
  request,
  form,
  setForm,
  events,
  checkpointsByEvent,
  onApprove,
  onCancel
}) {
  if (!request) return null;
  return <div className={styles.backdrop} onClick={onCancel}>
      <div className={styles.approveModal} onClick={event => event.stopPropagation()}>
        <h3 className={styles.modalTitle}>Одобрение заявки</h3>
        <p className={styles.modalInfo}>{request.full_name} ({request.username})</p>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="approve-role">Роль</label>
          <select id="approve-role" className={styles.controlSelect} value={form.role} onChange={event => setForm(prev => ({
          ...prev,
          role: event.target.value,
          eventId: "",
          checkpointId: ""
        }))}>
            <option value="Охрана">Охрана</option>
            <option value="ГБР">ГБР</option>
          </select>
        </div>

        <RoleFields form={form} setForm={setForm} events={events} checkpointsByEvent={checkpointsByEvent} />

        <div className={styles.modalActions}>
          <button type="button" className={styles.cancelBtn} onClick={onCancel}>Отмена</button>
          <button type="button" className={styles.confirmBtn} onClick={() => onApprove(request)}>
            Одобрить
          </button>
        </div>
      </div>
    </div>;
}