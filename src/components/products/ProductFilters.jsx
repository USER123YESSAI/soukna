import { Search, X, RotateCcw } from 'lucide-react';
import { CHAD_CITIES } from '../../utils/chadCities';

export default function ProductFilters({ filters, categories, onChange }) {
  const inputStyle = {
    width: '100%',
    height: 42,
    padding: '0 12px',
    borderRadius: 12,
    border: '1px solid var(--border-color)',
    fontSize: 14,
    outline: 'none',
    background: 'var(--surface-alt)',
    color: 'var(--fg)',
    transition: 'border-color 0.15s ease',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--fg-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: 6,
  };

  const hasActiveFilters =
    filters.search ||
    filters.category_id ||
    filters.condition ||
    filters.city ||
    filters.min_price ||
    filters.max_price ||
    filters.in_stock ||
    filters.on_sale ||
    (filters.sort && filters.sort !== 'newest');

  const handleReset = () => {
    onChange({
      search: '',
      category_id: '',
      condition: '',
      city: '',
      min_price: '',
      max_price: '',
      in_stock: false,
      on_sale: false,
      sort: 'newest',
      page: 1,
    });
  };

  const conditionTabs = [
    { key: 'all', label: 'Tous', value: '' },
    { key: 'new', label: 'Neuf', value: 'new' },
    { key: 'second_hand', label: 'Occasion', value: 'second_hand' },
  ];

  const quickTabs = [
    { key: 'sale', label: 'En promo', active: !!filters.on_sale, onClick: () => onChange({ on_sale: !filters.on_sale }) },
    { key: 'stock', label: 'En stock', active: !!filters.in_stock, onClick: () => onChange({ in_stock: !filters.in_stock }) },
  ];

  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border-color)',
        borderRadius: 20,
        padding: 'clamp(16px, 2vw, 24px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      <div
        role="group"
        aria-label="Filtres rapides"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          paddingBottom: 14,
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          {conditionTabs.map((tab) => {
            const active = (filters.condition || '') === tab.value;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onChange({ condition: tab.value })}
                aria-pressed={active}
                style={{
                  background: active ? 'var(--pill-bg)' : 'var(--surface-alt)',
                  color: active ? 'var(--pill-fg)' : 'var(--fg)',
                  border: `1px solid ${active ? 'var(--pill-bg)' : 'var(--border-color)'}`,
                  borderRadius: 999,
                  padding: '7px 16px',
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  minHeight: 36,
                }}
              >
                {tab.label}
              </button>
            );
          })}

          <span
            aria-hidden="true"
            style={{
              width: 1,
              height: 20,
              background: 'var(--border-color)',
              margin: '0 4px',
            }}
          />

          {quickTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={tab.onClick}
              aria-pressed={tab.active}
              style={{
                background: tab.active ? 'var(--pill-bg)' : 'var(--surface-alt)',
                color: tab.active ? 'var(--pill-fg)' : 'var(--fg)',
                border: `1px solid ${tab.active ? 'var(--pill-bg)' : 'var(--border-color)'}`,
                borderRadius: 999,
                padding: '7px 16px',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
                minHeight: 36,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleReset}
            style={{
              background: 'transparent',
              border: '1px solid var(--border-strong)',
              borderRadius: 999,
              color: 'var(--fg)',
              fontSize: 12,
              fontWeight: 600,
              padding: '7px 14px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>
        )}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: 14,
        }}
      >
        <div>
          <label htmlFor="filter-search" style={labelStyle}>Recherche</label>
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              aria-hidden="true"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--fg-muted)', pointerEvents: 'none' }}
            />
            <input
              id="filter-search"
              type="text"
              value={filters.search || ''}
              onChange={(e) => onChange({ search: e.target.value })}
              placeholder="Nom, marque..."
              style={{ ...inputStyle, paddingLeft: 36, paddingRight: 34 }}
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onChange({ search: '' })}
                aria-label="Effacer la recherche"
                style={{
                  position: 'absolute',
                  right: 6,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--fg)',
                  width: 28,
                  height: 28,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={14} strokeWidth={2} />
              </button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="filter-category" style={labelStyle}>Catégorie</label>
          <select
            id="filter-category"
            value={filters.category_id || ''}
            onChange={(e) => onChange({ category_id: e.target.value })}
            style={inputStyle}
          >
            <option value="">Toutes les catégories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-city" style={labelStyle}>Ville</label>
          <select
            id="filter-city"
            value={filters.city || ''}
            onChange={(e) => onChange({ city: e.target.value })}
            style={inputStyle}
          >
            <option value="">Toutes les villes</option>
            {CHAD_CITIES.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-min-price" style={labelStyle}>Prix min (FCFA)</label>
          <input
            id="filter-min-price"
            type="number"
            min="0"
            value={filters.min_price || ''}
            onChange={(e) => onChange({ min_price: e.target.value })}
            placeholder="0"
            style={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="filter-max-price" style={labelStyle}>Prix max (FCFA)</label>
          <input
            id="filter-max-price"
            type="number"
            min="0"
            value={filters.max_price || ''}
            onChange={(e) => onChange({ max_price: e.target.value })}
            placeholder="Max"
            style={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="filter-sort" style={labelStyle}>Trier par</label>
          <select
            id="filter-sort"
            value={filters.sort || 'newest'}
            onChange={(e) => onChange({ sort: e.target.value })}
            style={inputStyle}
          >
            <option value="newest">Plus récents</option>
            <option value="popular">Plus populaires</option>
            <option value="cheapest">Moins chers</option>
            <option value="most_rated">Mieux notés</option>
          </select>
        </div>
      </div>
    </div>
  );
}
