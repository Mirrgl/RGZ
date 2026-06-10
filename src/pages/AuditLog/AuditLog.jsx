import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuditLog } from "../../api/audit";
import { useToast } from "../../components/Toast/Toast";
import Spinner from "../../components/Spinner/Spinner";
import { formatDate } from "../../utils/dateUtils";
import styles from "./AuditLog.module.css";
export default function AuditLog() {
  const navigate = useNavigate();
  const {
    push
  } = useToast();
  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    async function load() {
      try {
        const res = await getAuditLog();
        setRows(res.data.data);
      } catch (err) {
        push(err.response?.data?.error?.message || "Ошибка загрузки журнала", "error");
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [push]);
  if (isLoading) return <Spinner />;
  return <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Журнал действий</h1>
          <button className={styles.backButton} onClick={() => navigate(-1)}>← Назад</button>
        </div>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Дата</th>
                <th>Пользователь</th>
                <th>КПП</th>
                <th>Инцидент</th>
                <th>Действие</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(row => <tr key={row.id}>
                  <td>{formatDate(row.datetime)}</td>
                  <td>{row.username || "—"}</td>
                  <td>{row.checkpointName || "—"}</td>
                  <td>{row.incidentId ? `#${row.incidentId}` : "—"}</td>
                  <td>{row.action}</td>
                </tr>)}
              {rows.length === 0 && <tr><td colSpan="5" className={styles.empty}>Действий пока нет</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>;
}