// Remotion CLI configuration. See docs/RENDERING.md.
import {Config} from '@remotion/cli/config';

// Social-first default: 9:16, H.264, yuv420p (plays everywhere incl. iPhone).
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setCrf(18);
Config.setOverwriteOutput(true);
Config.setConcurrency(process.env.REMOTION_CONCURRENCY ? Number(process.env.REMOTION_CONCURRENCY) : null);

// In the Claude Code cloud container Remotion cannot download its own Chrome
// (remotion.media is blocked), so we point it at the preinstalled headless shell.
// In GitHub Actions REMOTION_BROWSER is unset and Remotion downloads Chrome itself.
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
