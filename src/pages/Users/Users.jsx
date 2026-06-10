import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import Spinner from "../../components/Spinner/Spinner";
import { useAuth } from "../../context/AuthContext";
import ApproveRequestModal from "./components/ApproveRequestModal";
import RequestsSection from "./components/RequestsSection";
import UsersSection from "./components/UsersSection";
import styles from "./Users.module.css";
import { useUsersAdmin } from "./useUsersAdmin";
export default function Users() {
  const navigate = useNavigate();
  const {
    isAdmin,
    user
  } = useAuth();
  const admin = useUsersAdmin({
    enabled: isAdmin
  });
  const userActions = useMemo(() => ({
    onRoleChange: admin.changeRole,
    onEventChange: admin.changeEvent,
    onCheckpointChange: admin.changeCheckpoint,
    onActiveChange: admin.changeActive,
    onDelete: admin.setConfirmDelete
  }), [admin.changeRole, admin.changeEvent, admin.changeCheckpoint, admin.changeActive, admin.setConfirmDelete]);
  if (!isAdmin) {
    return <div className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.title}>Доступ запрещён</h1>
          <p>Управление пользователями доступно только администраторам.</p>
          <button type="button" className={styles.backButton} onClick={() => navigate(-1)}>← Назад</button>
        </div>
      </div>;
  }
  if (admin.isLoading) return <Spinner />;
  return <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Пользователи</h1>
          <button type="button" className={styles.backButton} onClick={() => navigate(-1)}>← Назад</button>
        </div>

        <RequestsSection requests={admin.requests} onApprove={admin.startApprove} onReject={admin.setConfirmReject} />

        <UsersSection users={admin.users} currentUserId={user?.id} events={admin.events} checkpointsByEvent={admin.checkpointsByEvent} actions={userActions} />
      </div>

      {admin.confirmReject && <ConfirmModal title="Отклонение заявки" message={`Отклонить заявку ${admin.confirmReject.full_name}?`} confirmLabel="Отклонить" onConfirm={() => admin.reject(admin.confirmReject)} onCancel={() => admin.setConfirmReject(null)} />}

      {admin.confirmDelete && <ConfirmModal title="Удаление пользователя" message={`Удалить пользователя ${admin.confirmDelete.fullName || admin.confirmDelete.username}?`} confirmLabel="Удалить" onConfirm={() => admin.remove(admin.confirmDelete)} onCancel={() => admin.setConfirmDelete(null)} />}

      <ApproveRequestModal request={admin.approvingRequest} form={admin.approveForm} setForm={admin.setApproveForm} events={admin.events} checkpointsByEvent={admin.checkpointsByEvent} onApprove={admin.approve} onCancel={() => admin.setApprovingRequest(null)} />
    </div>;
}