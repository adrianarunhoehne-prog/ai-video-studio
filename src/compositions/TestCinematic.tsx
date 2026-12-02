import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {COLORS, TYPE} from '../theme/tokens';
import {EASE, tween} from '../animations/easings';
import {CameraRig} from '../camera/CameraRig';
import {ParallaxLayer} from '../camera/Parallax';
import {GradientField} from '../motion-graphics/GradientField';
import {PerspectiveGrid} from '../motion-graphics/PerspectiveGrid';
import {FilmGrain, Vignette} from '../motion-graphics/FilmLook';
import {LightSweep, Particles} from '../motion-graphics/LightSweep';
import {HudFrame} from '../motion-graphics/HudFrame';
import {KineticTitle} from '../typography/KineticTitle';
import {MaskedLine} from '../typography/MaskedLine';
import {zoomThrough} from '../transitions/zoomThrough';

// Timing (30 fps): Scene A 0–90, transition overlap 20f (70–90), Scene B 70–150 → 150f = 5s
export const TEST_TIMING = {sceneA: 90, transition: 20, sceneB: 80} as const;
export const TEST_DURATION = TEST_TIMING.sceneA + TEST_TIMING.sceneB - TEST_TIMING.transition;

const SceneA: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <CameraRig zoom={[1.0, 1.18]} rotate={[-1.2, 0.6]} y={[30, -20]} shake={3} durationInFrames={TEST_TIMING.sceneA}>
        <ParallaxLayer depth={0.2}>
          <GradientField />
        </ParallaxLayer>
        <ParallaxLayer depth={0.5} travelY={-60}>
          <PerspectiveGrid horizon={62} />
        </ParallaxLayer>
        <ParallaxLayer depth={1} travelX={220}>
          <Particles count={45} seed="fg" size={9} />
        </ParallaxLayer>
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 36, flexDirection: 'column'}}>
          <MaskedLine text="Cinematic Test · 001" delay={4} size={40} color={COLORS.accent2} bar={COLORS.accent} font={TYPE.mono} />
          <KineticTitle text="AI VIDEO" delay={8} size={230} />
          <KineticTitle text="STUDIO" delay={18} size={230} color={COLORS.accent} />
          <div style={{width: tween(frame, [26, 60], [0, 620], EASE.outExpo), height: 4, background: COLORS.paper, opacity: 0.8}} />
        </AbsoluteFill>
        <LightSweep start={30} duration={30} />
      </CameraRig>
    </AbsoluteFill>
  );
};

const SceneB: React.FC = () => {
  const frame = useCurrentFrame();
  const count = Math.round(tween(frame, [10, 40], [0, 1080], EASE.outExpo));
  return (
    <AbsoluteFill>
      <CameraRig zoom={[1.12, 1.0]} x={[-40, 40]} rotate={[1.5, 0]} durationInFrames={TEST_TIMING.sceneB}>
        <GradientField colors={[COLORS.accent2, COLORS.violet, COLORS.gold]} base={COLORS.night} intensity={0.45} speed={1.6} />
        <PerspectiveGrid color={COLORS.accent} horizon={30} speed={-3} opacity={0.18} />
        <Particles count={30} seed="b" size={6} />
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 28}}>
          <KineticTitle text="SYSTEM" delay={2} size={200} stagger={1} />
          <KineticTitle text="ONLINE" delay={8} size={200} stagger={1} color={COLORS.accent2} exitAt={68} />
          <div style={{fontFamily: TYPE.mono, color: COLORS.paper, fontSize: 46, letterSpacing: 6, opacity: interpolate(frame, [14, 28], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
            {count}×1920 · 30 FPS · H.264
          </div>
        </AbsoluteFill>
        <HudFrame label="RENDER CHECK" delay={6} />
      </CameraRig>
    </AbsoluteFill>
  );
};

export const TestCinematic: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [TEST_DURATION - 10, TEST_DURATION], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeIn = interpolate(frame, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: COLORS.ink}}>
      <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>
        <TransitionSeries>
          <TransitionSeries.Sequence durationInFrames={TEST_TIMING.sceneA}>
            <SceneA />
          </TransitionSeries.Sequence>
          <TransitionSeries.Transition presentation={zoomThrough({flash: '#ffffff'})} timing={linearTiming({durationInFrames: TEST_TIMING.transition})} />
          <TransitionSeries.Sequence durationInFrames={TEST_TIMING.sceneB}>
            <SceneB />
          </TransitionSeries.Sequence>
        </TransitionSeries>
      </AbsoluteFill>
      <Vignette />
      <FilmGrain />
      {/* Sound design: bed + riser into the cut + impact on the flash + UI ticks */}
      <Audio src={staticFile('audio/sfx/drone.wav')} volume={(f) => interpolate(f, [0, 10, 135, 150], [0, 0.7, 0.7, 0], {extrapolateRight: 'clamp'})} />
      <Sequence from={52}><Audio src={staticFile('audio/sfx/whoosh.wav')} volume={0.9} /></Sequence>
      <Sequence from={78}><Audio src={staticFile('audio/sfx/impact.wav')} volume={1} /></Sequence>
      {[8, 18, 96, 104].map((f) => (
        <Sequence key={f} from={f}><Audio src={staticFile('audio/sfx/tick.wav')} volume={0.6} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};
