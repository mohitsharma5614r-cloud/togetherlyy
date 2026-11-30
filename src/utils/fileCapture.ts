export class FileCapture {
  private readonly context = new AudioContext();
  private video?: HTMLVideoElement;
  private source?: MediaElementAudioSourceNode;
  private speaker?: GainNode;
  private stream?: MediaStream;
  private stopDrawing?: () => void;

  static canCaptureCanvas() {
    return typeof HTMLCanvasElement.prototype.captureStream === "function";
  }

  get routesAudio() {
    return Boolean(this.source);
  }

  unlockAudio() {
    // Start from a button press, before the file picker takes focus.
    void this.context.resume().catch(() => {});
  }

  private updateVolume = () => {
    if (this.video && this.speaker) {
      this.speaker.gain.value = this.video.muted ? 0 : this.video.volume;
    }
  };

  capture(video: HTMLVideoElement, nativeStream?: MediaStream) {
    if (this.context.state !== "running") {
      throw new Error(
        "The browser blocked file audio. Start the file share again to enable it.",
      );
    }
    this.video = video;
    const source = (this.source = this.context.createMediaElementSource(video));
    const speaker = (this.speaker = this.context.createGain());
    source.connect(speaker).connect(this.context.destination);
    video.addEventListener("volumechange", this.updateVolume);
    this.updateVolume();

    // Capture the decoded audio independently of the host's speaker volume
    // and of the tracks returned by HTMLMediaElement.captureStream().
    const output = this.context.createMediaStreamDestination();
    source.connect(output);
    const stream = (this.stream = output.stream);
    if (nativeStream) {
      nativeStream.getVideoTracks().forEach((track) => stream.addTrack(track));
      nativeStream.getAudioTracks().forEach((track) => track.stop());
    } else if (video.videoWidth && video.videoHeight) {
      this.captureCanvas(video, stream);
    }
    return stream;
  }

  private captureCanvas(video: HTMLVideoElement, stream: MediaStream) {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const drawing = canvas.getContext("2d");
    if (!drawing) {
      throw new Error("Unable to capture the picture from this file.");
    }
    const draw = () => drawing.drawImage(video, 0, 0, canvas.width, canvas.height);
    draw();
    canvas.captureStream(30).getVideoTracks().forEach((track) => {
      stream.addTrack(track);
    });
    const useVideoFrames = typeof video.requestVideoFrameCallback === "function";
    let frame = 0;
    const next = () => {
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) draw();
      frame = useVideoFrames
        ? video.requestVideoFrameCallback(next)
        : requestAnimationFrame(next);
    };
    next();
    this.stopDrawing = () => {
      if (useVideoFrames) video.cancelVideoFrameCallback(frame);
      else cancelAnimationFrame(frame);
    };
  }

  dispose() {
    this.stopDrawing?.();
    this.stream?.getTracks().forEach((track) => track.stop());
    this.video?.removeEventListener("volumechange", this.updateVolume);
    this.source?.disconnect();
    this.speaker?.disconnect();
    void this.context.close().catch(() => {});
  }
}
