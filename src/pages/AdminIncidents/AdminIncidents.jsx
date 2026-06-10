import { useNavigate } from "react-router-dom";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import CheckpointGroup from "../../components/CheckpointGroup/CheckpointGroup";
import EventSelector from "../../components/EventSelector/EventSelector";
import IncidentFilters from "../../components/IncidentFilters/IncidentFilters";
import Spinner from "../../components/Spinner/Spinner";
import { useHome } from "../../hooks/useHome";
import styles from "./AdminIncidents.module.css";
export default function AdminIncidents() {
  const navigate = useNavigate();
  const {
    isLoading,
    events,
    selectedEvent,
    setSelectedEvent,
    groupedIncidents,
    filters,
    filterOptions,
    handleFilterChange,
    handleResetFilters,
    confirmIncident,
    handleDeleteRequest,
    handleDeleteConfirm,
    onTransition
  } = useHome();
  function handleEventChange(e) {
    const event = events.find(item => String(item.id) === e.target.value);
    if (!event) return;
    setSelectedEvent(event);
    navigate(`/incidents?eventId=${event.id}`);
  }
  function handleCreateIncident() {
    navigate(selectedEvent ? `/incidents/new?eventId=${selectedEvent.id}` : "/incidents/new");
  }
  return <section className={styles.page}>
      <div className={styles.header}>
        <div>
          <span className={styles.subtitle}>Админ-панель</span>
          <h1 className={styles.title}>Инциденты</h1>
          <p className={styles.description}>
            Просмотр, фильтрация и обработка критических ситуаций по мероприятиям и КПП.
          </p>
        </div>
        <button type="button" className={styles.createButton} onClick={handleCreateIncident}>
          + Создать инцидент
        </button>
      </div>

      <EventSelector events={events} selectedEvent={selectedEvent} onChange={handleEventChange} />

      <IncidentFilters filters={filters} filterOptions={filterOptions} onChange={handleFilterChange} onReset={handleResetFilters} />

      {isLoading && <Spinner />}

      {!isLoading && groupedIncidents.length === 0 && <p className={styles.emptyMsg}>Инциденты не найдены</p>}

      {confirmIncident && <ConfirmModal title="Удаление критической ситуации" message="Удалить критическую ситуацию?" onConfirm={handleDeleteConfirm} onCancel={() => handleDeleteRequest(null)} />}

      {groupedIncidents.map(group => <CheckpointGroup key={group.name} name={group.name} incidents={group.incidents} isEmergency={group.isEmergency} onEdit={id => navigate(`/incidents/${id}`)} onDelete={handleDeleteRequest} onTransition={onTransition} canEdit canTake canClose canConfirm />)}
    </section>;
}