import "./styles.css";

interface TrackDocument {
  name: string;
  path: string;
}

interface NetizenMusicApi {
  openTrack: () => Promise<TrackDocument | null>;
  openTrackFromPath: (path: string) => Promise<TrackDocument | null>;
  notifyRendererReady: () => void;
  onTrackOpenRequested: (
    callback: (track: TrackDocument) => void,
  ) => () => void;
}

declare global {
  interface Window {
    netizenMusic: NetizenMusicApi;
  }
}

const player = document.querySelector<HTMLElement>(".player")!;
const controls = document.querySelector<HTMLElement>("#controls")!;
const emptyOpen = document.querySelector<HTMLButtonElement>("#empty-open")!;
const playButton = document.querySelector<HTMLButtonElement>("#play-button")!;
const playIcon = document.querySelector<HTMLSpanElement>("#play-icon")!;
const timeline = document.querySelector<HTMLInputElement>("#timeline")!;
const trackName = document.querySelector<HTMLDivElement>("#track-name")!;
const currentTime = document.querySelector<HTMLSpanElement>("#current-time")!;
const duration = document.querySelector<HTMLSpanElement>("#duration")!;
const volume = document.querySelector<HTMLInputElement>("#volume")!;
const audio = document.querySelector<HTMLAudioElement>("#audio")!;

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${remainder.toString().padStart(2, "0")}`;
};

const setPlayingIcon = (playing: boolean): void => {
  playIcon.className = playing ? "pause-icon" : "play-icon";
  playButton.setAttribute("aria-label", playing ? "Pause" : "Play");
};

const updateTitleWrap = (): void => {
  trackName.classList.remove("wrapped");
  if (trackName.scrollHeight > trackName.clientHeight) {
    trackName.classList.add("wrapped");
  }
};

const openTrack = async (): Promise<void> => {
  const track = await window.netizenMusic.openTrack();
  if (track) loadTrack(track);
};

const loadTrack = (track: TrackDocument): void => {
  audio.src = track.path;
  trackName.textContent = track.name;
  timeline.disabled = false;
  timeline.value = "0";
  currentTime.textContent = "0:00";
  duration.textContent = "0:00";
  playButton.disabled = false;
  setPlayingIcon(false);
  player.classList.add("has-track");
  emptyOpen.hidden = true;
  controls.hidden = false;
  requestAnimationFrame(updateTitleWrap);
};

emptyOpen.addEventListener("click", () => void openTrack());

playButton.addEventListener("click", async () => {
  if (audio.paused) {
    await audio.play();
  } else {
    audio.pause();
  }
});

timeline.addEventListener("input", () => {
  if (Number.isFinite(audio.duration)) {
    audio.currentTime = (Number(timeline.value) / 100) * audio.duration;
  }
});

volume.addEventListener("input", () => {
  audio.volume = Number(volume.value) / 100;
});

audio.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
  if (!timeline.matches(":active") && Number.isFinite(audio.duration)) {
    timeline.value = ((audio.currentTime / audio.duration) * 100).toString();
  }
  currentTime.textContent = formatTime(audio.currentTime);
});

audio.addEventListener("play", () => setPlayingIcon(true));
audio.addEventListener("pause", () => setPlayingIcon(false));

audio.addEventListener("ended", () => {
  setPlayingIcon(false);
  timeline.value = "100";
});

window.addEventListener("resize", updateTitleWrap);
window.netizenMusic.notifyRendererReady();
