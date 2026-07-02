/**
 * HYPER AI — YouTube music engine (singleton, persists across routes).
 * The player is created EAGERLY at app start so that when the user taps
 * Load/Play, the video starts synchronously inside the tap gesture —
 * required for playback on Android/mobile browsers.
 */
import { createStore } from './createStore';
import { loadJSON, saveJSON } from './storage';

const KEY = 'music';
const saved = loadJSON(KEY, {});

export const musicStore = createStore({
  videoId: saved.videoId || null,
  url: saved.url || '',
  title: saved.title || '',
  status: 'idle', // idle | loading | playing | paused | ended | error
  errorMsg: '',
  volume: typeof saved.volume === 'number' ? saved.volume : 80,
  ready: false,
});

let player = null;
let playerReady = false;
let apiLoading = false;
let pendingVideo = null;
let creating = false;

function persist() {
  const { videoId, url, title, volume } = musicStore.getState();
  saveJSON(KEY, { videoId, url, title, volume });
}

export function extractVideoId(input) {
  if (!input) return null;
  const str = String(input).trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
  const patterns = [
    /(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:music\.youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = str.match(re);
    if (m) return m[1];
  }
  return null;
}

function loadApi() {
  return new Promise((resolve) => {
    if (window.YT && window.YT.Player) return resolve();
    if (apiLoading) {
      const check = setInterval(() => {
        if (window.YT && window.YT.Player) {
          clearInterval(check);
          resolve();
        }
      }, 100);
      return;
    }
    apiLoading = true;
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prev) prev();
      resolve();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });
}

function onPlayerState(e) {
  const YT = window.YT;
  if (!YT) return;
  let status = musicStore.getState().status;
  if (e.data === YT.PlayerState.PLAYING) status = 'playing';
  else if (e.data === YT.PlayerState.PAUSED) status = 'paused';
  else if (e.data === YT.PlayerState.ENDED) status = 'ended';
  else if (e.data === YT.PlayerState.BUFFERING) status = 'loading';
  else if (e.data === YT.PlayerState.CUED) status = 'paused';
  let title = musicStore.getState().title;
  try {
    const data = player && player.getVideoData ? player.getVideoData() : null;
    if (data && data.title) title = data.title;
  } catch (err) {
    /* noop */
  }
  musicStore.setState({ status, title, errorMsg: '' });
  persist();
}

function onPlayerError(e) {
  const code = e && e.data;
  let errorMsg = 'Could not play this video — try another link';
  if (code === 101 || code === 150) errorMsg = 'This video does not allow playback in apps — try another link';
  else if (code === 100) errorMsg = 'Video not found or private — try another link';
  else if (code === 2) errorMsg = 'Invalid video link — try another one';
  musicStore.setState({ status: 'error', errorMsg });
}

/** Create the player as soon as the app starts (host div must exist). */
export async function initPlayer(hostId) {
  if (player || creating) return;
  creating = true;
  try {
    await loadApi();
    if (player) return;
    player = new window.YT.Player(hostId, {
      width: '200',
      height: '200',
      playerVars: { playsinline: 1, autoplay: 0, controls: 0, disablekb: 1, rel: 0 },
      events: {
        onReady: () => {
          playerReady = true;
          musicStore.setState({ ready: true });
          try {
            player.setVolume(musicStore.getState().volume);
          } catch (e) {
            /* noop */
          }
          if (pendingVideo) {
            const v = pendingVideo;
            pendingVideo = null;
            try {
              player.loadVideoById(v);
            } catch (e) {
              /* noop */
            }
          }
        },
        onStateChange: onPlayerState,
        onError: onPlayerError,
      },
    });
  } catch (e) {
    creating = false;
  }
}

export function playUrl(url) {
  const videoId = extractVideoId(url);
  if (!videoId) return { ok: false, error: 'Invalid YouTube link' };
  musicStore.setState({ videoId, url, status: 'loading', errorMsg: '' });
  persist();
  if (player && playerReady) {
    // Synchronous inside the user tap — keeps the playback gesture on mobile
    try {
      player.loadVideoById(videoId);
      player.playVideo();
    } catch (e) {
      musicStore.setState({ status: 'error', errorMsg: 'Player error — tap Play to retry' });
    }
  } else {
    pendingVideo = videoId;
  }
  return { ok: true };
}

export function togglePlay() {
  const { status, videoId } = musicStore.getState();
  if (!player || !playerReady || !videoId) return;
  try {
    if (status === 'playing') {
      player.pauseVideo();
    } else if (status === 'ended') {
      player.seekTo(0, true);
      player.playVideo();
    } else if (status === 'error' || status === 'idle') {
      player.loadVideoById(videoId);
      player.playVideo();
    } else {
      player.playVideo();
    }
  } catch (e) {
    /* noop */
  }
}

export function stopMusic() {
  if (!player) return;
  try {
    player.stopVideo();
  } catch (e) {
    /* noop */
  }
  musicStore.setState({ status: 'idle' });
}

export function setVolume(v) {
  const vol = Math.max(0, Math.min(100, Math.round(v)));
  musicStore.setState({ volume: vol });
  try {
    if (player) player.setVolume(vol);
  } catch (e) {
    /* noop */
  }
  persist();
}
