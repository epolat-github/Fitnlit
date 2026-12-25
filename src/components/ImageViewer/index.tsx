import { ReactNode, useCallback, useMemo, useRef, useState } from "react";
import { useWindowDimensions } from "react-native";
import { SharedValue, useSharedValue } from "react-native-reanimated";

import { ImageViewerContext } from "./ImageViewerContext";
import ImageViewerThumbnail from "./ImageViewerThumbnail";
import Viewer from "./Viewer";
import { Rect, Size, ViewerImage, ViewRef } from "./types";

export { useThumbnailScroll } from "./useThumbnailScroll";
export { ImageViewerThumbnail };
export type { ViewerImage };

const measure = (view?: ViewRef) =>
  new Promise<Rect | undefined>((resolve) => {
    if (!view) {
      resolve(undefined);
      return;
    }

    view.measureInWindow((x, y, width, height) =>
      resolve(width > 0 && height > 0 ? { x, y, width, height } : undefined),
    );
  });

interface ImageViewerProps {
  images: ViewerImage[];
  /**
   * Is given the image that is shown, in between two while it is swiped and -1
   * when the viewer is closed. See useThumbnailScroll.
   */
  position?: SharedValue<number>;
  /** Has an ImageViewerThumbnail for the images, anywhere inside. */
  children: ReactNode;
}

/**
 * Shows images on the whole screen: they grow out of their thumbnails over the
 * blurred page. Can be pinched, tapped twice, swiped to the next one and pulled
 * away to close.
 */
const ImageViewer: React.FC<ImageViewerProps> = ({
  images,
  position,
  children,
}) => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  const thumbnails = useRef(new Map<number, ViewRef>());
  const hiddenIndex = useSharedValue(-1);
  const [sizes, setSizes] = useState<Record<number, Size>>({});
  const [opened, setOpened] = useState<{
    index: number;
    rect: Rect;
    radius: number;
  }>();

  const setSize = useCallback((index: number, size: Size) => {
    setSizes((prev) =>
      prev[index]?.width === size.width && prev[index]?.height === size.height
        ? prev
        : { ...prev, [index]: size },
    );
  }, []);

  const open = useCallback(async (index: number, radius: number) => {
    const rect = await measure(thumbnails.current.get(index));

    if (rect) setOpened({ index, rect, radius });
  }, []);

  const measureThumbnail = async (index: number) => {
    const rect = await measure(thumbnails.current.get(index));

    if (!rect) return undefined;

    const isOnScreen =
      rect.x < screenWidth &&
      rect.x + rect.width > 0 &&
      rect.y < screenHeight &&
      rect.y + rect.height > 0;

    return isOnScreen ? rect : undefined;
  };

  const context = useMemo(
    () => ({ images, hiddenIndex, thumbnails, setSize, open }),
    [images, hiddenIndex, setSize, open],
  );

  return (
    <ImageViewerContext.Provider value={context}>
      {children}
      {opened && (
        <Viewer
          images={images}
          initialIndex={opened.index}
          initialRect={opened.rect}
          thumbnailRadius={opened.radius}
          sizes={sizes}
          hiddenIndex={hiddenIndex}
          onSizeChange={setSize}
          position={position}
          measureThumbnail={measureThumbnail}
          onClosed={() => setOpened(undefined)}
        />
      )}
    </ImageViewerContext.Provider>
  );
};

export default ImageViewer;
