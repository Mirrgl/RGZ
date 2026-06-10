import { useState, useEffect, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";
import { getCheckpoints } from "../api/checkpoints";
import { getFilters } from "../api/reference";
import { useToast } from "../components/Toast/Toast";
import { useAuth } from "../context/AuthContext";
import { toDatePart, toTimePart } from "../utils/dateUtils";
export function useIncidentForm({
  initialData,
  onSubmit,
  eventId,
  isCreate = !initialData
}) {
  const {
    push
  } = useToast();
  const {
    isAdmin
  } = useAuth();
  const [checkpoints, setCheckpoints] = useState([]);
  const [states, setStates] = useState([]);
  const [threatLevels, setThreatLevels] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [refsLoaded, setRefsLoaded] = useState(false);
  const emptyValues = {
    checkpointId: "",
    eventId: "",
    date: "",
    time: "",
    type: "",
    threatLevel: "",
    state: "",
    description: ""
  };
  const values = useMemo(() => {
    if (!initialData) return undefined;
    const checkpointId = String(initialData.checkpointId ?? initialData.eventId ?? "");
    return {
      checkpointId,
      eventId: checkpointId,
      date: toDatePart(initialData.datetime),
      time: toTimePart(initialData.datetime),
      type: initialData.type ?? "",
      threatLevel: initialData.threatLevel ?? "",
      state: initialData.state ?? "",
      description: initialData.description ?? ""
    };
  }, [initialData]);
  const {
    register,
    handleSubmit,
    formState: {
      errors,
      isSubmitting
    },
    setValue
  } = useForm({
    mode: "onBlur",
    defaultValues: emptyValues,
    values
  });
  const loadReferences = useCallback(async () => {
    try {
      const [cRes, fRes] = await Promise.all([getCheckpoints(eventId), getFilters()]);
      const checkpointRows = cRes.data.data;
      setCheckpoints(checkpointRows);
      setStates(fRes.data.data.states);
      setThreatLevels(fRes.data.data.threatLevels);
      setRefsLoaded(true);
      if (!isAdmin && checkpointRows.length === 1) {
        setValue("checkpointId", String(checkpointRows[0].id));
        setValue("eventId", String(checkpointRows[0].id));
      }
    } catch (err) {
      setLoadError("Не удалось загрузить справочники");
      push(err.response?.data?.error?.message || "Ошибка загрузки справочников", "error");
    }
  }, [isAdmin, eventId, push, setValue]);
  useEffect(() => {
    loadReferences();
  }, [loadReferences]);
  const submit = handleSubmit(async values => {
    const checkpointId = values.checkpointId || values.eventId;
    const datetimeRequired = !isCreate;
    const missing = [];
    if (isCreate && !values.type?.trim()) missing.push("тип ситуации");
    if (isCreate && !values.threatLevel) missing.push("уровень опасности");
    if (datetimeRequired && (!values.date || !values.time)) missing.push("дату и время");
    if (isAdmin && !checkpointId) missing.push("КПП");
    if (missing.length) {
      push(`Заполните обязательные поля: ${missing.join(", ")}`, "error");
      return;
    }
    const payload = {
      type: values.type?.trim() || null,
      threatLevel: values.threatLevel?.trim() || null,
      description: values.description?.trim() || null
    };
    if (!isCreate) {
      const localDT = `${values.date}T${values.time}:00`;
      payload.datetime = new Date(localDT).toISOString();
      payload.state = values.state?.trim() || null;
    }
    if (checkpointId) {
      payload.checkpointId = Number(checkpointId);
      payload.eventId = Number(checkpointId);
    }
    await onSubmit(payload);
  });
  return {
    register,
    errors,
    isSubmitting,
    events: checkpoints,
    checkpoints,
    states,
    threatLevels,
    loadError,
    ready: refsLoaded,
    submit,
    setValue
  };
}