// A media engine can emit "waiting" with the next frames already buffered.
// Resume the existing stream once, only if it stopped making progress. Never
// override a pause, switch sources, request another copy or move the playhead.
export function watchPlayback(video: HTMLVideoElement) {
  let timer = 0;
  let lastAttempt = -1;
  function cancel() {
    window.clearTimeout(timer);
  }
  function waiting() {
    cancel();
    const at = video.currentTime;
    timer = window.setTimeout(() => {
      if (
        !video.isConnected ||
        document.hidden ||
        video.paused ||
        video.ended ||
        video.error ||
        video.seeking ||
        video.readyState > HTMLMediaElement.HAVE_CURRENT_DATA
      )
        return;
      const time = video.currentTime;
      if (Math.abs(time - at) > 0.04 || Math.abs(time - lastAttempt) < 0.5) return;
      const ranges = video.buffered;
      for (let i = 0; i < ranges.length; i++) {
        if (ranges.start(i) > time || ranges.end(i) < Math.min(time + 1.5, video.duration)) continue;
        lastAttempt = time;
        video.pause();
        video.play()?.catch(() => {});
        break;
      }
    }, 760);
  }
  function reset() {
    lastAttempt = -1;
    cancel();
  }
  video.addEventListener("waiting", waiting);
  video.addEventListener("pause", cancel);
  video.addEventListener("seeking", cancel);
  video.addEventListener("emptied", reset);
  return () => {
    cancel();
    video.removeEventListener("waiting", waiting);
    video.removeEventListener("pause", cancel);
    video.removeEventListener("seeking", cancel);
    video.removeEventListener("emptied", reset);
  };
}
