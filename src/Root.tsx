import React from "react";
import { Composition } from "remotion";
import { TestWhiteboard } from "./TestWhiteboard";
import { DemoInfiniteCanvas } from "./scenes/DemoInfiniteCanvas";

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
      <Composition
        id="DemoInfiniteCanvas"
        component={DemoInfiniteCanvas}
        durationInFrames={360}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
