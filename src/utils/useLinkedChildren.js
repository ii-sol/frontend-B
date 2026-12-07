import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { readLinkedChildren } from "../services/user";
import { setLinkedChildren } from "../store/reducers/Auth/user";
import { useResource } from "./useResource";

export function useLinkedChildren(viewer) {
  const dispatch = useDispatch();
  const viewerId = viewer ? String(viewer) : null;
  const resource = useResource(viewerId, readLinkedChildren);
  const children = resource.data;

  useEffect(() => {
    if (children) dispatch(setLinkedChildren({ viewerId, children }));
  }, [children, dispatch, viewerId]);

  return resource;
}
