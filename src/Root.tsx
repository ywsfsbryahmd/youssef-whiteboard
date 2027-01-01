import React from "react";
import { Composition } from "remotion";
import { QaryatProV2 } from "./pro/QaryatProV2";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="QaryatProV2"
        component={QaryatProV2}
        durationInFrames={9105}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
