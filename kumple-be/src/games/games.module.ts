import { Module } from '@nestjs/common';
import { GamesController } from './games.controller.js';
import { GamesService } from './games.service.js';
import { SupabaseService } from '../supabase/supabase.service.js';

@Module({
  controllers: [GamesController],
  providers: [GamesService, SupabaseService],
})
export class GamesModule {}
