import styles from "./IncidentFilters.module.css";
export default function IncidentFilters({
  filters,
  filterOptions,
  onChange,
  onReset
}) {
  return <div className={styles.filters}>
      <input type="text" placeholder="Поиск по описанию/типу" className={styles.filterInput} value={filters.search} onChange={e => onChange("search", e.target.value)} />
      <select className={styles.filterSelect} value={filters.state} onChange={e => onChange("state", e.target.value)}>
        <option value="">Все статусы</option>
        {filterOptions.states.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <select className={styles.filterSelect} value={filters.threatLevel} onChange={e => onChange("threatLevel", e.target.value)}>
        <option value="">Все уровни опасности</option>
        {filterOptions.threatLevels.map(t => <option key={t} value={t}>{t}</option>)}
      </select>
      <button type="button" className={styles.filterReset} onClick={onReset}>
        Сбросить
      </button>
    </div>;
}