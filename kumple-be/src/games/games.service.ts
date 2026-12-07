import {
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Game, GameReview } from './entities/game.entity.js';
import { SupabaseService } from '../supabase/supabase.service.js';

type GameRow = Record<string, unknown>;

function firstValue(row: GameRow, ...keys: string[]) {
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) {
      return row[key];
    }
  }
  return undefined;
}

function textValue(value: unknown, fallback: string) {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (typeof value === 'number') return String(value);
  return fallback;
}

function numberValue(value: unknown, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function imageUrl(value: unknown): string | null {
  if (typeof value === 'string') {
    const url = value.trim();
    return /^https?:\/\//i.test(url)
      ? url
      : url.startsWith('//')
        ? `https:${url}`
        : null;
  }
  if (Array.isArray(value)) {
    return value.map(imageUrl).find(Boolean) || null;
  }
  if (value && typeof value === 'object') {
    const image = value as GameRow;
    for (const key of ['url', 'src', 'image', 'image_url', 'thumbnail']) {
      const url = imageUrl(image[key]);
      if (url) return url;
    }
  }
  return null;
}

function mapReview(value: unknown): GameReview[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((review): review is GameRow => Boolean(review && typeof review === 'object'))
    .map((review) => ({
      text: textValue(firstValue(review, 'text', 'content'), ''),
      author: textValue(firstValue(review, 'author', 'name'), 'Komunitas Kumple'),
    }))
    .filter((review) => review.text.length > 0);
}

function mapGame(row: GameRow): Game {
  const minPlayers = numberValue(
    firstValue(row, 'minPlayers', 'min_players', 'minplayers'),
    2,
  );
  const maxPlayers = numberValue(
    firstValue(row, 'maxPlayers', 'max_players', 'maxplayers'),
    4,
  );
  const minPlayTime = firstValue(
    row,
    'minPlayTime',
    'min_play_time',
    'min_playtime',
    'minplaytime',
  );
  const maxPlayTime = firstValue(
    row,
    'maxPlayTime',
    'max_play_time',
    'max_playtime',
    'maxplaytime',
  );
  const playTime = firstValue(row, 'playingTime', 'playing_time', 'play_time');
  const duration = textValue(
    firstValue(row, 'duration'),
    minPlayTime !== undefined || maxPlayTime !== undefined
      ? `${numberValue(minPlayTime, numberValue(playTime, 0))}-${numberValue(maxPlayTime, numberValue(playTime, 0))} Menit`
      : playTime !== undefined
        ? `${numberValue(playTime, 0)} Menit`
        : 'Belum tersedia',
  );
  const categories = firstValue(row, 'category', 'categories', 'game_category');
  const category = Array.isArray(categories) ? categories[0] : categories;

  return {
    id: textValue(firstValue(row, 'id', 'game_id', 'slug'), ''),
    name: textValue(firstValue(row, 'name', 'title', 'game_name'), 'Game'),
    category: textValue(category, 'Strategy'),
    minPlayers,
    maxPlayers,
    duration,
    image: imageUrl(
      firstValue(row, 'image', 'image_url', 'thumbnail', 'cover_image'),
    ),
    description: textValue(
      firstValue(row, 'description', 'description_preview', 'summary'),
      'Deskripsi belum tersedia.',
    ),
    difficulty: textValue(firstValue(row, 'difficulty'), 'Belum tersedia'),
    communityRating: textValue(
      firstValue(
        row,
        'communityRating',
        'community_rating',
        'average_rating',
        'rating',
      ),
      'Belum ada rating',
    ),
    reviews: mapReview(firstValue(row, 'reviews')),
  };
}

@Injectable()
export class GamesService {
  private readonly logger = new Logger(GamesService.name);
  private readonly tableName: string;

  constructor(
    private readonly supabaseService: SupabaseService,
    configService: ConfigService,
  ) {
    this.tableName =
      configService.get<string>('SUPABASE_GAMES_TABLE') ?? 'boardgames';
  }

  async findAll(search: string): Promise<Game[]> {
    const query = search.trim();
    if (!query) return [];

    const { data, error } = await this.supabaseService.client
      .from(this.tableName)
      .select('*')
      .ilike('name', `%${query}%`)
      .order('name', { ascending: true })
      .limit(12);

    if (error) {
      this.throwDatabaseError('search games', error);
    }

    return (data ?? []).map((row) => mapGame(row));
  }

  async findOne(id: string): Promise<Game> {
    const { data, error } = await this.supabaseService.client
      .from(this.tableName)
      .select('*')
      .eq('game_id', id)
      .maybeSingle();

    if (error) {
      this.throwDatabaseError('load game details', error);
    }
    if (!data) {
      throw new NotFoundException(`Game "${id}" tidak ditemukan`);
    }

    return mapGame(data);
  }

  private throwDatabaseError(
    operation: string,
    error: { code?: string; message: string },
  ): never {
    this.logger.error(
      `Could not ${operation} in Supabase (${error.code ?? 'unknown'}): ${error.message}`,
    );
    throw new ServiceUnavailableException(
      'Data game dari Supabase sedang tidak tersedia.',
    );
  }
}
