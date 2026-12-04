// The HTML iframe remains available if Spotify's optional iFrame API cannot load.
window.onSpotifyIframeApiReady = (IFrameAPI) => {
  const mount = document.getElementById('week-04-video-player');
  const fallback = document.getElementById('week-04-audio-player');
  if (!mount || !fallback) return;

  const episode = 'spotify:episode:3SOkMxy5VxsDlKitqpAilU';
  const player = mount.parentElement;

  try {
    IFrameAPI.createController(mount, {
      uri: episode,
      width: '100%',
      height: '100%'
    }, (controller) => {
      controller.addListener('ready', () => {
        // Spotify replaces the mount element with its own iframe.
        const frame = player.querySelector('iframe:not(#week-04-audio-player)');
        if (!frame) return;

        frame.title = 'Inside the XR Lab at Bellevue College — Spotify video podcast player';
        frame.classList.add('is-ready');
        fallback.hidden = true;

        if (frame.src.includes('/video')) {
          const audioNote = document.querySelector('#week-04 .podcast-note');
          if (audioNote) audioNote.hidden = true;
        }
      });

      // Request video when Spotify provides it. This does not start playback.
      controller.loadEntity(episode, true);
    });
  } catch {
    // Keep the standard audio iframe visible.
  }
};
