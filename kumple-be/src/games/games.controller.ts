import { Controller, Get, Param, Query } from '@nestjs/common';
import { GamesService } from './games.service.js';
import { Public } from '../auth/decorators/public.decorator.js';

@Public()
@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Get()
  findAll(@Query('search') search = '') {
    return this.gamesService.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.gamesService.findOne(id);
  }
}
