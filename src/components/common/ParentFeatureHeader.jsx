import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import "./parent-feature.css";

export default function ParentFeatureHeader({ title, actions }) {
  return (
    <header className="parent-feature-header">
      <Link to="/" className="isol-back-link"><LuArrowLeft aria-hidden="true" />홈으로</Link>
      <div className="paper-between parent-feature-heading">
        <h1>{title}</h1>
        {actions && <div className="parent-feature-actions">{actions}</div>}
      </div>
    </header>
  );
}
