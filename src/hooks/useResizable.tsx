import {
  useState,
  useRef,
  useCallback,
  useEffect,
  MouseEvent as ReactMouseEvent,
} from "react";
import { useIsMounted, useLocalStorage, useScreen } from "usehooks-ts";

type Dimensions = {
  width: number;
  height: number;
  isOpen?: boolean;
};

type Props = {
  horizontalDragDirection?: "left" | "right";
  size: {
    minWidth?: number | string;
    minHeight?: number | string;
    maxWidth?: number | string;
    maxHeight?: number | string;
    initialWidth?: number;
    initialHeight?: number;
  };
  panelKey?: string;
  defaultIsOpen?: boolean;
};

export const useResizable = ({
  horizontalDragDirection = "left",
  size,
  panelKey,
  defaultIsOpen = true,
}: Props) => {
  const {
    minWidth = 0,
    minHeight = 0,
    maxWidth = 500,
    maxHeight = 500,
    initialWidth = 0,
    initialHeight = 0,
  } = size;

  const [dimensions, setDimensions] = useState<Dimensions>({
    width: initialWidth,
    height: initialHeight,
    isOpen: defaultIsOpen,
  });

  const resizableRef = useRef<HTMLDivElement | null>(null);
  const screenSize = useScreen();
  const isMounted = useIsMounted();
  const [localDimensions, setLocalDimension] = useLocalStorage<Dimensions>(
    panelKey ?? "",
    {
      width: initialWidth,
      height: initialHeight,
      isOpen: defaultIsOpen,
    },
  );

  const parseSize = useCallback(
    (value: number | string, parentSize: number): number => {
      if (typeof value === "string" && value.endsWith("%")) {
        return (parseFloat(value) / 100) * parentSize;
      }
      return typeof value === "number" ? value : parseFloat(value);
    },
    [],
  );

  const updateDimensions = useCallback(
    (newDimensions: Dimensions) => {
      setDimensions(newDimensions);
      if (!isMounted()) return;

      setLocalDimension(newDimensions);
    },
    [isMounted, setLocalDimension],
  );

  const handleMouseDown = useCallback(
    (e: ReactMouseEvent<HTMLDivElement>) => {
      e.preventDefault();

      const parentElement = resizableRef.current?.parentElement;
      const parentWidth = parentElement
        ? parentElement.clientWidth
        : screenSize?.width ?? window.innerWidth;
      const parentHeight = parentElement
        ? parentElement.clientHeight
        : screenSize?.height ?? window.innerHeight;

      const startWidth = dimensions.width;
      const startHeight = dimensions.height;
      const startX = e.clientX;
      const startY = e.clientY;

      const onMouseMove = (event: MouseEvent) => {
        const newWidth =
          horizontalDragDirection === "left"
            ? startWidth + (event.clientX - startX)
            : startWidth - (event.clientX - startX);
        const newHeight = startHeight + (event.clientY - startY);

        const newDimensions = {
          width: Math.min(
            Math.max(newWidth, parseSize(minWidth, parentWidth)),
            parseSize(maxWidth, parentWidth),
          ),
          height: Math.min(
            Math.max(newHeight, parseSize(minHeight, parentHeight)),
            parseSize(maxHeight, parentHeight),
          ),
          isOpen: dimensions.isOpen,
        };

        updateDimensions(newDimensions);
      };

      const onMouseUp = () => {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
      };

      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    },
    [
      screenSize?.width,
      screenSize?.height,
      dimensions,
      horizontalDragDirection,
      minWidth,
      maxWidth,
      minHeight,
      maxHeight,
      parseSize,
      updateDimensions,
    ],
  );

  useEffect(() => {
    if (!isMounted() && panelKey) return;

    try {
      if (!localDimensions) return;
      setDimensions(localDimensions);
    } catch (error) {
      console.error("Error reading from localStorage:", error);
    }
  }, [isMounted, localDimensions, panelKey]);

  return {
    resizableRef,
    dimensions,
    handleMouseDown,
    updateDimensions,
  };
};
