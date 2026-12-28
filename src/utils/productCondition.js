export const PRODUCT_CONDITIONS = [
  { value: 'new', label: 'Neuf' },
  { value: 'like_new', label: 'Comme neuf' },
  { value: 'good', label: 'Bon état' },
  { value: 'used', label: 'Occasion' },
];

const CONDITION_MAP = {
  new: {
    value: 'new',
    label: 'Neuf',
    isNew: true,
    badgeBg: 'rgba(15, 23, 42, 0.82)',
    badgeColor: '#ffffff',
    badgeBorder: 'rgba(255, 255, 255, 0.2)',
    pillBg: 'var(--status-success-bg)',
    pillColor: 'var(--status-success-fg)',
    pillBorder: 'var(--status-success-border)',
  },
  like_new: {
    value: 'like_new',
    label: 'Comme neuf',
    isNew: false,
    badgeBg: 'rgba(255, 255, 255, 0.94)',
    badgeColor: '#0f172a',
    badgeBorder: 'rgba(15, 23, 42, 0.14)',
    pillBg: 'var(--status-info-bg)',
    pillColor: 'var(--status-info-fg)',
    pillBorder: 'var(--status-info-border)',
  },
  good: {
    value: 'good',
    label: 'Bon état',
    isNew: false,
    badgeBg: 'rgba(255, 255, 255, 0.94)',
    badgeColor: '#0f172a',
    badgeBorder: 'rgba(15, 23, 42, 0.14)',
    pillBg: 'var(--status-warning-bg)',
    pillColor: 'var(--status-warning-fg)',
    pillBorder: 'var(--status-warning-border)',
  },
  used: {
    value: 'used',
    label: 'Occasion',
    isNew: false,
    badgeBg: 'rgba(255, 255, 255, 0.94)',
    badgeColor: '#0f172a',
    badgeBorder: 'rgba(15, 23, 42, 0.14)',
    pillBg: 'var(--status-warning-bg)',
    pillColor: 'var(--status-warning-fg)',
    pillBorder: 'var(--status-warning-border)',
  },
};

export function getConditionMeta(condition) {
  return CONDITION_MAP[condition] || CONDITION_MAP.new;
}
