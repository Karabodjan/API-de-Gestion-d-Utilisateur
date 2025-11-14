export interface AddressResult {
  label: string;        // ex.: "10 Rue de la Paix 75002 Paris"
  type: string;         // "housenumber" | "street" | ...
  score: number;        // 0..1
  longitude: number;
  latitude: number;
  number?: string;
  street?: string;
  city?: string;
  postcode?: string;
  context?: string;     // dept, region, etc.
}