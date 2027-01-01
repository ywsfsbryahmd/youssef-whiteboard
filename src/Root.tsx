import React from "react";
import { Composition } from "remotion";
import { TestWhiteboard } from "./TestWhiteboard";
import { DemoInfiniteCanvas } from "./scenes/DemoInfiniteCanvas";
import { QaryatElMasryFull } from "./scenes/QaryatElMasryFull";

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
      <Composition
        id="QaryatElMasryFull"
        component={QaryatElMasryFull}
        durationInFrames={9105}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
