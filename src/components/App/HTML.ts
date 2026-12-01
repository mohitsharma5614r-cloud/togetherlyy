import { default as toWebVTT } from "srt-webvtt";
import { Player } from "./Player";

export class HTML implements Player {
  elId: string;
  constructor(elId: string) {
    this.elId = elId;
  }

  getVideoEl = (): HTMLMediaElement => {
    return document.getElementById(this.elId) as HTMLMediaElement;
  };

  private getFileShareAudio = () =>
    document.getElementById("fileShareAudio") as HTMLAudioElement | null;

  private getAudioOutput = () => {
    const audio = this.getFileShareAudio();
    return audio?.srcObject ? audio : this.getVideoEl();
  };

  hasShareMedia = () =>
    Boolean(this.getVideoEl()?.srcObject || this.getFileShareAudio()?.srcObject);

  hasFileShareAudio = () => Boolean(this.getFileShareAudio()?.srcObject);

  primeFileShareAudio = async (shouldPause: () => boolean) => {
    const audio = this.getFileShareAudio();
    if (audio?.srcObject && audio.paused) {
      await audio.play();
      if (shouldPause()) audio.pause();
    }
  };

  attachFileShareTrack = (track: MediaStreamTrack) => {
    const video = this.getVideoEl();
    const audio = this.getFileShareAudio();
    if (track.kind === "audio" && audio) {
      if (!audio.srcObject) {
        audio.muted = video.muted;
        audio.volume = video.volume;
      }
      const stream = audio.srcObject;
      if (!(stream instanceof MediaStream && stream.getTrackById(track.id))) {
        audio.srcObject = new MediaStream([track]);
      }
      video.muted = true;
    } else if (track.kind === "video") {
      const stream = video.srcObject;
      if (!(stream instanceof MediaStream && stream.getTrackById(track.id))) {
        video.removeAttribute("src");
        video.srcObject = new MediaStream([track]);
      }
    }
  };

  getCurrentTime = () => {
    return this.getVideoEl()?.currentTime ?? 0;
  };

  getDuration = () => {
    return this.getVideoEl()?.duration ?? 0;
  };

  isMuted = () => {
    return this.getAudioOutput()?.muted ?? false;
  };

  isSubtitled = () => {
    return this.getSubtitleMode() === "showing";
  };

  getPlaybackRate = (): number => {
    return this.getVideoEl()?.playbackRate ?? 1;
  };

  setPlaybackRate = (rate: number) => {
    if (this.getVideoEl()) {
      this.getVideoEl().playbackRate = rate;
    }
  };

  setSrcAndTime = async (src: string, time: number) => {
    const leftVideo = this.getVideoEl();
    if (leftVideo) {
      leftVideo.currentTime = time;
      leftVideo.src = src;
    }
  };

  playVideo = async () => {
    const video = this.getVideoEl();
    const audio = this.getFileShareAudio();
    if (audio?.srcObject) {
      await Promise.all([
        audio.play(),
        video?.srcObject ? video.play() : undefined,
      ]);
    } else {
      await video?.play();
    }
  };

  pauseVideo = () => {
    this.getVideoEl()?.pause();
    this.getFileShareAudio()?.pause();
  };

  seekVideo = (time: number) => {
    if (this.getVideoEl()) {
      this.getVideoEl().currentTime = time;
    }
  };

  shouldPlay = () => {
    const leftVideo = this.getVideoEl();
    return Boolean(leftVideo?.paused || leftVideo?.ended);
  };

  setMute = (muted: boolean) => {
    const output = this.getAudioOutput();
    if (output) {
      output.muted = muted;
    }
    const audio = document.getElementById("iPhoneAudio") as HTMLAudioElement;
    if (audio) {
      audio.muted = muted;
    }
  };

  setVolume = (volume: number) => {
    const output = this.getAudioOutput();
    if (output) {
      output.volume = volume;
    }
  };

  getVolume = (): number => {
    return this.getAudioOutput()?.volume ?? 1;
  };

  setSubtitleMode = (mode?: TextTrackMode) => {
    if (this.getVideoEl()) {
      for (
        let i = 0;
        i < Math.min(this.getVideoEl().textTracks.length, 1);
        i++
      ) {
        this.getVideoEl().textTracks[i].mode =
          mode ??
          (this.getVideoEl().textTracks[i].mode === "hidden"
            ? "showing"
            : "hidden");
      }
    }
  };

  getSubtitleMode = () => {
    return this.getVideoEl()?.textTracks[0]?.mode ?? "hidden";
  };

  isReady = () => {
    return Boolean(this.getVideoEl());
  };

  clearState = () => {
    const leftVideo = this.getVideoEl();
    const audio = this.getFileShareAudio();
    if (audio?.srcObject) {
      audio.pause();
      if (leftVideo) {
        leftVideo.muted = audio.muted;
        leftVideo.volume = audio.volume;
      }
      audio.srcObject = null;
    }
    if (!leftVideo) return;

    // Clear src and srcObject
    leftVideo.src = "";
    leftVideo.srcObject = null;

    // Clear subtitles
    this.setSubtitleMode("hidden");
    leftVideo.innerHTML = "";
  };

  loadSubtitles = async (src: string) => {
    const leftVideo = this.getVideoEl();
    if (!leftVideo) {
      return;
    }
    // Clear subtitles and put new ones in
    leftVideo.innerHTML = "";
    if (Boolean(src)) {
      let subtitleSrc = src;
      if (subtitleSrc) {
        const response = await fetch(subtitleSrc);
        const buffer = await response.arrayBuffer();
        const url = await toWebVTT(new Blob([buffer]));
        const track = document.createElement("track");
        track.kind = "captions";
        track.label = "English";
        track.srclang = "en";
        track.src = url;
        leftVideo.appendChild(track);
        leftVideo.textTracks[0].mode = "showing";
      }
    }
  };

  syncSubtitles = (sharerTime: number) => {
    // When sharing, our timestamp doesn't match the subtitles so adjust them
    // For each cue, subtract the videoTS of the sharer, then add our own
    const leftVideo = this.getVideoEl();
    const track = leftVideo?.textTracks[0];
    let offset = leftVideo.currentTime - sharerTime;
    if (track && track.cues && offset) {
      for (let i = 0; i < track.cues.length; i++) {
        let cue = track?.cues?.[i] as TextTrackCue & {
          origStart: number;
          origEnd: number;
        };
        if (!cue) {
          continue;
        }
        // console.log(cue.text, offset, cue.origStart, cue.origEnd);
        if (!cue.origStart) {
          cue.origStart = cue.startTime;
          cue.origEnd = cue.endTime;
        }
        cue.startTime = cue.origStart + offset;
        cue.endTime = cue.origEnd + offset;
      }
    }
  };

  getTimeRanges = (): { start: number; end: number }[] => {
    const leftVideo = this.getVideoEl();
    const buffers = [];
    const rangeCount = leftVideo?.buffered.length;
    for (let i = 0; i < rangeCount; i++) {
      const start = leftVideo?.buffered.start(i);
      const end = leftVideo?.buffered.end(i);
      buffers.push({ start, end });
    }
    return buffers;
  };

  setLoop = (loop: boolean): void => {
    const leftVideo = this.getVideoEl();
    leftVideo.loop = loop;
  };
}
