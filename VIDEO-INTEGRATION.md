# Harness video integration

`video-preview.html` is a local review page. It uses the generated glass-harness still as a poster and removes the sticky, scroll-driven harness from its copy of the page. It does not claim that the still is an animation.

The live page remains `index.html` until final media is available.

When the video is rendered, add it under `assets/video/` and replace the preview configuration with actual published paths:

```js
createHarnessVideo({
  container: '#harness-video-preview',
  alphaWebm: './assets/video/harness-alpha.webm', // optional
  bakedMp4: './assets/video/harness-paper.mp4',
  poster: './assets/img/harness-glass-reference.png',
  motionControl: document.querySelector('#motion'),
});
```

Use the alpha WebM where supported. The MP4 includes the paper background and is the fallback. The player autoplays muted, loops inline, honors reduced-motion preferences, and returns to the poster if playback fails. It has no scroll listeners or scene coupling.

After review, move the same markup/configuration into `index.html` and remove the Three.js harness script only then.