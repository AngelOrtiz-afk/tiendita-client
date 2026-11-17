import React from "react";
import { useTheme } from "../context/ThemeContext";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const darkMode = theme === "dark";
  const label = `Cambiar a modo ${darkMode ? "claro" : "oscuro"}`;

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={toggleTheme}
    >
      {darkMode ? "☀" : "☾"}
    </button>
  );
}
