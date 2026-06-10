import { useNavigate } from "react-router-dom";
import EventSelector from "../../components/EventSelector/EventSelector";
import IncidentFilters from "../../components/IncidentFilters/IncidentFilters";
import CheckpointGroup from "../../components/CheckpointGroup/CheckpointGroup";
import HomeHeader from "../../components/HomeHeader/HomeHeader";
import styles from "./Home.module.css";
import Spinner from "../../components/Spinner/Spinner";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import { useAuth } from "../../context/AuthContext";
import { useHome } from "../../hooks/useHome";
export default function Home() {
  const navigate = useNavigate();
  const {
    isAdmin,
    isGuard,
    isEmployee
  } = useAuth();
  const {
    user,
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
    onTransition,
    handleLogout
  } = useHome();
  return <section className={styles.homePage}>
      <HomeHeader user={user} selectedEvent={selectedEvent} isAdmin={isAdmin} isEmployee={isEmployee} isGuard={isGuard} onLogout={handleLogout} navigate={navigate} />

      {isAdmin && <EventSelector events={events} selectedEvent={selectedEvent} onChange={e => {
      const evt = events.find(ev => String(ev.id) === e.target.value);
      if (evt) {
        setSelectedEvent(evt);
        navigate(`/?eventId=${evt.id}`);
      }
    }} />}

      {isEmployee && <div className={styles.groupDivider}>
          <span className={styles.groupName}>{user?.checkpointName || "КПП"}</span>
        </div>}

      <IncidentFilters filters={filters} filterOptions={filterOptions} onChange={handleFilterChange} onReset={handleResetFilters} />

      {isLoading && <Spinner />}

      {!isLoading && groupedIncidents.length === 0 && <p className={styles.emptyMsg}>Ничего не найдено</p>}

      {confirmIncident && <ConfirmModal title="Удаление критической ситуации" message="Удалить критическую ситуацию?" onConfirm={handleDeleteConfirm} onCancel={() => handleDeleteRequest(null)} />}

      {groupedIncidents.map(group => <CheckpointGroup key={group.name} name={isEmployee ? "" : group.name} incidents={group.incidents} isEmergency={group.isEmergency} onEdit={id => navigate(`/incidents/${id}`)} onDelete={handleDeleteRequest} onTransition={onTransition} canEdit={isAdmin} canTake={isAdmin || isGuard} canClose={isAdmin || isGuard} canConfirm={isAdmin || isEmployee} />)}
    </section>;
}