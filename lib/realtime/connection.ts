/**
 * WebRTC plumbing for the Realtime API, deliberately free of React and of any
 * interview logic: it moves audio and JSON events, nothing more.
 */
const CALLS_URL = "https://api.openai.com/v1/realtime/calls";

export type ConnectionCloseReason = "failed" | "remote";

export type RealtimeConnectionOptions = {
  clientSecret: string;
  model: string;
  stream: MediaStream;
  audioElement: HTMLAudioElement;
  onEvent: (event: unknown) => void;
  onOpen: () => void;
  onClose: (reason: ConnectionCloseReason) => void;
  signal?: AbortSignal;
};

export class RealtimeConnection {
  private constructor(
    private readonly pc: RTCPeerConnection,
    private readonly channel: RTCDataChannel,
  ) {}

  static async connect(
    options: RealtimeConnectionOptions,
  ): Promise<RealtimeConnection> {
    const pc = new RTCPeerConnection();
    let closed = false;

    const fail = (reason: ConnectionCloseReason) => {
      if (closed) return;
      closed = true;
      options.onClose(reason);
    };

    try {
      pc.ontrack = (event) => {
        options.audioElement.srcObject = event.streams[0];
        void options.audioElement.play().catch(() => {
          // Autoplay can be refused until the user interacts; the interview is
          // always started by a click, so this is a belt-and-braces catch.
        });
      };

      pc.onconnectionstatechange = () => {
        if (
          pc.connectionState === "failed" ||
          pc.connectionState === "disconnected"
        ) {
          fail("failed");
        } else if (pc.connectionState === "closed") {
          fail("remote");
        }
      };

      for (const track of options.stream.getAudioTracks()) {
        pc.addTrack(track, options.stream);
      }

      const channel = pc.createDataChannel("oai-events");
      channel.onopen = () => options.onOpen();
      channel.onmessage = (event) => {
        try {
          options.onEvent(JSON.parse(event.data as string));
        } catch {
          // A malformed frame is not worth ending an interview over.
        }
      };

      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      const response = await fetch(
        `${CALLS_URL}?model=${encodeURIComponent(options.model)}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${options.clientSecret}`,
            "Content-Type": "application/sdp",
          },
          body: offer.sdp,
          signal: options.signal,
        },
      );

      if (!response.ok) {
        throw new Error(`SDP exchange failed with status ${response.status}`);
      }

      await pc.setRemoteDescription({
        type: "answer",
        sdp: await response.text(),
      });

      return new RealtimeConnection(pc, channel);
    } catch (error) {
      closed = true;
      pc.close();
      throw error;
    }
  }

  send(event: Record<string, unknown>): void {
    if (this.channel.readyState !== "open") return;
    this.channel.send(JSON.stringify(event));
  }

  close(): void {
    try {
      this.channel.close();
    } catch {
      // Already gone.
    }
    this.pc.getSenders().forEach((sender) => sender.track?.stop());
    this.pc.close();
  }
}
