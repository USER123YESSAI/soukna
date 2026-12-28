import { Search, X, RotateCcw } from 'lucide-react';

export default function ProductFilters({ filters, categories, onChange }) {
  const inputStyle = {
    width: '100%',
    height: 42,
    padding: '0 12px',
    borderRadius: 0,
    border: '1px solid var(--rule)',
    fontSize: 14,
    outline: 'none',
    background: '#ffffff',
    color: 'var(--ink)',
    transition: 'border-color 0.15s ease',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  };

  const labelStyle = {
    display: 'block',
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: 6,
  };

  const hasActiveFilters =
    filters.search ||
    filters.category_id ||
    filters.min_price ||
    filters.max_price ||
    filters.in_stock ||
    filters.on_sale ||
    (filters.sort && filters.sort !== 'newest');

  const handleReset = () => {
    onChange({
      search: '',
      category_id: '',
      min_price: '',
      max_price: '',
      in_stock: false,
      on_sale: false,
      sort: 'newest',
      page: 1,
    });
  };

  const quickTabs = [
    { key: 'all', label: 'Tous', active: !filters.on_sale && !filters.in_stock, onClick: () => onChange({ on_sale: false, in_stock: false }) },
    { key: 'sale', label: 'En promo', active: !!filters.on_sale, onClick: () => onChange({ on_sale: !filters.on_sale }) },
    { key: 'stock', label: 'En stock', active: !!filters.in_stock, onClick: () => onChange({ in_stock: !filters.in_stock }) },
  ];

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1px solid var(--rule)',
        padding: 'clamp(16px, 2vw, 24px)',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      {/* Filtres rapides style éditorial */}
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
          borderBottom: '1px solid var(--rule)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18 }}>
          {quickTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={tab.onClick}
              aria-pressed={tab.active}
              style={{
                background: 'none',
                border: 'none',
                borderBottom: tab.active ? '2px solid var(--ink)' : '2px solid transparent',
                padding: '6px 0',
                fontSize: 13.5,
                fontWeight: tab.active ? 700 : 500,
                color: tab.active ? 'var(--ink)' : 'var(--muted)',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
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
              background: '#ffffff',
              border: '1px solid var(--ink)',
              color: 'var(--ink)',
              fontSize: 12,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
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

      {/* Grille de filtres responsive sans overflow mobile */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: 14,
        }}
      >
        <div>
          <label htmlFor="filter-search" style={labelStyle}>
            Recherche
          </label>
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              aria-hidden="true"
              style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', pointerEvents: 'none' }}
            />
            <input
              id="filter-search"
              type="text"
              value={filters.search || ''}
              onChange={(e) => onChange({ search: e.target.value })}
              placeholder="Nom, marque..."
              style={{ ...inputStyle, paddingLeft: 36, paddingRight: 34 }}
              onFocus={(e) => { e.target.style.borderColor = 'var(--ink)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--rule)'; }}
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
                  color: 'var(--ink)',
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
          <label htmlFor="filter-category" style={labelStyle}>
            Catégorie
          </label>
          <select
            id="filter-category"
            value={filters.category_id || ''}
            onChange={(e) => onChange({ category_id: e.target.value })}
            style={inputStyle}
            onFocus={(e) => { e.target.style.borderColor = 'var(--ink)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--rule)'; }}
          >
            <option value="">Toutes les catégories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-min-price" style={labelStyle}>
            Prix min (FCFA)
          </label>
          <input
            id="filter-min-price"
            type="number"
            min="0"
            value={filters.min_price || ''}
            onChange={(e) => onChange({ min_price: e.target.value })}
            placeholder="0"
            style={inputStyle}
            onFocus={(e) => { e.target.style.borderColor = 'var(--ink)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--rule)'; }}
          />
        </div>

        <div>
          <label htmlFor="filter-max-price" style={labelStyle}>
            Prix max (FCFA)
          </label>
          <input
            id="filter-max-price"
            type="number"
            min="0"
            value={filters.max_price || ''}
            onChange={(e) => onChange({ max_price: e.target.value })}
            placeholder="Max"
            style={inputStyle}
            onFocus={(e) => { e.target.style.borderColor = 'var(--ink)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--rule)'; }}
          />
        </div>

        <div>
          <label htmlFor="filter-sort" style={labelStyle}>
            Trier par
          </label>
          <select
            id="filter-sort"
            value={filters.sort || 'newest'}
            onChange={(e) => onChange({ sort: e.target.value })}
            style={inputStyle}
            onFocus={(e) => { e.target.style.borderColor = 'var(--ink)'; }}
            onBlur={(e) => { e.target.style.borderColor = 'var(--rule)'; }}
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
