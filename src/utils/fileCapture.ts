// Some browsers can play local video files but cannot capture a video element.
// Use a canvas for the picture and Web Audio for the sound in those browsers.
export class CanvasFileCapture {
  private context = new AudioContext();
  private video?: HTMLVideoElement;
  private source?: MediaElementAudioSourceNode;
  private gain?: GainNode;

  static isSupported() {
    return (
      typeof HTMLCanvasElement.prototype.captureStream === "function" &&
      typeof AudioContext === "function"
    );
  }

  unlockAudio() {
    // Call from the file picker button while the browser allows audio to start.
    void this.context.resume().catch(() => {});
  }

  private updateVolume = () => {
    if (this.video && this.gain) {
      this.gain.gain.value = this.video.muted ? 0 : this.video.volume;
    }
  };

  private detachVideo() {
    this.video?.removeEventListener("volumechange", this.updateVolume);
    this.source?.disconnect();
    this.gain?.disconnect();
  }

  capture(video: HTMLVideoElement) {
    const canvas = document.createElement("canvas");
    const drawing = canvas.getContext("2d");
    if (!drawing && video.videoWidth) {
      throw new Error("Unable to capture the picture from this file.");
    }

    // A media element can have only one source node. Keep its speaker output
    // connected across shares, and detach only the broadcast output on stop.
    if (!this.source || this.video !== video) {
      this.detachVideo();
      this.video = video;
      this.source = this.context.createMediaElementSource(video);
      this.gain = this.context.createGain();
      this.source.connect(this.gain).connect(this.context.destination);
      video.addEventListener("volumechange", this.updateVolume);
      this.updateVolume();
    }
    const source = this.source;
    const audio = this.context.createMediaStreamDestination();
    let picture: MediaStream | undefined;
    let frame: number | undefined;
    let connected = false;
    const useVideoFrames = typeof video.requestVideoFrameCallback === "function";
    const stop = () => {
      if (frame !== undefined) {
        if (useVideoFrames) video.cancelVideoFrameCallback(frame);
        else cancelAnimationFrame(frame);
        frame = undefined;
      }
      if (connected) {
        source.disconnect(audio);
        connected = false;
      }
      picture?.getTracks().forEach((track) => track.stop());
      audio.stream.getTracks().forEach((track) => track.stop());
    };

    try {
      if (video.videoWidth && video.videoHeight && drawing) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const draw = () =>
          drawing.drawImage(video, 0, 0, canvas.width, canvas.height);
        draw();
        picture = canvas.captureStream(30);
        const next = () => {
          if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) draw();
          frame = useVideoFrames
            ? video.requestVideoFrameCallback(next)
            : requestAnimationFrame(next);
        };
        next();
      }
      source.connect(audio);
      connected = true;
    } catch (error) {
      stop();
      throw error;
    }

    return {
      stream: new MediaStream([
        ...(picture?.getVideoTracks() ?? []),
        ...audio.stream.getAudioTracks(),
      ]),
      stop,
    };
  }

  dispose() {
    this.detachVideo();
    void this.context.close().catch(() => {});
  }
}
