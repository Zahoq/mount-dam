import { ComponentType, useCallback, useId, useMemo } from "react";
import {
  MountDamContext,
  MountDamContextValue,
  useMountDamContext,
} from "../MountDamManager/subcomponents/MountDamContext";

export const MountDamNodeHOC = <T extends object>(
  WrappedComponent: ComponentType<T>
) => {
  const Wrapper = (props: T) => {
    const id = useId();
    const { onNodeFocus: onHigherNodeFocus, nodesToKeepMounted } =
      useMountDamContext();

    const onNodeFocus = useCallback(
      (ids: string[]) => {
        ids.push(id);
        onHigherNodeFocus(ids);
      },
      [id, onHigherNodeFocus]
    );

    const value: MountDamContextValue = useMemo(
      () => ({
        onNodeFocus,
        nodesToKeepMounted,
      }),
      [onNodeFocus, nodesToKeepMounted]
    );

    const shouldMount = useMemo(() => {
      return !nodesToKeepMounted || nodesToKeepMounted.includes(id);
    }, [id, nodesToKeepMounted]);

    if (!shouldMount) {
      return null;
    }

    return (
      <MountDamContext.Provider value={value}>
        <WrappedComponent {...props} />
      </MountDamContext.Provider>
    );
  };
  Wrapper.displayName = `MountDamNodeHOC(${
    WrappedComponent.displayName || WrappedComponent.name || "Component"
  })`;
  return Wrapper;
};
