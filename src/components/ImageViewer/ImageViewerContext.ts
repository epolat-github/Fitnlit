import { createContext, RefObject, useContext } from "react";
import { SharedValue } from "react-native-reanimated";

import { Size, ViewerImage, ViewRef } from "./types";

interface ImageViewerContextType {
  images: ViewerImage[];
  /** The thumbnail whose image is in the viewer now, -1 when it is closed. */
  hiddenIndex: SharedValue<number>;
  thumbnails: RefObject<Map<number, ViewRef>>;
  setSize: (index: number, size: Size) => void;
  open: (index: number, radius: number) => void;
}

export const ImageViewerContext = createContext<
  ImageViewerContextType | undefined
>(undefined);

export const useImageViewerContext = () => {
  const context = useContext(ImageViewerContext);

  if (context === undefined) {
    throw new Error("ImageViewerThumbnail must be used within an ImageViewer");
  }

  return context;
};
