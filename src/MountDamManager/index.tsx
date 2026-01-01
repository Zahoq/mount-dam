import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  MountDamContext,
  MountDamContextValue,
} from "./subcomponents/MountDamContext";

type MountDamManagerProps = {
  /**
   * Condition that determines if the nodes should be mounted or not.
   * If true, all nodes should be mounted.
   * If false, only nodes defined by nodesToKeepMounted should remain mounted.
   */
  condition: boolean;
  children: ReactNode;
};

export const MountDamManager = ({
  condition,
  children,
}: MountDamManagerProps) => {
  const nodesToKeepMountedRef = useRef<string[] | undefined>(undefined);
  const [nodesToKeepMounted, setNodesToKeepMounted] = useState<
    string[] | undefined
  >();

  const onNodeFocus = useCallback((ids: string[]) => {
    nodesToKeepMountedRef.current = ids;
  }, []);

  /**
   * Called when condition changes state from true to false. Unmounts all nodes not reported by last call of `onNodeFocus`.
   * @param ids - Array of ids of the nodes in the hierarchy that got focused.
   * @returns void
   */
  const onDamClose = useCallback((ids?: string[]) => {
    setNodesToKeepMounted(ids);
  }, []);

  /**
   * Called when conditiona changes state from false to true. Mounts all previously unmounted nodes by the MountDamManager.
   * @returns void
   */
  const onDamOpen = useCallback(() => {
    setNodesToKeepMounted(undefined);
  }, []);

  useEffect(() => {
    if (!condition) {
      onDamClose(nodesToKeepMountedRef.current);
    } else {
      onDamOpen();
    }
  }, [condition, onDamClose, onDamOpen]);

  const value: MountDamContextValue = useMemo(
    () => ({
      onNodeFocus,
      nodesToKeepMounted,
    }),
    [onNodeFocus, nodesToKeepMounted]
  );

  return (
    <MountDamContext.Provider value={value}>
      {children}
    </MountDamContext.Provider>
  );
};
