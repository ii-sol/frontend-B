import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { setActiveChild } from "../store/reducers/Auth/user";

export function useActiveChild(children) {
  const dispatch = useDispatch();
  const selected = useSelector((state) => state.user.selectedChildSn);
  const [params, setParams] = useSearchParams();
  const requested = params.get("childId");
  const matching = children.find(({ id }) => id === (requested ?? String(selected)));
  const child = matching ?? (requested === null && children.length === 1 ? children[0] : undefined);
  const switching = Boolean(child && child.id !== String(selected));

  useEffect(() => {
    if (switching) dispatch(setActiveChild(child));
  }, [child, dispatch, switching]);

  function select(member) {
    dispatch(setActiveChild(member));
    if (requested !== null) {
      const next = new URLSearchParams(params);
      next.delete("childId");
      next.delete("orderId");
      setParams(next, { replace: true });
    }
  }

  return { child, select, switching };
}
