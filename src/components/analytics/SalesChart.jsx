import { useState, useMemo } from 'react';
import { formatPrice } from '../../services/api';

/**
 * Graphique SVG interactif compatible thème Clair / Sombre
 */
export default function SalesChart({ data = [], title = 'Évolution des ventes' }) {
  const [period, setPeriod] = useState('7');
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const chartData = useMemo(() => {
    const days = parseInt(period, 10);
    const result = [];
    const now = new Date();

    const mapByDate = {};
    if (Array.isArray(data)) {
      data.forEach((item) => {
        const d = item.date || (item.created_at ? item.created_at.slice(0, 10) : null);
        if (d) {
          mapByDate[d] = {
            sales: (mapByDate[d]?.sales || 0) + (Number(item.total_amount) || Number(item.subtotal) || 0),
            orders: (mapByDate[d]?.orders || 0) + 1,
          };
        }
      });
    }

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const isoDate = d.toISOString().slice(0, 10);
      const dayLabel = d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
      const entry = mapByDate[isoDate] || { sales: 0, orders: 0 };
      result.push({
        date: isoDate,
        label: dayLabel,
        sales: entry.sales,
        orders: entry.orders,
      });
    }
    return result;
  }, [data, period]);

  const totalSales = useMemo(() => chartData.reduce((acc, d) => acc + d.sales, 0), [chartData]);
  const totalOrders = useMemo(() => chartData.reduce((acc, d) => acc + d.orders, 0), [chartData]);
  const maxSales = useMemo(() => Math.max(...chartData.map((d) => d.sales), 1000), [chartData]);
  const avgSales = Math.round(totalSales / chartData.length);

  const width = 700;
  const height = 230;
  const padLeft = 48;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 38;
  const chartWidth = width - padLeft - padRight;
  const chartHeight = height - padTop - padBottom;

  const points = chartData.map((d, index) => {
    const x = padLeft + (index / (chartData.length - 1 || 1)) * chartWidth;
    const y = padTop + chartHeight - (d.sales / maxSales) * chartHeight;
    return { ...d, x, y };
  });

  const pathD = points.reduce((acc, p, idx) => {
    if (idx === 0) return `M ${p.x},${p.y}`;
    const prev = points[idx - 1];
    const cp1x = prev.x + (p.x - prev.x) / 2;
    const cp2x = prev.x + (p.x - prev.x) / 2;
    return `${acc} C ${cp1x},${prev.y} ${cp2x},${p.y} ${p.x},${p.y}`;
  }, '');

  const areaD =
    points.length > 0
      ? `${pathD} L ${points[points.length - 1].x},${padTop + chartHeight} L ${points[0].x},${padTop + chartHeight} Z`
      : '';

  return (
    <div
      style={{
        background: 'var(--surface)',
        borderRadius: 20,
        border: '1px solid var(--border-color)',
        padding: 24,
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: 'var(--fg)' }}>{title}</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--fg-muted)' }}>
            Suivi des revenus et du volume de commandes
          </p>
        </div>

        <div
          style={{
            display: 'inline-flex',
            background: 'var(--surface-alt)',
            border: '1px solid var(--border-color)',
            borderRadius: 999,
            padding: 3,
          }}
        >
          {['7', '30'].map((val) => {
            const active = period === val;
            return (
              <button
                key={val}
                type="button"
                onClick={() => setPeriod(val)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  fontSize: 12,
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  background: active ? 'var(--pill-bg)' : 'transparent',
                  color: active ? 'var(--pill-fg)' : 'var(--fg-muted)',
                  transition: 'all 0.15s ease',
                }}
              >
                {val} jours
              </button>
            );
          })}
        </div>
      </div>

      {/* Résumé métriques */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 24,
          marginBottom: 20,
          paddingBottom: 16,
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        <div>
          <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--fg-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            Chiffre d&apos;affaires
          </span>
          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--fg)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
            {formatPrice(totalSales)}
          </div>
        </div>
        <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: 20 }}>
          <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--fg-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            Commandes
          </span>
          <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent-coral)', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
            {totalOrders}
          </div>
        </div>
        <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: 20 }}>
          <span style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--fg-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            Moyenne / jour
          </span>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#34d399', marginTop: 2, fontVariantNumeric: 'tabular-nums' }}>
            {formatPrice(avgSales)}
          </div>
        </div>
      </div>

      {/* Graphique SVG */}
      <div style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', minWidth: 480, overflow: 'visible' }}>
          <defs>
            <linearGradient id="souknaSalesGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff6b4a" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ff6b4a" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((pct, idx) => {
            const y = padTop + chartHeight * (1 - pct);
            const val = Math.round(maxSales * pct);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="var(--border-color)"
                  strokeWidth="1"
                  strokeDasharray={pct > 0 && pct < 1 ? '4 4' : 'none'}
                />
                <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize="10" fill="var(--fg-muted)">
                  {val >= 1000 ? `${Math.round(val / 1000)}k` : val}
                </text>
              </g>
            );
          })}

          {areaD && <path d={areaD} fill="url(#souknaSalesGrad)" />}

          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke="var(--accent-coral)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {points.map((p, idx) => {
            const isHovered = hoveredPoint?.date === p.date;
            const showLabel = period === '7' || idx % 5 === 0 || idx === points.length - 1;

            return (
              <g key={p.date}>
                {isHovered && (
                  <line
                    x1={p.x}
                    y1={padTop}
                    x2={p.x}
                    y2={padTop + chartHeight}
                    stroke="var(--border-strong)"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                )}

                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 6 : period === '7' ? 4 : 3}
                  fill={isHovered ? 'var(--accent-coral)' : 'var(--surface)'}
                  stroke="var(--accent-coral)"
                  strokeWidth={isHovered ? 3 : 2}
                  style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
                  onMouseEnter={() => setHoveredPoint(p)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />

                {showLabel && (
                  <text
                    x={p.x}
                    y={height - 10}
                    textAnchor="middle"
                    fontSize="10"
                    fill={isHovered ? 'var(--fg)' : 'var(--fg-muted)'}
                    fontWeight={isHovered ? 700 : 500}
                  >
                    {p.label.split(' ')[0]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {hoveredPoint && (
          <div
            style={{
              position: 'absolute',
              top: Math.max(hoveredPoint.y - 68, 0),
              left: Math.min(Math.max(hoveredPoint.x - 70, 0), width - 140),
              background: 'var(--pill-bg)',
              color: 'var(--pill-fg)',
              padding: '7px 12px',
              borderRadius: 10,
              fontSize: 11,
              pointerEvents: 'none',
              zIndex: 10,
              whiteSpace: 'nowrap',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 2 }}>{hoveredPoint.label}</div>
            <div>Ventes : {formatPrice(hoveredPoint.sales)}</div>
            <div style={{ opacity: 0.75 }}>{hoveredPoint.orders} commande(s)</div>
          </div>
        )}
      </div>
    </div>
  );
}
