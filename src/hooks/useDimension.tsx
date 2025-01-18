import { RefObject, useCallback, useEffect, useState } from "react";

interface Dimensions {
  width: number;
  height: number;
  top: number;
  left: number;
  right: number;
  bottom: number;
  x: number;
  y: number;
}

export const useDimension = <T extends HTMLElement>(ref: RefObject<T>) => {
  const [dimensions, setDimensions] = useState<Dimensions | null>(null);

  const getDimensions = useCallback(() => {
    if (!ref.current) return null;

    const rect = ref.current.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
      top: rect.top,
      left: rect.left,
      right: rect.right,
      bottom: rect.bottom,
      x: rect.x,
      y: rect.y,
    };
  }, [ref]);

  useEffect(() => {
    if (!ref.current) return;

    // Update dimensions initially
    setDimensions(getDimensions());

    // Create ResizeObserver instance
    const resizeObserver = new ResizeObserver(() => {
      setDimensions(getDimensions());
    });

    // Start observing the element
    resizeObserver.observe(ref.current);

    // Clean up
    return () => {
      resizeObserver.disconnect();
    };
  }, [ref, getDimensions]);

  return dimensions;
};
