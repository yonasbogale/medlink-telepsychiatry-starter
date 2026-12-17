import { useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  MonitorUp,
  PhoneOff,
  PhoneCall,
  Send,
  Wifi,
  ShieldCheck,
} from 'lucide-react';
import { API_URL } from '../lib/api';

interface ChatMessage {
  id: string;
  sender: string;
  role: string;
  text: string;
  timestamp: string;
}

interface VideoConsultationRoomProps {
  roomId: string;
  userName: string;
  userRole: 'Doctor' | 'Patient';
  initialLowBandwidth?: boolean;
}

export function VideoConsultationRoom({
  roomId,
  userName,
  userRole,
  initialLowBandwidth = false,
}: VideoConsultationRoomProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [inCall, setInCall] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(!initialLowBandwidth);
  const [lowBandwidth, setLowBandwidth] = useState(initialLowBandwidth);
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    if (!inCall) return;
    const timer = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [inCall]);

  useEffect(() => {
    return () => {
      cleanupCall();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function cleanupCall() {
    if (socketRef.current) {
      socketRef.current.emit('leave-room', { roomId });
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    setInCall(false);
    setRemoteConnected(false);
    setElapsedSeconds(0);
  }

  async function startCall() {
    setMediaNotice(null);

    let localStream: MediaStream | null = null;
    try {
      localStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: lowBandwidth ? false : { width: 640, height: 360 },
      });
      streamRef.current = localStream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream;
      }
      setMicOn(true);
      setCamOn(!lowBandwidth && localStream.getVideoTracks().length > 0);
    } catch {
      setMediaNotice(
        'Camera/Mic permission unavailable or no device detected — joined in signaling & secure chat mode.',
      );
      setMicOn(false);
      setCamOn(false);
    }

    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    pcRef.current = pc;

    if (localStream) {
      localStream.getTracks().forEach((track) => pc.addTrack(track, localStream!));
    }

    const socket = io(API_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('ice-candidate', { roomId, candidate: event.candidate });
      }
    };

    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      if (remoteVideoRef.current && remoteStream) {
        remoteVideoRef.current.srcObject = remoteStream;
        setRemoteConnected(true);
      }
    };

    socket.on('connect', () => {
      socket.emit('join-room', { roomId, role: userRole, name: userName });
    });

    socket.on('peer-joined', async () => {
      if (!pcRef.current) return;
      const offer = await pcRef.current.createOffer();
      await pcRef.current.setLocalDescription(offer);
      socket.emit('webrtc-offer', { roomId, sdp: offer });
    });

    socket.on('webrtc-offer', async (payload: { sdp: RTCSessionDescriptionInit }) => {
      if (!pcRef.current) return;
      await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload.sdp));
      const answer = await pcRef.current.createAnswer();
      await pcRef.current.setLocalDescription(answer);
      socket.emit('webrtc-answer', { roomId, sdp: answer });
    });

    socket.on('webrtc-answer', async (payload: { sdp: RTCSessionDescriptionInit }) => {
      if (!pcRef.current) return;
      await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload.sdp));
    });

    socket.on('ice-candidate', async (payload: { candidate: RTCIceCandidateInit }) => {
      if (!pcRef.current || !payload.candidate) return;
      try {
        await pcRef.current.addIceCandidate(new RTCIceCandidate(payload.candidate));
      } catch {
        // Ignore stale ICE candidates
      }
    });

    socket.on('peer-left', () => {
      setRemoteConnected(false);
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    });

    socket.on('chat-message', (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });

    setInCall(true);
  }

  function toggleMic() {
    const next = !micOn;
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = next;
    });
    setMicOn(next);
    socketRef.current?.emit('media-state', {
      roomId,
      audio: next,
      video: camOn,
      lowBandwidth,
    });
  }

  function toggleCam() {
    const next = !camOn;
    streamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = next;
    });
    setCamOn(next);
    socketRef.current?.emit('media-state', {
      roomId,
      audio: micOn,
      video: next,
      lowBandwidth,
    });
  }

  async function toggleLowBandwidth() {
    const next = !lowBandwidth;
    setLowBandwidth(next);
    if (next) {
      streamRef.current?.getVideoTracks().forEach((t) => {
        t.enabled = false;
      });
      setCamOn(false);
    } else if (streamRef.current?.getVideoTracks().length) {
      streamRef.current.getVideoTracks().forEach((t) => {
        t.enabled = true;
      });
      setCamOn(true);
    }
  }

  async function handleScreenShare() {
    if (!pcRef.current || !navigator.mediaDevices?.getDisplayMedia) return;
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = displayStream.getVideoTracks()[0];
      const sender = pcRef.current.getSenders().find((s) => s.track?.kind === 'video');
      if (sender && screenTrack) {
        await sender.replaceTrack(screenTrack);
      }
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = displayStream;
      }
      screenTrack.onended = () => {
        const camTrack = streamRef.current?.getVideoTracks()[0];
        if (sender && camTrack) sender.replaceTrack(camTrack);
        if (localVideoRef.current && streamRef.current) {
          localVideoRef.current.srcObject = streamRef.current;
        }
      };
    } catch {
      // User canceled screen share
    }
  }

  function sendChat() {
    const text = chatInput.trim();
    if (!text) return;
    if (socketRef.current?.connected) {
      socketRef.current.emit('chat-message', {
        roomId,
        sender: userName,
        role: userRole,
        text,
      });
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}`,
          sender: userName,
          role: userRole,
          text,
          timestamp: new Date().toISOString(),
        },
      ]);
    }
    setChatInput('');
  }

  const mins = String(Math.floor(elapsedSeconds / 60)).padStart(2, '0');
  const secs = String(elapsedSeconds % 60).padStart(2, '0');

  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
              <ShieldCheck className="h-3.5 w-3.5" /> Encrypted WebRTC Room
            </span>
            <span className="text-xs font-mono text-slate-500">Room: {roomId}</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-slate-900">
            Live Audio & Video Telepsychiatry Consultation
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLowBandwidth}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
              lowBandwidth
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            <Wifi className="h-3.5 w-3.5" />
            {lowBandwidth ? 'Low-Bandwidth (Audio)' : 'HD Video'}
          </button>

          {inCall && (
            <span className="rounded-xl bg-rose-50 px-3 py-1.5 font-mono text-xs font-semibold text-rose-700">
              LIVE {mins}:{secs}
            </span>
          )}
        </div>
      </div>

      {mediaNotice && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          {mediaNotice}
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          <div className="relative overflow-hidden rounded-2xl bg-slate-900 aspect-video flex items-center justify-center">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className={`h-full w-full object-cover ${camOn ? 'block' : 'hidden'}`}
            />
            {!camOn && (
              <div className="text-center text-slate-300">
                <p className="text-sm font-semibold">{userName} (You)</p>
                <p className="text-xs text-slate-400">
                  {inCall ? (lowBandwidth ? 'Audio-only mode' : 'Camera off') : 'Ready to join'}
                </p>
              </div>
            )}
            <span className="absolute bottom-2 left-2 rounded-lg bg-black/60 px-2 py-1 text-[11px] font-medium text-white">
              You ({userRole})
            </span>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-slate-900 aspect-video flex items-center justify-center">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className={`h-full w-full object-cover ${remoteConnected ? 'block' : 'hidden'}`}
            />
            {!remoteConnected && (
              <div className="px-4 text-center text-slate-300">
                <p className="text-sm font-semibold">
                  {userRole === 'Doctor' ? 'Patient Stream' : 'Clinician Stream'}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {inCall
                    ? 'Waiting for peer to join the same room (open /patient or /doctor in another tab).'
                    : 'Click Join Consultation to connect'}
                </p>
              </div>
            )}
            <span className="absolute bottom-2 left-2 rounded-lg bg-black/60 px-2 py-1 text-[11px] font-medium text-white">
              {userRole === 'Doctor' ? 'Patient' : 'Clinician'}
            </span>
          </div>
        </div>

        <div className="flex flex-col rounded-2xl border bg-slate-50 p-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            In-Session Secure Chat
          </p>
          <div className="mt-2 flex-1 space-y-2 overflow-y-auto max-h-56 pr-1">
            {messages.length === 0 && (
              <p className="text-xs text-slate-400">
                Messages sent here are delivered live via Socket.IO.
              </p>
            )}
            {messages.map((m) => (
              <div key={m.id} className="rounded-xl bg-white p-2 text-xs shadow-sm">
                <span className="font-semibold text-teal-800">
                  {m.sender} ({m.role}):
                </span>{' '}
                <span className="text-slate-700">{m.text}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendChat()}
              placeholder="Type a secure message..."
              className="flex-1 rounded-xl border bg-white px-3 py-1.5 text-xs focus:outline-none"
            />
            <button
              type="button"
              onClick={sendChat}
              className="rounded-xl bg-teal-700 px-3 py-1.5 text-white hover:bg-teal-800"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 border-t pt-4">
        {!inCall ? (
          <button
            type="button"
            onClick={startCall}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <PhoneCall className="h-4 w-4" />
            Join Consultation (Audio / Video)
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={toggleMic}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
                micOn ? 'bg-slate-100 text-slate-800' : 'bg-rose-100 text-rose-800'
              }`}
            >
              {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              {micOn ? 'Mute' : 'Unmute'}
            </button>

            <button
              type="button"
              onClick={toggleCam}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
                camOn ? 'bg-slate-100 text-slate-800' : 'bg-rose-100 text-rose-800'
              }`}
            >
              {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              {camOn ? 'Camera Off' : 'Camera On'}
            </button>

            <button
              type="button"
              onClick={handleScreenShare}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-200"
            >
              <MonitorUp className="h-4 w-4" />
              Share Screen
            </button>

            <button
              type="button"
              onClick={cleanupCall}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <PhoneOff className="h-4 w-4" />
              End Call
            </button>
          </>
        )}
      </div>
    </div>
  );
}
