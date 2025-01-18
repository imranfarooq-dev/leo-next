import classNames from "classnames";
import {
  ChangeEvent,
  FunctionComponent,
  MutableRefObject,
  PropsWithChildren,
  useCallback,
  useMemo,
  useState,
} from "react";
import { ControlButton } from "@/components/document/image-viewer/control-panel/ControlButton";
import Hand from "@/assets/icon/hand.svg";
import ColumnSpacing from "@/assets/icon/column-spacing.svg";
import Resize from "@/assets/icon/resize.svg";
import CircularMinus from "@/assets/icon/circular-minus.svg";
import CircularAdd from "@/assets/icon/circular-add.svg";
import { Viewer } from "openseadragon";
import { MAX_IMAGE_ZOOM_LIMIT, MIN_IMAGE_ZOOM_LIMIT } from "@/shared/constants";

type Props = {
  viewerRef: MutableRefObject<Viewer | null>;
};

export const ControlPanel: FunctionComponent<PropsWithChildren<Props>> = ({
  viewerRef,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [enablePanning, setEnablePanning] = useState<boolean>(true);

  const togglePanning = useCallback(() => {
    if (!viewerRef.current) return;
    setEnablePanning((prev) => !prev);
    viewerRef.current.setMouseNavEnabled(!enablePanning);
  }, [enablePanning, viewerRef]);

  const updateZoomLevel = useCallback(
    (level?: number) => {
      if (!viewerRef.current) return;
      const currentZoom = viewerRef.current.viewport.getZoom();
      setZoomLevel(level ?? currentZoom);
    },
    [viewerRef],
  );

  const handleResetClick = useCallback(() => {
    if (!viewerRef.current) return;
    viewerRef.current.viewport.goHome();
    updateZoomLevel();
  }, [updateZoomLevel, viewerRef]);

  const toggleFullScreen = useCallback(() => {
    if (!viewerRef.current) return;
    viewerRef.current.setFullScreen(!viewerRef.current.isFullPage());
  }, [viewerRef]);

  const handleZoom = useCallback(
    (zoomFactor: number) => {
      if (!viewerRef.current) return;
      viewerRef.current.viewport.zoomBy(zoomFactor);
      viewerRef.current.viewport.applyConstraints();
      updateZoomLevel();
    },
    [updateZoomLevel, viewerRef],
  );

  const handleSliderChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!viewerRef.current) return;
    const newZoomLevel = parseFloat(event.target.value);
    viewerRef.current.viewport.zoomTo(newZoomLevel);
    updateZoomLevel(newZoomLevel);
  };

  const controlButtons = useMemo(
    () => [
      { onClick: togglePanning, icon: Hand, isActive: enablePanning },
      { onClick: handleResetClick, icon: ColumnSpacing, isActive: false },
      { onClick: toggleFullScreen, icon: Resize, isActive: false },
    ],
    [enablePanning, handleResetClick, togglePanning, toggleFullScreen],
  );

  return (
    <div
      className={classNames(
        "flex items-center justify-between border-b px-4 py-2",
      )}
    >
      <div className={classNames("flex gap-0.5")}>
        {controlButtons.map((button, index) => (
          <ControlButton
            key={`button-${index}`}
            icon={button.icon}
            isActive={button.isActive}
            onClick={button.onClick}
          />
        ))}
      </div>
      <div className={classNames("flex items-center gap-1")}>
        <ControlButton
          icon={CircularMinus}
          isActive={false}
          onClick={() => handleZoom(0.8)}
          className={classNames("rounded-full")}
        />
        <input
          min={MIN_IMAGE_ZOOM_LIMIT}
          max={MAX_IMAGE_ZOOM_LIMIT}
          step={0.01}
          value={zoomLevel}
          onChange={handleSliderChange}
          type={"range"}
          className={classNames(
            "h-1.5 w-20 bg-muted-foreground accent-primary",
          )}
        />
        <ControlButton
          icon={CircularAdd}
          isActive={false}
          onClick={() => handleZoom(1.2)}
          className={classNames("rounded-full")}
        />
      </div>
    </div>
  );
};
