import React from "react";
import { Composition } from "remotion";
import { QaryatRadialV3 } from "./QaryatRadialV3";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="QaryatRadialV3"
        component={QaryatRadialV3}
        durationInFrames={9105}
        fps={30}
        width={1080}
        height={1350}
      />
    </>
  );
};
