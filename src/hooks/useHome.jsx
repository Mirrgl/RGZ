import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getEvents, getFilters } from "../api/reference";
import { getIncidents, deleteIncident, transitionIncident } from "../api/incidents";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast/Toast";
export function useHome() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlEventId = searchParams.get("eventId");
  const {
    user,
    isAdmin,
    isGuard,
    logout
  } = useAuth();
  const {
    push
  } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [confirmIncident, setConfirmIncident] = useState(null);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [filters, setFilters] = useState({
    search: "",
    state: "",
    threatLevel: ""
  });
  const [filterOptions, setFilterOptions] = useState({
    states: [],
    threatLevels: []
  });
  const loadEvents = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await getEvents();
      setEvents(res.data.data || []);
    } catch {
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  }, []);
  const loadFilters = useCallback(async () => {
    try {
      const res = await getFilters();
      setFilterOptions(res.data.data);
    } catch {
      setFilterOptions({
        states: [],
        threatLevels: []
      });
    }
  }, []);
  const loadIncidents = useCallback(async context => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (isAdmin) {
        params.append("eventId", String(context.id));
        params.append("excludeInactive", "true");
      } else if (isGuard) {
        params.append("eventId", String(context.id));
      } else {
        params.append("checkpointId", String(context.id));
      }
      params.append("limit", "100");
      params.append("sort", "datetime");
      params.append("order", "desc");
      const res = await getIncidents(Object.fromEntries(params));
      setIncidents(res.data.data || []);
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка загрузки инцидентов", "error");
      setIncidents([]);
    } finally {
      setIsLoading(false);
    }
  }, [push, isAdmin, isGuard]);
  useEffect(() => {
    loadEvents();
    loadFilters();
  }, [loadEvents, loadFilters]);
  useEffect(() => {
    if (!events.length) return;
    if (!isAdmin) {
      setSelectedEvent(events[0]);
    } else if (urlEventId) {
      const event = events.find(e => e.id === Number(urlEventId));
      setSelectedEvent(event || events[0]);
    } else {
      setSelectedEvent(events[0]);
    }
  }, [events, isAdmin, urlEventId]);
  useEffect(() => {
    if (selectedEvent) {
      if (isAdmin) {
        loadIncidents(selectedEvent);
      } else if (isGuard && user?.eventId) {
        loadIncidents({
          id: user.eventId
        });
      } else if (user?.checkpointId) {
        loadIncidents({
          id: user.checkpointId
        });
      }
    }
  }, [selectedEvent, isAdmin, isGuard, user, loadIncidents]);
  function handleFilterChange(key, value) {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  }
  function handleResetFilters() {
    setFilters({
      search: "",
      state: "",
      threatLevel: ""
    });
  }
  function currentContext() {
    if (isAdmin) return selectedEvent;
    if (isGuard) return user?.eventId ? {
      id: user.eventId
    } : null;
    return user?.checkpointId ? {
      id: user.checkpointId
    } : null;
  }
  async function handleDeleteConfirm() {
    if (!confirmIncident) return;
    try {
      await deleteIncident(confirmIncident.id);
      push("Критическая ситуация удалена", "success");
      const ctx = currentContext();
      if (ctx) loadIncidents(ctx);
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка удаления", "error");
    } finally {
      setConfirmIncident(null);
    }
  }
  async function onTransition(id, action) {
    try {
      await transitionIncident(id, action);
      push("Статус реагирования обновлён", "success");
      const ctx = currentContext();
      if (ctx) loadIncidents(ctx);
    } catch (err) {
      push(err.response?.data?.error?.message || "Ошибка смены статуса", "error");
    }
  }
  function handleLogout() {
    logout();
    navigate("/login");
  }
  const groupedIncidents = useMemo(() => {
    const filtered = incidents.filter(inc => {
      const s = filters.search.toLowerCase();
      if (s && !(inc.description?.toLowerCase().includes(s) || inc.type?.toLowerCase().includes(s))) return false;
      if (filters.state && inc.state !== filters.state) return false;
      if (filters.threatLevel && inc.threatLevel !== filters.threatLevel) return false;
      return true;
    });
    const groups = {};
    filtered.forEach(inc => {
      const key = inc.checkpointId ?? inc.eventId ?? "unknown";
      if (!groups[key]) {
        groups[key] = {
          name: inc.checkpointName ?? inc.eventName ?? "Без КПП",
          incidents: [],
          isEmergency: inc.checkpointStatus === "emergency"
        };
      }
      groups[key].incidents.push(inc);
    });
    return Object.values(groups).sort((a, b) => a.name.localeCompare(b.name));
  }, [incidents, filters]);
  return {
    user,
    isAdmin,
    isLoading,
    events,
    selectedEvent,
    setSelectedEvent,
    incidents,
    filters,
    filterOptions,
    groupedIncidents,
    handleFilterChange,
    handleResetFilters,
    confirmIncident,
    handleDeleteRequest: setConfirmIncident,
    handleDeleteConfirm,
    onTransition,
    handleLogout
  };
}