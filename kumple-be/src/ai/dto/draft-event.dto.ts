import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class DraftEventDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(10, { message: 'Ceritakan event-mu minimal 10 karakter' })
  @MaxLength(500, { message: 'Cerita event maksimal 500 karakter' })
  prompt!: string;
}
