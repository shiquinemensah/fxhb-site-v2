import { useNavigate } from "react-router-dom";
import "./PageBackButton.css";

export default function PageBackButton({ fallback = "/dashboard", label = "Back" }) {
  const navigate = useNavigate();

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate(fallback);
  }

  return (
    <button className="pageBackBtn" type="button" onClick={handleBack}>
      <span aria-hidden="true">←</span>
      <span>{label}</span>
    </button>
  );
}
