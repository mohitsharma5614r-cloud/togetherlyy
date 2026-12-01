export function requestFileShareStereo(sdp: string): string {
  return sdp
    .split(/(?=^m=)/m)
    .map((section) => {
      if (!section.startsWith("m=audio ")) {
        return section;
      }
      const lineEnding = section.includes("\r\n") ? "\r\n" : "\n";
      const lines = section.split(lineEnding);
      const opus = lines.findIndex((line) =>
        /^a=rtpmap:\d+ opus\/48000\/2$/i.test(line),
      );
      if (opus === -1) {
        return section;
      }

      const payload = lines[opus].split(" ")[0].slice("a=rtpmap:".length);
      const prefix = `a=fmtp:${payload} `;
      const fmtp = lines.findIndex((line) => line.startsWith(prefix));
      if (fmtp === -1) {
        lines.splice(opus + 1, 0, `${prefix}stereo=1`);
      } else {
        const parameters = lines[fmtp].slice(prefix.length).split(";");
        const otherParameters = parameters.filter(
          (parameter) => !/^stereo\s*=/i.test(parameter.trim()),
        );
        lines[fmtp] = prefix + [...otherParameters, "stereo=1"].join(";");
      }
      return lines.join(lineEnding);
    })
    .join("");
}
