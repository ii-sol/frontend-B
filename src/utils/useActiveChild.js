import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { setActiveChild } from "../store/reducers/Auth/user";

export function useActiveChild(children) {
  const dispatch = useDispatch();
  const selected = useSelector((state) => state.user.selectedChildSn);
  const [params, setParams] = useSearchParams();
  const requested = params.get("childId");
  const child = children.find(({ id }) => id === (requested ?? String(selected)));

  useEffect(() => {
    if (requested && child && child.id !== String(selected)) dispatch(setActiveChild(child));
  }, [child, dispatch, requested, selected]);

  function select(member) {
    dispatch(setActiveChild(member));
    if (requested !== null) {
      const next = new URLSearchParams(params);
      next.delete("childId");
      next.delete("orderId");
      setParams(next, { replace: true });
    }
  }

  return { child, select };
}
