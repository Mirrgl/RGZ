export const INCIDENT_STATES = ["Новый", "В работе", "Закрыт охранником", "Ликвидирован"];
export const THREAT_LEVELS = ["Низкая", "Средняя", "Высокая"];
export const CHECKPOINT_STATUSES = ["active", "inactive", "emergency"];
export const TRANSITIONS = {
  take: {
    from: "Новый",
    to: "В работе",
    roles: ["admin", "ГБР"]
  },
  close: {
    from: "В работе",
    to: "Закрыт охранником",
    roles: ["admin", "ГБР"]
  },
  confirm: {
    from: "Закрыт охранником",
    to: "Ликвидирован",
    roles: ["admin", "Охрана"]
  }
};