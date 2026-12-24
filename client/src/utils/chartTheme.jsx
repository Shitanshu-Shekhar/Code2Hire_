export const CHART_TOOLTIP_STYLE = {
  backgroundColor: 'var(--chart-tooltip-bg)',
  border: '1px solid var(--border-strong)',
  borderRadius: '8px',
  fontSize: '12px',
  color: 'var(--ink)',
  boxShadow: 'var(--shadow-elevated)',
};

export const CHART_TOOLTIP_ITEM_STYLE = {
  color: 'var(--ink)',
};

export const CHART_TOOLTIP_LABEL_STYLE = {
  color: 'var(--ink-secondary)',
  fontWeight: 600,
  marginBottom: '2px',
};

export const CHART_CURSOR_BAR = {
  fill: 'var(--chart-cursor)',
};

export const CHART_AXIS_TICK = {
  fontSize: 11,
  fill: 'var(--ink-muted)',
};

export function renderChartLegendText(value) {
  return <span style={{ color: 'var(--ink-secondary)' }}>{value}</span>;
}
