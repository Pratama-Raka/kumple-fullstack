export interface GameReview {
  text: string;
  author: string;
}

export interface Game {
  id: string;
  name: string;
  category: string;
  minPlayers: number;
  maxPlayers: number;
  duration: string;
  image: string | null;
  description: string;
  difficulty: string;
  communityRating: string;
  reviews: GameReview[];
}
