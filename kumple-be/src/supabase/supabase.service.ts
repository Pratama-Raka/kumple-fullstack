import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private supabaseClient: SupabaseClient | null = null;

  constructor(private readonly configService: ConfigService) {}

  get client(): SupabaseClient {
    if (this.supabaseClient) {
      return this.supabaseClient;
    }

    const url = this.configService.get<string>('SUPABASE_URL');
    const key = this.configService.get<string>('SUPABASE_KEY');
    if (!url || !key) {
      throw new ServiceUnavailableException(
        'Configure SUPABASE_URL and SUPABASE_KEY in the backend environment.',
      );
    }

    this.supabaseClient = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
    return this.supabaseClient;
  }
}
