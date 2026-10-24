import api from '../api/interceptor';
import { BackendCollectionPoint, CollectionPointItem, Coordinate } from './types';

export function calculateDistanceKm(from: Coordinate, to: Coordinate) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(to.latitude - from.latitude);
  const dLng = toRadians(to.longitude - from.longitude);
  const lat1 = toRadians(from.latitude);
  const lat2 = toRadians(to.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

function formatDistance(distanceKm: number) {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${distanceKm.toFixed(1)} km`;
}

function mapTypeToLabel(siteType?: string | null) {
  if (!siteType) return 'Tổng hợp';
  switch (siteType) {
    case 'CENTER':
      return 'Trung tâm tái chế';
    default:
      return 'Tổng hợp';
  }
}

function toCoordinateNumber(value?: number | string | null) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export async function getNearbyCollectionPoints(
  coordinate: Coordinate,
): Promise<CollectionPointItem[]> {
  try {
    const response = await api.get<BackendCollectionPoint[]>('/collection-points', {
      params: {
        lat: coordinate.latitude,
        lng: coordinate.longitude,
        radius: 10,
      },
    });
    const points = Array.isArray(response.data) ? response.data : [];

    return points
      .map((point) => ({
        ...point,
        latitude: toCoordinateNumber(point.latitude),
        longitude: toCoordinateNumber(point.longitude),
      }))
      .filter(
        (point): point is BackendCollectionPoint & { latitude: number; longitude: number } =>
          point.latitude !== null && point.longitude !== null,
      )
      .map((point) => {
        const distanceKm = calculateDistanceKm(coordinate, {
          latitude: point.latitude,
          longitude: point.longitude,
        });

        return {
          id: point.id,
          name: point.name?.trim() || 'Diem thu gom',
          address: point.address?.trim() || 'Chua co dia chi',
          lat: point.latitude,
          lng: point.longitude,
          open: point.status === 'APPROVED',
          distanceKm,
          distanceLabel: formatDistance(distanceKm),
          types: mapTypeToLabel(point.collectionProfile?.siteType),
          hours: 'Lien he diem thu gom',
          phone: '1900 000 000',
          avatarUrl: point.avatarUrl || point.avatar_url || '',
        };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  } catch (error: any) {
    throw error;
  }
}
