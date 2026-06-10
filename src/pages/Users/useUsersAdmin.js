import { useCallback, useEffect, useMemo, useState } from "react";
import { getCheckpoints } from "../../api/checkpoints";
import { getEvents } from "../../api/reference";
import { approveRequest, deleteUser, getRequests, getUsers, rejectRequest, updateUserRole } from "../../api/users";
import { useToast } from "../../components/Toast/Toast";
const DEFAULT_APPROVE_FORM = {
  role: "Охрана",
  eventId: "",
  checkpointId: ""
};
function apiError(err, fallback) {
  return err.response?.data?.error?.message || fallback;
}
function checkpointIdForEvent(checkpoints, eventId) {
  return checkpoints.find(cp => String(cp.eventId) === String(eventId))?.id || "";
}
function buildAccessBody({
  role,
  checkpointId,
  eventId,
  active
}) {
  const body = {
    role
  };
  if (checkpointId !== undefined) body.checkpointId = checkpointId || null;
  if (eventId !== undefined) body.eventId = eventId || null;
  if (active !== undefined) body.active = active;
  return body;
}
export function useUsersAdmin({
  enabled
}) {
  const {
    push
  } = useToast();
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [checkpoints, setCheckpoints] = useState([]);
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmReject, setConfirmReject] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [approvingRequest, setApprovingRequest] = useState(null);
  const [approveForm, setApproveForm] = useState(DEFAULT_APPROVE_FORM);
  const checkpointsByEvent = useMemo(() => {
    const groups = new Map();
    checkpoints.forEach(checkpoint => {
      const key = String(checkpoint.eventId ?? "");
      const list = groups.get(key) || [];
      list.push(checkpoint);
      groups.set(key, list);
    });
    return groups;
  }, [checkpoints]);
  const load = useCallback(async () => {
    if (!enabled) return;
    setIsLoading(true);
    try {
      const [usersRes, checkpointsRes, eventsRes, requestsRes] = await Promise.all([getUsers(), getCheckpoints(), getEvents(), getRequests()]);
      setUsers(usersRes.data.data || []);
      setCheckpoints(checkpointsRes.data.data || []);
      setEvents(eventsRes.data.data || []);
      setRequests(requestsRes.data.data || []);
    } catch (err) {
      push(apiError(err, "Ошибка загрузки"), "error");
    } finally {
      setIsLoading(false);
    }
  }, [enabled, push]);
  useEffect(() => {
    load();
  }, [load]);
  const updateAccess = useCallback(async (id, nextAccess) => {
    try {
      const res = await updateUserRole(id, buildAccessBody(nextAccess));
      setUsers(prev => prev.map(user => user.id === id ? res.data.data : user));
      push("Доступ пользователя обновлён", "success");
    } catch (err) {
      push(apiError(err, "Ошибка изменения доступа"), "error");
    }
  }, [push]);
  const changeRole = useCallback((user, role) => {
    if (role === "admin") {
      updateAccess(user.id, {
        role,
        checkpointId: null,
        eventId: null,
        active: user.active
      });
      return;
    }
    if (role === "ГБР") {
      updateAccess(user.id, {
        role,
        checkpointId: null,
        eventId: user.eventId || events[0]?.id || "",
        active: user.active
      });
      return;
    }
    const eventId = user.eventId || events[0]?.id || "";
    updateAccess(user.id, {
      role,
      checkpointId: user.checkpointId || checkpointIdForEvent(checkpoints, eventId) || checkpoints[0]?.id || "",
      eventId: null,
      active: user.active
    });
  }, [checkpoints, events, updateAccess]);
  const changeEvent = useCallback((user, eventId) => {
    updateAccess(user.id, {
      role: user.role,
      checkpointId: checkpointIdForEvent(checkpoints, eventId),
      eventId,
      active: user.active
    });
  }, [checkpoints, updateAccess]);
  const changeCheckpoint = useCallback((user, checkpointId) => {
    updateAccess(user.id, {
      role: user.role,
      checkpointId,
      eventId: null,
      active: user.active
    });
  }, [updateAccess]);
  const changeActive = useCallback((user, active) => {
    updateAccess(user.id, {
      role: user.role,
      checkpointId: user.checkpointId || null,
      eventId: user.eventId || null,
      active
    });
  }, [updateAccess]);
  const startApprove = useCallback(request => {
    setApprovingRequest(request);
    setApproveForm(DEFAULT_APPROVE_FORM);
  }, []);
  const approve = useCallback(async request => {
    try {
      if (approveForm.role === "ГБР" && !approveForm.eventId) {
        push("Выберите мероприятие для охранника", "error");
        return;
      }
      if (approveForm.role === "Охрана" && !approveForm.checkpointId) {
        push("Выберите КПП для сотрудника", "error");
        return;
      }
      const body = {
        role: approveForm.role
      };
      if (approveForm.role === "ГБР") body.eventId = Number(approveForm.eventId);
      if (approveForm.role === "Охрана") body.checkpointId = Number(approveForm.checkpointId);
      const res = await approveRequest(request.id, body);
      setUsers(prev => [res.data.data, ...prev]);
      setRequests(prev => prev.filter(item => item.id !== request.id));
      setApprovingRequest(null);
      push("Пользователь одобрен", "success");
    } catch (err) {
      push(apiError(err, "Ошибка одобрения"), "error");
    }
  }, [approveForm, push]);
  const reject = useCallback(async request => {
    try {
      await rejectRequest(request.id);
      setRequests(prev => prev.filter(item => item.id !== request.id));
      setConfirmReject(null);
      push("Заявка отклонена", "success");
    } catch (err) {
      push(apiError(err, "Ошибка отклонения"), "error");
    }
  }, [push]);
  const remove = useCallback(async user => {
    try {
      await deleteUser(user.id);
      setUsers(prev => prev.filter(item => item.id !== user.id));
      setConfirmDelete(null);
      push("Пользователь удалён", "success");
    } catch (err) {
      push(apiError(err, "Ошибка удаления"), "error");
    }
  }, [push]);
  return {
    users,
    requests,
    checkpoints,
    events,
    checkpointsByEvent,
    isLoading,
    confirmReject,
    setConfirmReject,
    confirmDelete,
    setConfirmDelete,
    approvingRequest,
    setApprovingRequest,
    approveForm,
    setApproveForm,
    startApprove,
    approve,
    reject,
    remove,
    changeRole,
    changeEvent,
    changeCheckpoint,
    changeActive
  };
}