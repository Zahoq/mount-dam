import { createContext, useContext } from "react";

export type MountDamContextValue = {
  /**
   * Called when node in hierarchy gets focused. Imagine tree of components, for example:
   * Home Screen -> Carousel1 -> Card1-1
   *                           -> Card1-2
   *                Carousel2 -> Card2-1
   *                           -> Card2-2
   *
   * If Card1-1 gets focused, it will call onNodeFocus with ["Carousel1", "Card1-1"],
   * If Card1-2 gets focused, it will call onNodeFocus with ["Carousel1", "Card1-2"],
   * If Card2-1 gets focused, it will call onNodeFocus with ["Carousel2", "Card2-1"],
   * If Card2-2 gets focused, it will call onNodeFocus with ["Carousel2", "Card2-2"],
   *
   * Information is propagated through nodes in hierarchy, from bottom to top, then used in root component.
   * For more info about the purpose check MountDamManager documentation.
   * @param ids - Array of ids of the nodes in the hierarchy taht got focused.
   * @returns void
   */
  onNodeFocus: (ids: string[]) => void;
  /**
   * Array of ids of the nodes in the hierarchy taht should be kept mounted when condition is not meet.
   * if undefined, all nodes should remain mounted.
   */
  nodesToKeepMounted: string[] | undefined;
};

export const MountDamContext = createContext<MountDamContextValue | null>(null);

export const useMountDamContext = () => {
  const context = useContext(MountDamContext);
  if (!context) {
    throw new Error(
      "useMountDamContext must be used within a MountDamContextProvider"
    );
  }
  return context;
};
