import React from "react";
import { Composition } from "remotion";
import { QaryatProV3 } from "./pro/QaryatProV3";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="QaryatProV3"
        component={QaryatProV3}
        durationInFrames={9105}
        fps={30}
        width={1080}
        height={1350}
      />
    </>
  );
};
