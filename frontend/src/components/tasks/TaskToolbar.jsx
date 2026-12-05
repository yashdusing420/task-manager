import { useEffect, useState } from 'react';
import { useDebouncedCallback } from '../../hooks/useDebouncedCallback.js';
import { PRIORITIES, SORT_OPTIONS, STATUSES, TITLE_MAX } from '../../utils/constants.js';

function Select({ label, value, onChange, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
}

const withAll = (label, values) => [{ value: '', label }, ...values.map((value) => ({ value, label: value }))];

export default function TaskToolbar({ filters, onChange, onReset }) {
  const [text, setText] = useState(filters.search);
  const [searchLater, cancelSearch] = useDebouncedCallback((search) => onChange({ search }), 300);

  // Keeps the box in step with the URL, for example after Back or Reset.
  useEffect(() => {
    cancelSearch();
    setText(filters.search);
  }, [filters.search, cancelSearch]);

  const handleSearch = (event) => {
    setText(event.target.value);
    searchLater(event.target.value);
  };

  const handleReset = () => {
    cancelSearch();
    setText('');
    onReset();
  };

  // A pending search is applied together with the new filter, so typing is not lost.
  const change = (changes) => {
    cancelSearch();
    onChange({ search: text, ...changes });
  };

  return (
    <section className="toolbar" aria-label="Search, filter and sort">
      <label className="field field-search">
        <span>Search by title</span>
        <input type="search" value={text} onChange={handleSearch} maxLength={TITLE_MAX} placeholder="Type to search…" />
      </label>
      <Select label="Status" value={filters.status} onChange={(status) => change({ status })}
        options={withAll('All statuses', STATUSES)} />
      <Select label="Priority" value={filters.priority} onChange={(priority) => change({ priority })}
        options={withAll('All priorities', PRIORITIES)} />
      <Select label="Sort by" value={filters.sortBy} onChange={(sortBy) => change({ sortBy })} options={SORT_OPTIONS} />
      <Select label="Order" value={filters.order} onChange={(order) => change({ order })}
        options={[{ value: 'asc', label: 'Ascending' }, { value: 'desc', label: 'Descending' }]} />
      <button type="button" className="button toolbar-reset" onClick={handleReset}>Reset</button>
    </section>
  );
}
