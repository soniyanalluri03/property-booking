
import "./Loader.css";

export default function Loader({ fullScreen = false, text = "" }) {
  return (
    <div
      className={`stayluxe-loader-container ${
        fullScreen ? "loader-fullscreen" : "loader-inline"
      }`}
    >
      <div className="stayluxe-loader">
        <div className="loader-ring one" />
        <div className="loader-ring two" />
        <div className="loader-ring three" />

        {/* StayLuxe logo in the center */}
        <div className="loader-logo">
          <img src="/icon.png" alt="StayLuxe" />
        </div>
      </div>

      {text && (
        <p className="loader-text">{text}</p>
      )}
    </div>
  );
}
