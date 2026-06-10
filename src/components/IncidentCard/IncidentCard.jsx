import styles from "./IncidentCard.module.css";
import pencilIcon from "../../images/pencil.png";
import trashIcon from "../../images/trash.png";
import { formatDate } from "../../utils/dateUtils";
function stateClass(state) {
  if (state === "Ликвидирован") return styles.stateResolved;
  if (state === "В работе") return styles.stateInProgress;
  if (state === "Закрыт охранником") return styles.stateClosed;
  if (state === "Новый") return styles.stateNew;
  return styles.stateDefault;
}
export default function IncidentCard({
  id,
  type,
  eventName,
  checkpointName,
  objectName,
  datetime,
  threatLevel,
  state,
  description,
  createdByName,
  onEdit,
  onDelete,
  onTransition,
  canEdit,
  canTake,
  canClose,
  canConfirm
}) {
  const hasActions = canEdit || canTake || canClose || canConfirm;
  const displayCheckpoint = checkpointName || eventName;
  return <div className={styles.card}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h2 className={styles.title}>{type || "Критическая ситуация"}</h2>
          <div className={`${styles.status} ${stateClass(state)}`}>
            {state || "Неизвестно"}
          </div>
        </div>
        {objectName && <p className={styles.text}>
            Объект: <span className={styles.value}>{objectName}</span>
          </p>}
        <p className={styles.text}>
          КПП: <span className={styles.value}>{displayCheckpoint}</span>
        </p>
        <p className={styles.text}>
          Дата: <span className={styles.value}>{formatDate(datetime)}</span>
        </p>
        <p className={styles.text}>
          Уровень опасности: <span className={styles.value}>{threatLevel || "—"}</span>
        </p>
        {createdByName && <p className={styles.text}>
            Автор: <span className={styles.value}>{createdByName}</span>
          </p>}
        {description && <p className={styles.description}>{description}</p>}
      </div>

      {hasActions && <div className={styles.actions}>
          {canTake && state === "Новый" && <button type="button" className={`${styles.transitionButton} ${styles.transitionButtonTake}`} onClick={() => onTransition(id, "take")}>
              Взять в работу
            </button>}
          {canClose && state === "В работе" && <button type="button" className={`${styles.transitionButton} ${styles.transitionButtonClose}`} onClick={() => onTransition(id, "close")}>
              Закрыть охранником
            </button>}
          {canConfirm && state === "Закрыт охранником" && <button type="button" className={`${styles.transitionButton} ${styles.transitionButtonConfirm}`} onClick={() => onTransition(id, "confirm")}>
              Подтвердить ликвидацию
            </button>}
          {canEdit && <>
              <button type="button" className={styles.iconButton} aria-label="Редактировать" onClick={() => onEdit(id)}>
                <img src={pencilIcon} alt="" className={styles.icon} />
              </button>
              <button type="button" className={styles.iconButton} aria-label="Удалить" onClick={() => onDelete(id)}>
                <img src={trashIcon} alt="" className={styles.icon} />
              </button>
            </>}
        </div>}
    </div>;
}