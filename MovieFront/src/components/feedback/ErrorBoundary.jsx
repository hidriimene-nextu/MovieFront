// attrape les crash react et affiche un message simple
import { Component } from "react";
import i18n from "../../i18n";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(err) {
    return { hasError: true, message: err?.message || i18n.t("errorBoundary.unknown") };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1rem",
            color: "var(--text-muted)",
            fontFamily: "var(--font)",
            padding: "2rem",
            textAlign: "center",
          }}
        >
          <span style={{ fontSize: "3rem" }} aria-hidden="true">
            !
          </span>
          <p style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text)" }}>
            {i18n.t("errorBoundary.title")}
          </p>
          <p style={{ fontSize: "0.875rem" }}>{this.state.message}</p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            {i18n.t("errorBoundary.reload")}
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
