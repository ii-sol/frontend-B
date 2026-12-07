import { Link } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import "./parent-feature.css";

export default function ParentFeatureHeader({ title, actions, illustration, backTo = "/", backLabel = "홈으로" }) {
  return (
    <header className="parent-feature-header">
      <Link to={backTo} className="isol-back-link"><LuArrowLeft aria-hidden="true" />{backLabel}</Link>
      <div className="parent-feature-heading">
        <div className="parent-feature-heading-content">
          <h1>{title}</h1>
          {actions && <div className="parent-feature-actions">{actions}</div>}
        </div>
        {illustration && <img className="parent-feature-character" src={illustration} alt="" />}
      </div>
    </header>
  );
}
