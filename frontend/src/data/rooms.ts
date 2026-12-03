export interface Room {
  id: number;
  categoryId: 'ac' | 'non-ac' | 'hall';
  categoryName: 'AC Rooms' | 'Non AC Rooms' | 'Hall';
  name: string;
  rate: number;
  capacity: number;
  bedType: string;
  description: string;
  amenities: string[];
  image: string;
  badge?: string;
}

export interface CategoryInfo {
  id: 'all' | 'ac' | 'non-ac' | 'hall';
  label: string;
  icon: string;
  description: string;
}
