/**
 * Service de recherche d’adresses.
 * Il interroge l’API publique française d’adresses et convertit la réponse
 * en un format simplifié (AddressResult).
 */

import { HttpService } from '@nestjs/axios';
import { Injectable, BadGatewayException } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { AddressResult } from './types/address-result.type';

@Injectable()
export class AddressService {
  private readonly baseUrl =
    process.env.ADDRESS_API_BASE ?? 'https://api-adresse.data.gouv.fr';

  // Injecte HttpService pour effectuer des requêtes HTTP externes
  constructor(private readonly http: HttpService) {}

  /**
   * Recherche des adresses à partir d’une chaîne de requête (q)
   * et d’un nombre maximal de résultats (limit).
   */
  async search(q: string, limit: number): Promise<AddressResult[]> {
    // Si la requête est vide ou ne contient que des espaces, on ne fait aucun appel externe
    if (!q || !q.trim()) return [];

    try {
      // Appelle l’API externe via HttpService (RxJS → promesse avec firstValueFrom)
      const { data } = await firstValueFrom(
        this.http.get(`${this.baseUrl}/search/`, {
          params: { q, limit },
        }),
      );

      // L’API renvoie un GeoJSON avec un tableau "features"
      const features = Array.isArray(data?.features) ? data.features : [];

      // Transforme chaque feature en un objet AddressResult simplifié
      return features.map((f: any) => {
        const props = f?.properties ?? {};
        const [lon, lat] = Array.isArray(f?.geometry?.coordinates)
          ? f.geometry.coordinates
          : [undefined, undefined];

        const res: AddressResult = {
          label: props.label,
          type: props.type,
          score: props.score,
          longitude: lon,
          latitude: lat,
          number: props.housenumber,
          street: props.street,
          city: props.city,
          postcode: props.postcode,
          context: props.context,
        };

        return res;
      });
    } catch (e: any) {
      
      throw new BadGatewayException('Failed to contact address service');
    }
  }
}
