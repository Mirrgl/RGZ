import styles from "../Users.module.css";
export default function RequestsSection({
  requests,
  onApprove,
  onReject
}) {
  if (!requests.length) return null;
  return <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Заявки на регистрацию</h2>
      <div className={styles.requestList}>
        {requests.map(request => <div key={request.id} className={styles.requestRow}>
            <div className={styles.requestInfo}>
              <span className={styles.requestId}>#{request.id}</span>
              <span className={styles.requestName}>{request.full_name}</span>
              <span className={styles.requestMeta}>{request.username} · {request.email}</span>
            </div>
            <div className={styles.requestActions}>
              <button type="button" className={styles.approveBtn} onClick={() => onApprove(request)}>
                Одобрить
              </button>
              <button type="button" className={styles.rejectBtn} onClick={() => onReject(request)}>
                Отклонить
              </button>
            </div>
          </div>)}
      </div>
    </section>;
}