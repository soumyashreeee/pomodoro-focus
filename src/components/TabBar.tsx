export type TabId = 'hearth' | 'errands' | 'ledger' | 'hill';

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'hearth', label: 'Hearth' },
  { id: 'errands', label: 'Errands' },
  { id: 'ledger', label: 'Ledger' },
  { id: 'hill', label: 'The Hill' },
];

export function TabBar({ tab, onChange }: { tab: TabId; onChange: (tab: TabId) => void }) {
  return (
    <nav className="tabbar" aria-label="Burrow">
      {TABS.map((item) => (
        <button key={item.id} type="button" aria-current={tab === item.id ? 'page' : undefined} onClick={() => onChange(item.id)}>
          {item.label}
        </button>
      ))}
    </nav>
  );
}
