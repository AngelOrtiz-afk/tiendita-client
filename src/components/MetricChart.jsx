import React, { useEffect, useRef } from "react";
import { BarController, BarElement, CategoryScale, Chart, LinearScale, Tooltip } from "chart.js";
import { useTheme } from "../context/ThemeContext";

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

export default function MetricChart({ title, description, rows, unit, format, color, horizontal = false }) {
  const canvas = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (!canvas.current) return;
    const styles = getComputedStyle(canvas.current);
    const text = theme === "dark" ? "#cbd5e1" : "#475569";
    const grid = theme === "dark" ? "#475569" : "#e5e7eb";
    const accent = styles.getPropertyValue(`--chart-${color}`).trim();
    const numericAxis = horizontal ? "x" : "y";
    const categoryAxis = horizontal ? "y" : "x";
    const chart = new Chart(canvas.current, {
      type: "bar",
      data: {
        labels: rows.map(({ label }) => label),
        datasets: [{
          label: unit,
          data: rows.map(({ value }) => value),
          backgroundColor: accent,
          borderRadius: 4,
          maxBarThickness: 38,
        }],
      },
      options: {
        indexAxis: categoryAxis,
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        locale: "es-CL",
        interaction: { mode: "nearest", axis: categoryAxis, intersect: false },
        scales: {
          [numericAxis]: {
            beginAtZero: true,
            grid: { color: grid },
            ticks: { color: text, precision: 0, callback: format },
          },
          [categoryAxis]: {
            grid: { display: false },
            ticks: {
              color: text,
              maxRotation: horizontal ? 0 : 45,
              callback(value) {
                const label = this.getLabelForValue(value);
                return horizontal && label.length > 16 ? `${label.slice(0, 15)}…` : label;
              },
            },
          },
        },
        plugins: {
          tooltip: { callbacks: { label: ({ raw }) => `${unit}: ${format(raw)}` } },
        },
      },
    });
    return () => chart.destroy();
  }, [color, format, horizontal, rows, theme, unit]);

  return (
    <section className="card metric-chart">
      <h2>{title}</h2>
      <p>{description}</p>
      {rows.length === 0 ? (
        <p className="empty">No hay datos para este gráfico.</p>
      ) : (
        <>
          <div className="metric-chart-canvas">
            <canvas ref={canvas} role="img" aria-label={title} />
          </div>
          <details className="metric-chart-data">
            <summary>Ver datos</summary>
            <dl>
              {rows.map(({ key, label, value }) => (
                <div key={key}><dt>{label}</dt><dd>{format(value)}</dd></div>
              ))}
            </dl>
          </details>
        </>
      )}
    </section>
  );
}
