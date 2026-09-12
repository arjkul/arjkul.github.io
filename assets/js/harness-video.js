/**
 * Looping harness-video player. The page supplies only rendered, published files.
 * Alpha WebM is optional; a baked-paper MP4 provides broad compatibility.
 */
export function createHarnessVideo({
  container, alphaWebm, bakedMp4, poster, motionControl,
  fallbackLabel = 'Agent harness animation unavailable.',
} = {}) {
  const host = typeof container === 'string' ? document.querySelector(container) : container;
  if (!host) throw new Error('createHarnessVideo requires a container element.');
  host.replaceChildren();
  host.classList.add('harness-video');
  host.setAttribute('aria-busy', 'true');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const video = document.createElement('video');
  video.className = 'harness-video__media';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.autoplay = !reduceMotion.matches;
  video.setAttribute('aria-label', 'Looping animation of a spinning glass agent harness assembling with halos.');
  if (poster) video.poster = poster;
  if (alphaWebm) {
    const source = document.createElement('source');
    source.src = alphaWebm; source.type = 'video/webm'; video.append(source);
  }
  if (bakedMp4) {
    const source = document.createElement('source');
    source.src = bakedMp4; source.type = 'video/mp4'; video.append(source);
  }

  const fallback = document.createElement('p');
  fallback.className = 'harness-video__fallback';
  fallback.textContent = fallbackLabel;
  fallback.hidden = true;
  fallback.setAttribute('role', 'status');
  const still = poster ? document.createElement('img') : null;
  if (still) {
    still.className = 'harness-video__poster';
    still.src = poster;
    still.alt = 'Glass agent harness on a paper background.';
  }
  host.append(video, fallback);
  if (still) host.append(still);

  const hasSources = Boolean(alphaWebm || bakedMp4);

  let motionEnabled = !reduceMotion.matches;
  function showPoster() { if (still) still.hidden = false; }
  function hidePoster() { if (still) still.hidden = true; }
  function syncControl() {
    if (!motionControl) return;
    motionControl.textContent = motionEnabled ? 'Pause motion' : 'Resume motion';
    motionControl.setAttribute('aria-pressed', String(!motionEnabled));
  }
  function pause() { motionEnabled = false; video.pause(); syncControl(); }
  function play() {
    if (!hasSources) return;
    motionEnabled = true; fallback.hidden = true;
    const attempt = video.play();
    if (attempt) attempt.catch(() => { showPoster(); pause(); });
    syncControl();
  }
  function onMediaError() {
    video.hidden = true; fallback.hidden = false;
    showPoster();
    host.classList.add('harness-video--error');
    host.setAttribute('aria-busy', 'false');
  }
  video.addEventListener('loadeddata', () => host.setAttribute('aria-busy', 'false'), { once: true });
  video.addEventListener('playing', hidePoster);
  video.addEventListener('error', onMediaError, { once: true });
  if (!hasSources) {
    video.hidden = true; fallback.hidden = true; motionEnabled = false;
    if (motionControl) motionControl.hidden = true;
    host.setAttribute('aria-busy', 'false');
  } else if (motionEnabled) {
    // A readiness-triggered start works when autoplay is deferred, without
    // overriding an intentional pause before the video becomes playable.
    video.addEventListener('canplay', () => { if (motionEnabled) play(); }, { once: true });
    video.load();
  }
  motionControl?.addEventListener('click', () => (motionEnabled ? pause() : play()));
  const onPreferenceChange = (event) => (event.matches ? pause() : play());
  reduceMotion.addEventListener('change', onPreferenceChange);
  syncControl();
  return { video, play, pause, destroy() {
    reduceMotion.removeEventListener('change', onPreferenceChange);
    video.pause(); host.replaceChildren();
    host.classList.remove('harness-video', 'harness-video--error');
  }};
}