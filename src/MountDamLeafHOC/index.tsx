import { ComponentType, useId, useCallback, useMemo } from "react";
import { useMountDamContext } from "../MountDamManager/subcomponents/MountDamContext";

export const MountDamLeafHOC = <T extends { onFocus?: unknown }>(
  WrappedComponent: ComponentType<T>
) => {
  const Wrapper = (props: T) => {
    const id = useId();
    const { onNodeFocus, nodesToKeepMounted } = useMountDamContext();
    const onFocusProps = props.onFocus;
    const onFocus = useCallback(
      (...args: unknown[]) => {
        onNodeFocus([id]);
        if (typeof onFocusProps === "function") {
          onFocusProps(...args);
        }
      },
      [id, onFocusProps, onNodeFocus]
    );

    const shouldMount = useMemo(() => {
      return !nodesToKeepMounted || nodesToKeepMounted.includes(id);
    }, [id, nodesToKeepMounted]);

    if (!shouldMount) {
      return null;
    }

    return <WrappedComponent {...props} onFocus={onFocus} />;
  };
  Wrapper.displayName = `MountDamLeafHOC(${
    WrappedComponent.displayName || WrappedComponent.name || "Component"
  })`;
  return Wrapper;
};
