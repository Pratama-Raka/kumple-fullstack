import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { SupabaseService } from '../supabase/supabase.service.js';
import { GamesService } from './games.service.js';

describe('GamesService', () => {
  let service: GamesService;
  const query = {
    select: vi.fn(),
    ilike: vi.fn(),
    order: vi.fn(),
    limit: vi.fn(),
    eq: vi.fn(),
    maybeSingle: vi.fn(),
  };
  const client = {
    from: vi.fn(() => query),
  };
  const supabaseService = { client };

  beforeEach(async () => {
    vi.clearAllMocks();
    query.select.mockReturnValue(query);
    query.ilike.mockReturnValue(query);
    query.order.mockReturnValue(query);
    query.limit.mockResolvedValue({
      data: [
        {
          id: 13,
          name: 'Catan',
          category: ['Strategy'],
          min_players: 3,
          max_players: 4,
          min_playtime: 60,
          max_playtime: 120,
          image_url: 'https://images.example.test/catan.jpg',
        },
      ],
      error: null,
    });
    query.eq.mockReturnValue(query);
    query.maybeSingle.mockResolvedValue({
      data: { game_id: 13, name: 'Catan' },
      error: null,
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GamesService,
        { provide: SupabaseService, useValue: supabaseService },
        {
          provide: ConfigService,
          useValue: { get: vi.fn(() => 'games') },
        },
      ],
    }).compile();

    service = module.get<GamesService>(GamesService);
  });

  it('searches Supabase and maps board-game rows for the frontend', async () => {
    await expect(service.findAll('Catan')).resolves.toMatchObject([
      {
        id: '13',
        name: 'Catan',
        category: 'Strategy',
        minPlayers: 3,
        maxPlayers: 4,
        duration: '60-120 Menit',
        image: 'https://images.example.test/catan.jpg',
      },
    ]);
    expect(client.from).toHaveBeenCalledWith('boardgames');
    expect(query.ilike).toHaveBeenCalledWith('name', '%Catan%');
    expect(query.limit).toHaveBeenCalledWith(12);
  });

  it('does not query Supabase for an empty search', async () => {
    await expect(service.findAll(' ')).resolves.toEqual([]);
    expect(client.from).not.toHaveBeenCalled();
  });

  it('loads one game by id', async () => {
    await expect(service.findOne('13')).resolves.toMatchObject({
      id: '13',
      name: 'Catan',
    });
    expect(query.eq).toHaveBeenCalledWith('game_id', '13');
  });
});
