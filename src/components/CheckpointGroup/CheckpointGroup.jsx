import { useState, useMemo } from "react";
import IncidentCard from "../IncidentCard/IncidentCard";
import styles from "../../pages/Home/Home.module.css";
const PER_GROUP = 3;
export default function CheckpointGroup({
  name,
  incidents,
  isEmergency,
  onEdit,
  onDelete,
  onTransition,
  canEdit,
  canTake,
  canClose,
  canConfirm
}) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(incidents.length / PER_GROUP));
  const visible = useMemo(() => incidents.slice((page - 1) * PER_GROUP, page * PER_GROUP), [incidents, page]);
  const hasLeft = page > 1;
  const hasRight = page < totalPages;
  return <div className={`${styles.groupWrapper} ${isEmergency ? styles.groupEmergency : ""}`}>
      {name && <div className={styles.groupDivider}>
          <span className={styles.groupName}>{name}</span>
        </div>}
      <div className={styles.groupContent}>
        <button type="button" className={`${styles.arrow} ${!hasLeft ? styles.arrowDisabled : ""}`} onClick={() => setPage(p => Math.max(1, p - 1))} disabled={!hasLeft}>
          ◀
        </button>
        <div className={styles.groupCards}>
          {visible.map(inc => <IncidentCard key={inc.id} {...inc} onEdit={() => onEdit(inc.id)} onDelete={onDelete} onTransition={onTransition} canEdit={canEdit} canTake={canTake} canClose={canClose} canConfirm={canConfirm} />)}
        </div>
        <button type="button" className={`${styles.arrow} ${!hasRight ? styles.arrowDisabled : ""}`} onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={!hasRight}>
          ▶
        </button>
      </div>
    </div>;
}