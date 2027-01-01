import React from "react";
import { Composition } from "remotion";
import { QaryatProWidescreen } from "./pro/QaryatProWidescreen";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="QaryatProWidescreen"
        component={QaryatProWidescreen}
        durationInFrames={9105}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
