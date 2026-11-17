import React from "react";

export default class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error no controlado en la interfaz:", error, errorInfo);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <main className="auth-page">
        <section className="card form" role="alert">
          <h1>Ocurrió un error</h1>
          <p>La aplicación no pudo mostrar esta pantalla.</p>
          <pre>{this.state.error.message}</pre>
          <button type="button" className="primary" onClick={() => window.location.reload()}>
            Recargar
          </button>
        </section>
      </main>
    );
  }
}
