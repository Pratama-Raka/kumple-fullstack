import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AiService } from './ai.service.js';
import { DraftEventDto } from './dto/draft-event.dto.js';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(200)
  @Post('event-draft')
  draftEvent(@Body() dto: DraftEventDto) {
    return this.aiService.draftEvent(dto.prompt);
  }
}
