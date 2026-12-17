import {
  ConnectedSocket,
  MessageBody,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

interface JoinPayload {
  roomId: string;
  role: string;
  name: string;
}

@WebSocketGateway({ cors: { origin: '*' } })
export class RealtimeGateway implements OnGatewayInit, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly socketMeta = new Map<string, { roomId: string; role: string; name: string }>();

  afterInit() {
    console.log('Realtime WebRTC & Chat gateway initialized');
  }

  handleDisconnect(client: Socket) {
    const meta = this.socketMeta.get(client.id);
    if (meta) {
      client.to(meta.roomId).emit('peer-left', { socketId: client.id, name: meta.name, role: meta.role });
      this.socketMeta.delete(client.id);
    }
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(@ConnectedSocket() client: Socket, @MessageBody() payload: JoinPayload) {
    const { roomId, role, name } = payload;
    client.join(roomId);
    this.socketMeta.set(client.id, { roomId, role, name });
    client.to(roomId).emit('peer-joined', { socketId: client.id, role, name });
    return { joined: true, roomId, socketId: client.id };
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(@ConnectedSocket() client: Socket, @MessageBody() payload: { roomId: string }) {
    const meta = this.socketMeta.get(client.id);
    client.leave(payload.roomId);
    if (meta) {
      client.to(payload.roomId).emit('peer-left', { socketId: client.id, name: meta.name, role: meta.role });
      this.socketMeta.delete(client.id);
    }
  }

  @SubscribeMessage('webrtc-offer')
  handleOffer(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomId: string; sdp: unknown },
  ) {
    client.to(payload.roomId).emit('webrtc-offer', { from: client.id, sdp: payload.sdp });
  }

  @SubscribeMessage('webrtc-answer')
  handleAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomId: string; sdp: unknown },
  ) {
    client.to(payload.roomId).emit('webrtc-answer', { from: client.id, sdp: payload.sdp });
  }

  @SubscribeMessage('ice-candidate')
  handleIceCandidate(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomId: string; candidate: unknown },
  ) {
    client.to(payload.roomId).emit('ice-candidate', { from: client.id, candidate: payload.candidate });
  }

  @SubscribeMessage('media-state')
  handleMediaState(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomId: string; audio: boolean; video: boolean; lowBandwidth: boolean },
  ) {
    client.to(payload.roomId).emit('media-state', { from: client.id, ...payload });
  }

  @SubscribeMessage('chat-message')
  handleChatMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { roomId: string; sender: string; role: string; text: string },
  ) {
    this.server.to(payload.roomId).emit('chat-message', {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: payload.sender,
      role: payload.role,
      text: payload.text,
      timestamp: new Date().toISOString(),
    });
  }
}
