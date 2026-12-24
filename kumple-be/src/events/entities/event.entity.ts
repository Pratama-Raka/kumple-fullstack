export class Event {
  id!: string;
  title!: string;
  description!: string;
  venue!: string;
  venueName!: string;
  date!: string;
  time!: string;
  capacity!: number;
  filled!: number;
  games!: string[];
  hostId!: string | null;
  hostName!: string | null;
  participants!: string[];
  participantIds!: string[];
}
