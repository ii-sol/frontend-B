import { useOutletContext } from "react-router-dom";
import RegularAllowanceForm from "./RegularAllowanceForm";

export default function Registration() {
  return <RegularAllowanceForm child={useOutletContext()} />;
}
