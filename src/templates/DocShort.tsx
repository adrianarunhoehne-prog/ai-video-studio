import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {TransitionSeries, linearTiming, type TransitionPresentation} from '@remotion/transitions';
import {z} from 'zod';
import type {Caption} from '@remotion/captions';
import {COLORS, SAFE, TYPE} from '../theme/tokens';
import {EASE, tween} from '../animations/easings';
import {CameraRig} from '../camera/CameraRig';
import {GradientField} from '../motion-graphics/GradientField';
import {PerspectiveGrid} from '../motion-graphics/PerspectiveGrid';
import {FilmGrain, Vignette, Letterbox} from '../motion-graphics/FilmLook';
import {LightSweep, Particles} from '../motion-graphics/LightSweep';
import {HudFrame} from '../motion-graphics/HudFrame';
import {Collage} from '../motion-graphics/Collage';
import {KineticTitle} from '../typography/KineticTitle';
import {MaskedLine} from '../typography/MaskedLine';
import {WordPop} from '../typography/WordPop';
import {Captions} from '../typography/Captions';
import {zoomThrough, whipPan, fade, slide, wipe} from '../transitions';

/* ------------------------------------------------------------------ *
 * DocShort – data-driven documentary-style short (9:16).
 * Every episode is a JSON file (projects/<project>/episodes/*.json)
 * validated by this schema. No code changes needed for new episodes.
 * ------------------------------------------------------------------ */

const media = z.string().describe('Path inside public/ (e.g. "gameplay/clip01.mp4") or https URL');
const camera = z
  .object({zoom: z.tuple([z.number(), z.number()]).optional(), x: z.tuple([z.number(), z.number()]).optional(), y: z.tuple([z.number(), z.number()]).optional(), rotate: z.tuple([z.number(), z.number()]).optional(), shake: z.number().optional()})
  .optional();
const base = {durationInFrames: z.number().int().positive(), camera, transition: z.enum(['zoomThrough', 'whipLeft', 'whipUp', 'fade', 'slide', 'wipe', 'cut']).optional(), sfx: z.array(z.object({src: media, at: z.number().int(), volume: z.number().optional()})).optional()};

export const sceneSchema = z.discriminatedUnion('type', [
  z.object({type: z.literal('hook'), ...base, kicker: z.string().optional(), title: z.string(), accentLine: z.string().optional(), background: media.optional()}),
  z.object({type: z.literal('gameplay'), ...base, src: media.optional(), startFrom: z.number().int().optional(), fit: z.enum(['cover', 'blurFill']).optional().describe('blurFill = full 16:9 frame centred on blurred copy'), focusX: z.number().min(0).max(100).optional().describe('cover crop centre in %'), label: z.string().optional(), hud: z.string().optional(), letterbox: z.boolean().optional(), muted: z.boolean().optional()}),
  z.object({type: z.literal('explainer'), ...base, title: z.string(), points: z.array(z.string()), background: media.optional()}),
  z.object({type: z.literal('stat'), ...base, value: z.number(), prefix: z.string().optional(), suffix: z.string().optional(), label: z.string(), grouping: z.boolean().optional().describe('thousands separator (default: on, off for years 1900–2100)')}),
  z.object({type: z.literal('beatWords'), ...base, words: z.array(z.string()), at: z.array(z.number().int()), highlight: z.array(z.number().int()).optional()}),
  z.object({type: z.literal('collage'), ...base, title: z.string().optional(), images: z.array(z.object({src: media, x: z.number(), y: z.number(), w: z.number(), rot: z.number().optional()}))}),
  z.object({type: z.literal('outro'), ...base, title: z.string(), cta: z.string().optional()}),
]);

export const docShortSchema = z.object({
  title: z.string(),
  accent: z.string().optional(),
  voiceover: media.optional(),
  voiceoverScript: z.string().optional().describe('Text file (repo path) – CI generates the voiceover + captions from it'),
  voiceoverVolume: z.number().optional(),
  music: media.optional(),
  musicVolume: z.number().optional(),
  captionsFile: media.optional().describe('JSON Caption[] from scripts/transcribe.py'),
  captions: z.array(z.any()).optional(),
  transitionFrames: z.number().int().optional(),
  scenes: z.array(sceneSchema).min(1),
});

export type DocShortProps = z.infer<typeof docShortSchema>;
type Scene = z.infer<typeof sceneSchema>;

const src = (p?: string) => (!p ? undefined : /^https?:\/\//.test(p) ? p : staticFile(p));
const TF = (p: DocShortProps) => p.transitionFrames ?? 16;

export const calcDocShortMetadata: CalculateMetadataFunction<DocShortProps> = async ({props}) => {
  const tf = TF(props);
  const cuts = props.scenes.slice(1).filter((s) => (s.transition ?? 'zoomThrough') !== 'cut').length;
  const durationInFrames = props.scenes.reduce((a, s) => a + s.durationInFrames, 0) - cuts * tf;
  let captions = props.captions;
  if (!captions && props.captionsFile) {
    const res = await fetch(src(props.captionsFile)!);
    captions = (await res.json()) as Caption[];
  }
  return {durationInFrames, props: {...props, captions}};
};

const presentation = (t: Scene['transition']): TransitionPresentation<any> | null => {
  switch (t ?? 'zoomThrough') {
    case 'zoomThrough': return zoomThrough();
    case 'whipLeft': return whipPan({direction: 'left'});
    case 'whipUp': return whipPan({direction: 'up'});
    case 'fade': return fade();
    case 'slide': return slide({direction: 'from-bottom'});
    case 'wipe': return wipe({direction: 'from-left'});
    default: return null;
  }
};

/* ---------- Scene renderers ---------- */

const Backdrop: React.FC<{bg?: string; accent: string}> = ({bg, accent}) =>
  bg ? (
    /\.(mp4|mov|webm)$/i.test(bg) ? <OffthreadVideo src={src(bg)!} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : <Img src={src(bg)!} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
  ) : (
    <>
      <GradientField colors={[COLORS.violet, accent, COLORS.accent2]} />
      <PerspectiveGrid color={accent} opacity={0.22} />
      <Particles count={30} />
    </>
  );

const GameplayPlaceholder: React.FC<{accent: string}> = ({accent}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <GradientField colors={[accent, COLORS.deep, COLORS.gold]} base={COLORS.night} speed={2} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{fontFamily: TYPE.mono, color: COLORS.muted, fontSize: 34, letterSpacing: 6, opacity: 0.5 + 0.5 * Math.sin(frame / 8)}}>[ GAMEPLAY PLACEHOLDER ]</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneView: React.FC<{scene: Scene; accent: string}> = ({scene, accent}) => {
  const frame = useCurrentFrame();
  const cam = scene.camera ?? {zoom: [1, 1.12] as [number, number]};
  let body: React.ReactNode = null;
  switch (scene.type) {
    case 'hook':
      body = (
        <>
          <Backdrop bg={scene.background} accent={accent} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.1), rgba(0,0,0,0.65))'}} />
          <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 30, padding: SAFE.side}}>
            {scene.kicker ? <MaskedLine text={scene.kicker} delay={2} size={40} font={TYPE.mono} color={COLORS.accent2} bar={accent} /> : null}
            <KineticTitle text={scene.title} delay={4} size={170} stagger={1} />
            {scene.accentLine ? <KineticTitle text={scene.accentLine} delay={12} size={120} stagger={1} color={accent} /> : null}
          </AbsoluteFill>
          <LightSweep start={14} duration={26} />
        </>
      );
      break;
    case 'gameplay':
      body = (
        <>
          {scene.src ? (
            scene.fit === 'blurFill' ? (
              <>
                <OffthreadVideo src={src(scene.src)!} startFrom={scene.startFrom} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) brightness(0.55) saturate(1.3)', transform: 'scale(1.2)'}} />
                <AbsoluteFill style={{justifyContent: 'center'}}>
                  <OffthreadVideo src={src(scene.src)!} startFrom={scene.startFrom} muted={scene.muted ?? true} style={{width: '100%', objectFit: 'contain', boxShadow: '0 40px 80px rgba(0,0,0,0.6)'}} />
                </AbsoluteFill>
              </>
            ) : (
              <OffthreadVideo src={src(scene.src)!} startFrom={scene.startFrom} muted={scene.muted ?? true} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${scene.focusX ?? 50}% 50%`}} />
            )
          ) : (
            <GameplayPlaceholder accent={accent} />
          )}
          {scene.letterbox ? <Letterbox /> : null}
          {scene.hud ? <HudFrame label={scene.hud} delay={4} /> : null}
          {scene.label ? (
            <AbsoluteFill style={{justifyContent: 'flex-start', paddingTop: SAFE.top + 60, paddingLeft: SAFE.side}}>
              <MaskedLine text={scene.label} delay={6} size={46} bar={accent} />
            </AbsoluteFill>
          ) : null}
        </>
      );
      break;
    case 'explainer':
      body = (
        <>
          <Backdrop bg={scene.background} accent={accent} />
          <AbsoluteFill style={{background: 'rgba(5,6,10,0.55)'}} />
          <AbsoluteFill style={{justifyContent: 'center', padding: `${SAFE.top}px ${SAFE.side + 20}px ${SAFE.bottom}px`, gap: 40, flexDirection: 'column'}}>
            <KineticTitle text={scene.title} delay={2} size={120} stagger={1} />
            {scene.points.map((p, i) => (
              <div key={i}><MaskedLine text={`${String(i + 1).padStart(2, '0')}  ${p}`} delay={16 + i * 12} size={44} bar={accent} /></div>
            ))}
          </AbsoluteFill>
        </>
      );
      break;
    case 'stat': {
      const v = tween(frame, [4, Math.min(scene.durationInFrames - 10, 50)], [0, scene.value], EASE.outExpo);
      const isYear = Number.isInteger(scene.value) && scene.value >= 1900 && scene.value <= 2100;
      const grouping = scene.grouping ?? !isYear;
      const shown = Number.isInteger(scene.value) ? Math.round(v).toLocaleString('de-DE', {useGrouping: grouping}) : v.toLocaleString('de-DE', {maximumFractionDigits: 1, useGrouping: grouping});
      body = (
        <>
          <GradientField colors={[accent, COLORS.violet]} base={COLORS.ink} />
          <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 20}}>
            <div style={{fontFamily: TYPE.display, fontSize: 260, color: COLORS.paper, lineHeight: 1}}>{scene.prefix ?? ''}{shown}{scene.suffix ?? ''}</div>
            <MaskedLine text={scene.label} delay={18} size={48} bar={accent} />
          </AbsoluteFill>
        </>
      );
      break;
    }
    case 'beatWords':
      body = (
        <>
          <GradientField base={COLORS.ink} intensity={0.35} />
          <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', padding: SAFE.side}}>
            <WordPop words={scene.words} at={scene.at} highlight={scene.highlight} />
          </AbsoluteFill>
        </>
      );
      break;
    case 'collage':
      body = (
        <>
          <GradientField base={COLORS.night} intensity={0.4} />
          <Collage items={scene.images.map((im, i) => ({...im, src: src(im.src)!, delay: 4 + i * 5, depth: (i % 3) / 2}))} />
          {scene.title ? <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: SAFE.bottom}}><KineticTitle text={scene.title} delay={20} size={110} /></AbsoluteFill> : null}
        </>
      );
      break;
    case 'outro':
      body = (
        <>
          <Backdrop accent={accent} />
          <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: 40}}>
            <KineticTitle text={scene.title} delay={2} size={150} stagger={1} />
            {scene.cta ? <MaskedLine text={scene.cta} delay={18} size={46} bar={accent} /> : null}
          </AbsoluteFill>
        </>
      );
      break;
  }
  return (
    <AbsoluteFill style={{background: COLORS.ink, overflow: 'hidden'}}>
      <CameraRig {...cam} durationInFrames={scene.durationInFrames}>{body}</CameraRig>
      {(scene.sfx ?? []).map((s, i) => (
        <Sequence key={i} from={s.at}><Audio src={src(s.src)!} volume={s.volume ?? 1} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const DocShort: React.FC<DocShortProps> = (props) => {
  const {durationInFrames} = useVideoConfig();
  const accent = props.accent ?? COLORS.accent;
  const tf = TF(props);
  const items: React.ReactNode[] = [];
  props.scenes.forEach((s, i) => {
    if (i > 0) {
      const p = presentation(s.transition);
      if (p) items.push(<TransitionSeries.Transition key={`t${i}`} presentation={p} timing={linearTiming({durationInFrames: tf})} />);
    }
    items.push(
      <TransitionSeries.Sequence key={`s${i}`} durationInFrames={s.durationInFrames}>
        <SceneView scene={s} accent={accent} />
      </TransitionSeries.Sequence>,
    );
  });
  const musicVol = props.musicVolume ?? 0.25;
  return (
    <AbsoluteFill style={{background: COLORS.ink}}>
      <TransitionSeries>{items}</TransitionSeries>
      <Vignette />
      <FilmGrain />
      {props.captions?.length ? <Captions captions={props.captions as Caption[]} /> : null}
      {props.voiceover ? <Audio src={src(props.voiceover)!} volume={props.voiceoverVolume ?? 1} /> : null}
      {props.music ? (
        <Audio src={src(props.music)!} volume={(f) => interpolate(f, [0, 15, durationInFrames - 30, durationInFrames], [0, musicVol, musicVol, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      ) : null}
    </AbsoluteFill>
  );
};
