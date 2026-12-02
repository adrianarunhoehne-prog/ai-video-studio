import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing} from 'remotion';
import {COLORS, SAFE, TYPE} from '../../theme/tokens';
import {Reframe} from '../../camera/Reframe';
import {LayerSplit} from '../../camera/LayerSplit';
import {GradientField} from '../../motion-graphics/GradientField';
import {FilmGrain, Vignette} from '../../motion-graphics/FilmLook';
import {Polaroid} from '../../motion-graphics/Polaroid';
import {ShutterFlash} from '../../motion-graphics/ShutterFlash';
import {SplitScreen} from '../../motion-graphics/SplitScreen';
import {ImpactFrame} from '../../motion-graphics/ImpactFrame';
import {TrackerBox, type TrackKey} from '../../motion-graphics/TrackerBox';
import {KineticTitle} from '../../typography/KineticTitle';
import {ElegantLine} from '../../typography/ElegantLine';
import {SlamText} from '../../typography/SlamText';
import {MeanwhileBrand, StoryTag} from '../../series/meanwhile/MeanwhileBrand';

/* GTA: MEANWHILE… – Episode 001 ("Selfie vs. Fight")
 * All footage: user's own capture (public/gameplay/meanwhile-001.mp4) → prepare.sh → public/gameplay/mw001/.
 * All music/SFX: synthesized in-house (tools/synth_audio.py, scripts/generate-sfx.sh).
 * Timeline (30 fps): HOOK 0–90 · STORY A 90–210 · MEANWHILE 210–357 · FINALE 357–448 (loops to 0)
 */
const g = (f: string) => staticFile(`gameplay/mw001/${f}`);
const sfx = (f: string) => staticFile(`audio/sfx/${f}`);
const mus = (f: string) => staticFile(`audio/music/${f}`);

export const T = {
  hook: 0, freeze: 8, split: 14, hookOut: 82,
  storyA: 90, polEnd: 133, scratch: 204,
  mw: 210, faceoff: 250, punch: 279, punchHit: 295, down: 322,
  finale: 357, text: 371, brand: 401, flash: 431, loopTail: 436, end: 448,
} as const;
export const MW001_DURATION = T.end;

const SQ_TOP = 500; // hook photo square position
const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

/* ---------------- HOOK ---------------- */
const HookLayout: React.FC<{live: boolean}> = ({live}) => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [0, T.hookOut], [1, 1.05], clamp);
  const frameIn = interpolate(frame, [T.freeze, T.freeze + 6], [0, 1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  return (
    <AbsoluteFill>
      <Img src={g('freeze.png')} style={{position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(50px) brightness(0.35) saturate(1.2)', transform: 'scale(1.3)'}} />
      <GradientField base="transparent" colors={[COLORS.accent, COLORS.violet, COLORS.accent2]} intensity={0.25} />
      <div style={{position: 'absolute', left: 0, top: SQ_TOP, width: 1080, height: 1080, transform: `scale(${push})`, filter: 'brightness(1.18) contrast(1.04)'}}>
        {live && frame < T.freeze ? (
          <OffthreadVideo src={g('hook_live.mp4')} muted style={{width: 1080, height: 1080}} />
        ) : (
          <LayerSplit full={g('freeze.png')} fg={g('freeze.fg.png')} bg={g('freeze.bg.png')} start={T.split} duration={26} size={1080} fgShift={[-26, -6]} bgShift={[50, 24]} fgScale={1.08} bgScale={0.94} bgDim={0.1} />
        )}
        {/* "photo taken" border */}
        <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 ${14 * frameIn}px ${COLORS.paper}`, pointerEvents: 'none', opacity: 1 - interpolate(frame, [T.split + 10, T.split + 22], [0, 1], clamp)}} />
      </div>
      <div style={{position: 'absolute', left: 70, top: SQ_TOP + 90}}><StoryTag label="STORY A" at={T.split + 18} color={COLORS.gold} /></div>
      <div style={{position: 'absolute', right: 70, top: SQ_TOP + 560}}><StoryTag label="STORY B" at={T.split + 24} color={COLORS.accent} align="right" /></div>
      <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 10, gap: 6}}>
        <KineticTitle text="TWO STORIES." delay={T.freeze + 6} size={150} stagger={1} />
        <ElegantLine text="One GTA 6 moment." at={T.freeze + 22} size={74} color={COLORS.paper} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [T.hookOut, T.storyA], [0, 1], {...clamp, easing: Easing.bezier(0.7, 0, 0.84, 0)});
  return (
    <AbsoluteFill style={{transform: `scale(${1 + out * 0.9})`, filter: `blur(${out * 24}px)`, transformOrigin: '30% 55%'}}>
      <HookLayout live />
      <ShutterFlash at={T.freeze} peak={0.85} decay={4} />
    </AbsoluteFill>
  );
};

/* ---------------- STORY A ---------------- */
const StoryA: React.FC = () => {
  const frame = useCurrentFrame(); // local, 0 = T.storyA
  const polDur = T.polEnd - T.storyA;
  const enter = interpolate(frame, [polDur - 6, polDur + 2], [0, 1], {...clamp, easing: Easing.bezier(0.7, 0, 0.84, 0)});
  return (
    <AbsoluteFill style={{background: COLORS.ink}}>
      {/* live selfie walk – camera keeps the fight OUT of frame (left-focused crop) */}
      <Sequence from={polDur - 4}>
        <AbsoluteFill style={{opacity: interpolate(frame, [polDur - 4, polDur + 2], [0, 1], clamp), transform: `scale(${interpolate(frame, [polDur - 4, polDur + 10], [1.15, 1], {...clamp, easing: Easing.out(Easing.cubic)})})`}}>
          <Reframe src={g('storyA.mp4')} keys={[{f: 0, x: 0, zoom: 1.12, rot: -1.2}, {f: 81, x: 0, zoom: 1.0, rot: 0.4}]} filter="sepia(0.16) saturate(1.12) brightness(1.18)" easing={Easing.bezier(0.37, 0, 0.63, 1)} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 65%, rgba(0,0,0,0.55) 100%)'}} />
        </AbsoluteFill>
      </Sequence>
      {/* polaroid collage */}
      {frame < polDur + 2 ? (
        <AbsoluteFill style={{transform: `scale(${1 + enter * 1.8})`, transformOrigin: '47% 62%', opacity: 1 - enter}}>
          <GradientField base="#140d0a" colors={[COLORS.gold, '#ff8a5c', COLORS.violet]} intensity={0.45} speed={0.6} />
          <Polaroid src={g('pol1.png')} at={2} x={390} y={830} width={600} rot={-8} caption="no filter" from={[-500, 600]} objectPosition="20% 35%" />
          <Polaroid src={g('pol2.png')} at={13} x={700} y={1020} width={600} rot={6} caption="night walk" from={[500, 700]} objectPosition="25% 35%" />
          <Polaroid src={g('pol3.png')} at={24} x={500} y={1220} width={620} rot={-2} caption="main character" from={[0, 900]} objectPosition="22% 35%" />
        </AbsoluteFill>
      ) : null}
      <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 20}}>
        <ElegantLine text="Story A" at={3} size={120} color={COLORS.paper} exitAt={polDur - 8} />
        <div style={{fontFamily: TYPE.mono, letterSpacing: 10, fontSize: 30, color: COLORS.gold, marginTop: 8, opacity: interpolate(frame, [10, 20, polDur - 8, polDur - 2], [0, 0.9, 0.9, 0], clamp)}}>SELFIE MODE</div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: SAFE.side, top: SAFE.top + 10}}><StoryTag label="STORY A" at={polDur + 4} color={COLORS.gold} /></div>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: SAFE.bottom + 40}}>
        <ElegantLine text="Main character energy." at={polDur + 12} size={78} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- MEANWHILE ---------------- */
const MW_GRADE = 'contrast(1.15) saturate(0.85) brightness(1.2) hue-rotate(-8deg)';
const Meanwhile: React.FC<{tracks: {reveal: TrackKey[]; down: TrackKey[]}}> = ({tracks}) => {
  const frame = useCurrentFrame(); // local, 0 = T.mw
  const L = (f: number) => f - T.mw;
  return (
    <AbsoluteFill style={{background: COLORS.ink}}>
      <ImpactFrame at={[L(T.faceoff), L(T.punchHit)]} strength={1} cx={50} cy={48}>
        {/* 1 · whip pan from her to the background: bent-over man, attacker approaching (0.5x) */}
        <Sequence durationInFrames={L(T.faceoff)}>
          <Reframe src={g('reveal.mp4')} keys={[{f: 0, x: 0, zoom: 1.0}, {f: 7, x: 74, zoom: 1.12}, {f: 40, x: 72, zoom: 1.3}]} filter={MW_GRADE} blurScale={1.2} />
        </Sequence>
        {/* 2 · camera flip: the actual fist fight (0.33x) */}
        <Sequence from={L(T.faceoff)} durationInFrames={T.punch - T.faceoff}>
          <Reframe src={g('faceoff.mp4')} keys={[{f: 0, x: 52, zoom: 1.05}, {f: 29, x: 55, zoom: 1.28, rot: -1.5}]} filter={MW_GRADE} />
        </Sequence>
        {/* 3 · the punch (0.33x) – lands at source 6.80s */}
        <Sequence from={L(T.punch)} durationInFrames={T.down - T.punch}>
          <Reframe src={g('punch.mp4')} keys={[{f: 0, x: 58, zoom: 1.15}, {f: 16, x: 56, zoom: 1.32}, {f: 43, x: 55, zoom: 1.38}]} filter={MW_GRADE} />
        </Sequence>
        {/* 4 · down (0.5x) */}
        <Sequence from={L(T.down)}>
          <Reframe src={g('down.mp4')} keys={[{f: 0, x: 72, y: 62, zoom: 1.25}, {f: 35, x: 72, y: 62, zoom: 1.12}]} filter={MW_GRADE} />
        </Sequence>
      </ImpactFrame>
      <TrackerBox keys={tracks.reveal} label="STORY B" color={COLORS.accent} start={14} end={26} />
      <TrackerBox keys={tracks.down} label="K.O." color={COLORS.accent} start={L(T.down) + 6} end={L(T.finale) - 2} />
      {/* red pulse vignette on impacts */}
      <AbsoluteFill style={{pointerEvents: 'none', boxShadow: `inset 0 0 ${220}px rgba(255,61,90,${Math.max(0, 0.7 - Math.min(Math.abs(frame - L(T.punchHit)), 99) / 10)})`}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: SAFE.top + 40}}>
        <SlamText text="MEANWHILE…" at={2} size={170} exitAt={L(T.faceoff) - 10} />
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <SlamText text="VS" at={L(T.faceoff) + 3} size={210} color={COLORS.accent} exitAt={L(T.punch) - 6} />
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: SAFE.bottom + 30}}>
        <div style={{fontFamily: TYPE.mono, fontSize: 34, letterSpacing: 8, color: COLORS.paper, opacity: interpolate(frame, [L(T.punch), L(T.punch) + 6, L(T.down), L(T.down) + 4], [0, 0.9, 0.9, 0], clamp)}}>SLOW-MO · 0.33×</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- FINALE ---------------- */
const Finale: React.FC = () => {
  const frame = useCurrentFrame(); // local, 0 = T.finale
  const L = (f: number) => f - T.finale;
  return (
    <AbsoluteFill style={{background: COLORS.ink}}>
      <SplitScreen
        start={0}
        duration={14}
        seamY={980}
        slant={130}
        color={COLORS.accent}
        top={<Reframe src={g('finale.mp4')} keys={[{f: 0, x: 0, y: 0, zoom: 1.0}, {f: 77, x: 0, y: 0, zoom: 1.08}]} filter="sepia(0.15) saturate(1.1) brightness(1.18)" />}
        bottom={<Reframe src={g('finale.mp4')} keys={[{f: 0, x: 75, y: 44, zoom: 1.125}, {f: 77, x: 75, y: 44, zoom: 1.2}]} filter={MW_GRADE} />}
      />
      <div style={{position: 'absolute', left: SAFE.side, top: SAFE.top + 10}}><StoryTag label="STORY A" at={8} color={COLORS.gold} exitAt={L(T.brand) - 4} /></div>
      <div style={{position: 'absolute', right: SAFE.rightRail, top: 1110}}><StoryTag label="STORY B" at={12} color={COLORS.accent} align="right" exitAt={L(T.brand) - 4} /></div>
      {/* centre band with the punchline */}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', top: 0}}>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: 'translateY(20px)', opacity: interpolate(frame, [L(T.brand) - 6, L(T.brand)], [1, 0], clamp)}}>
          <ElegantLine text="Just another night" at={L(T.text)} size={84} />
          <KineticTitle text="IN VICE CITY." delay={L(T.text) + 10} size={140} stagger={1} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', background: `rgba(5,6,10,${interpolate(frame, [L(T.brand) - 4, L(T.brand) + 4, L(T.flash) - 2, L(T.flash)], [0, 0.45, 0.45, 0], clamp)})`}}>
        <MeanwhileBrand at={L(T.brand)} episode="001" exitAt={L(T.flash) - 6} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MeanwhileEp001: React.FC<{tracks?: {reveal: TrackKey[]; down: TrackKey[]}}> = ({tracks = DEFAULT_TRACKS}) => {
  const frame = useCurrentFrame();
  const musicFade = (a: number, b: number, c: number, d: number, v: number) => (f: number) => interpolate(f, [a, b, c, d], [0, v, v, 0], clamp);
  return (
    <AbsoluteFill style={{background: COLORS.ink}}>
      <Sequence durationInFrames={T.storyA}><Hook /></Sequence>
      <Sequence from={T.storyA} durationInFrames={T.mw - T.storyA}><StoryA /></Sequence>
      <Sequence from={T.mw} durationInFrames={T.finale - T.mw}><Meanwhile tracks={tracks} /></Sequence>
      <Sequence from={T.finale} durationInFrames={T.loopTail - T.finale}><Finale /></Sequence>
      <Sequence from={T.loopTail}><LoopTailFrozen /></Sequence>
      <ShutterFlash at={T.storyA} peak={0.9} decay={5} rampIn={3} />
      <ShutterFlash at={T.flash + 1} peak={1} decay={3} />
      <Vignette strength={0.6} />
      <FilmGrain opacity={0.07} />

      {/* ---------- MUSIC (all original, tools/synth_audio.py) ---------- */}
      <Audio src={mus('hook_pulse.wav')} volume={(f) => interpolate(f, [0, 80, 92], [0.8, 0.8, 0], clamp)} />
      <Sequence from={T.storyA} durationInFrames={T.mw - T.storyA}>
        <Audio src={mus('lofi_chill.wav')} volume={(f) => interpolate(f, [0, 6, T.scratch - T.storyA, T.scratch - T.storyA + 3], [0, 0.9, 0.9, 0], clamp)} />
      </Sequence>
      <Sequence from={T.mw} durationInFrames={T.finale - T.mw + 6}>
        <Audio src={mus('tension_meanwhile.wav')} volume={musicFade(0, 1, T.finale - T.mw - 6, T.finale - T.mw + 4, 0.85)} />
      </Sequence>
      <Sequence from={T.finale}>
        <Audio src={mus('lofi_reprise.wav')} volume={musicFade(0, 8, T.end - T.finale - 10, T.end - T.finale, 0.75)} />
      </Sequence>

      {/* ---------- SFX ---------- */}
      <Sequence from={T.freeze - 1}><Audio src={sfx('shutter.wav')} volume={0.9} /></Sequence>
      <Sequence from={T.freeze + 6}><Audio src={sfx('impact.wav')} volume={0.35} /></Sequence>
      <Sequence from={T.split}><Audio src={sfx('whoosh.wav')} volume={0.5} /></Sequence>
      <Sequence from={T.storyA - 24}><Audio src={sfx('riser_short.wav')} volume={0.55} /></Sequence>
      <Sequence from={T.storyA - 1}><Audio src={sfx('shutter.wav')} volume={0.8} /></Sequence>
      {[2, 13, 24].map((d) => (
        <Sequence key={d} from={T.storyA + d}><Audio src={sfx('shutter.wav')} volume={0.55} /></Sequence>
      ))}
      <Sequence from={T.storyA + 4}><Audio src={sfx('sparkle.wav')} volume={0.45} /></Sequence>
      <Sequence from={T.polEnd - 6}><Audio src={sfx('whoosh.wav')} volume={0.35} /></Sequence>
      <Sequence from={T.scratch}><Audio src={sfx('record_scratch.wav')} volume={0.9} /></Sequence>
      <Sequence from={T.mw}><Audio src={sfx('whip.wav')} volume={0.9} /></Sequence>
      <Sequence from={T.mw + 2}><Audio src={sfx('sub_drop.wav')} volume={0.8} /></Sequence>
      <Sequence from={T.mw}><Audio src={g('game_reveal_slow.wav')} volume={0.55} /></Sequence>
      <Sequence from={T.faceoff}><Audio src={sfx('punch_hit.wav')} volume={0.8} /></Sequence>
      <Sequence from={T.faceoff + 3}><Audio src={sfx('impact.wav')} volume={0.5} /></Sequence>
      <Sequence from={T.punch}><Audio src={sfx('slowmo_down.wav')} volume={0.7} /></Sequence>
      <Sequence from={T.punch}><Audio src={g('game_punch_slow.wav')} volume={0.5} /></Sequence>
      <Sequence from={T.punchHit}><Audio src={sfx('punch_hit_big.wav')} volume={1} /></Sequence>
      <Sequence from={T.down}><Audio src={sfx('whip.wav')} volume={0.5} /></Sequence>
      <Sequence from={T.down + 6}><Audio src={sfx('tick.wav')} volume={0.7} /></Sequence>
      <Sequence from={T.finale}><Audio src={sfx('whip.wav')} volume={0.6} /></Sequence>
      <Sequence from={T.text}><Audio src={sfx('sparkle.wav')} volume={0.3} /></Sequence>
      <Sequence from={T.brand - 15}><Audio src={sfx('brand_sting.wav')} volume={0.8} /></Sequence>
      <Sequence from={T.flash}><Audio src={sfx('shutter.wav')} volume={0.9} /></Sequence>
        </AbsoluteFill>
  );
};

/** Loop tail: frame 0 of the hook, frozen – same component + same decode path → seamless loop. */
const LoopTailFrozen: React.FC = () => (
  <Freeze frame={0}>
    <HookLayout live />
  </Freeze>
);

// Tracker keyframes (frame-space px) – filled in after visual inspection of rendered stills.
export const DEFAULT_TRACKS: {reveal: TrackKey[]; down: TrackKey[]} = {
  // reveal: bent-over victim, camera holds right while he staggers left (Meanwhile-local frames)
  reveal: [{f: 14, x: 640, y: 1450, w: 620, h: 700}, {f: 26, x: 300, y: 1430, w: 600, h: 700}],
  // down: victim lying on the ground (source 9.3s+)
  down: [{f: 112, x: 720, y: 1240, w: 600, h: 720}, {f: 147, x: 700, y: 1300, w: 560, h: 680}],
};
