import React from 'react';
import {Composition, Folder} from 'remotion';
import './theme/fonts';
import {FORMAT} from './theme/tokens';
import {TestCinematic, TEST_DURATION} from './compositions/TestCinematic';
import {DocShort, docShortSchema, calcDocShortMetadata} from './templates/DocShort';
import {MeanwhileEp001, MW001_DURATION} from './projects/gta6/MeanwhileEp001';
import gta6PilotJson from '../projects/gta6/episodes/ep01-pilot.json';
import avTestJson from '../projects/_system/av-test.json';

// Validate episode JSON against the schema (fails loudly on typos).
const gta6Pilot = docShortSchema.parse(gta6PilotJson);
const avTest = docShortSchema.parse(avTestJson);

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="System">
      <Composition id="TestCinematic" component={TestCinematic} durationInFrames={TEST_DURATION} {...FORMAT} />
      <Composition id="AvTest" component={DocShort} schema={docShortSchema} defaultProps={avTest} calculateMetadata={calcDocShortMetadata} durationInFrames={225} {...FORMAT} />
    </Folder>
    <Folder name="GTA6">
      <Composition id="MeanwhileEp001" component={MeanwhileEp001} durationInFrames={MW001_DURATION} {...FORMAT} />
    </Folder>
    <Folder name="Templates">
      <Composition
        id="Gta6Ep01"
        component={DocShort}
        schema={docShortSchema}
        defaultProps={gta6Pilot}
        calculateMetadata={calcDocShortMetadata}
        durationInFrames={300}
        {...FORMAT}
      />
    </Folder>
  </>
);
