import "./AppBackground.css";

export default function AppBackground() {
  return (
    <>
      <div className="appBackground" aria-hidden="true">
        {Array.from({ length: 29 }).map((_, index) => (
          <span key={index} />
        ))}
      </div>
      <div className="appBackgroundOverlay" aria-hidden="true" />
    </>
  );
}
