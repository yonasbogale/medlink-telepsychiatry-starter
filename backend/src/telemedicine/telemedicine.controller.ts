import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('telemedicine')
@Controller('telemedicine')
export class TelemedicineController {
  @Get('sessions')
  sessions() {
    return {
      data: [
        { id: 'room-101', patient: 'Abebe T.', clinician: 'Dr. Hana Bekele', mode: 'LOW_BANDWIDTH_AUDIO_FIRST', status: 'READY' },
        { id: 'room-102', patient: 'Mekdes K.', clinician: 'Dr. Samuel T.', mode: 'STANDARD_WEBRTC', status: 'WAITING' },
      ],
    };
  }

  @Post('sessions/token')
  createRoomToken(@Body() body: { roomId: string; lowBandwidth?: boolean }) {
    return {
      message: 'LiveKit session room ready (connect LiveKit credentials for live media).',
      data: {
        roomId: body.roomId,
        lowBandwidth: Boolean(body.lowBandwidth),
        codec: body.lowBandwidth ? 'opus-24kbps (low bandwidth)' : 'vp8-opus (HD)',
      },
    };
  }
}
