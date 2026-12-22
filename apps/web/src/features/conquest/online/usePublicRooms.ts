import { queryOptions, useQuery } from '@tanstack/react-query';
import { getPublicRooms } from './onlineApi.js';

const REFRESH_MS = 15_000;

const publicRoomsQuery = queryOptions({
  queryKey: ['conquest-public-rooms'],
  queryFn: getPublicRooms,
  staleTime: 0,
  refetchInterval: REFRESH_MS,
});

export function usePublicRooms() {
  return useQuery(publicRoomsQuery);
}
