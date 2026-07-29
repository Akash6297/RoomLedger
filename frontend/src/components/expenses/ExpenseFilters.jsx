import { FiSearch } from 'react-icons/fi';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';

export default function ExpenseFilters({ filters, onChange, categories, members }) {
  const set = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <Input
        icon={FiSearch}
        placeholder="Search item..."
        value={filters.search || ''}
        onChange={(e) => set('search', e.target.value)}
      />
      <Input type="month" value={filters.month || ''} onChange={(e) => set('month', e.target.value)} />
      <Select value={filters.categoryId || ''} onChange={(e) => set('categoryId', e.target.value)}>
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </Select>
      <Select value={filters.payerMemberId || ''} onChange={(e) => set('payerMemberId', e.target.value)}>
        <option value="">All members</option>
        {members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.display_name}
          </option>
        ))}
      </Select>
      <div className="grid grid-cols-2 gap-2">
        <Input type="date" value={filters.startDate || ''} onChange={(e) => set('startDate', e.target.value)} />
        <Input type="date" value={filters.endDate || ''} onChange={(e) => set('endDate', e.target.value)} />
      </div>
    </div>
  );
}
