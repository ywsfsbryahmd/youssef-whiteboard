import React from "react";
import { Composition } from "remotion";
import { TestWhiteboard } from "./TestWhiteboard";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TestWhiteboard"
        component={TestWhiteboard}
        durationInFrames={150}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
