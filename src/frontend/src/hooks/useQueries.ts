import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { PersistentProfile } from "../backend";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

export function useCallerProfile() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useCallerPersistentProfile() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["callerPersistentProfile"],
    queryFn: async () => {
      if (!actor || !identity) return null;
      try {
        return await actor.getPersistentProfile(identity.getPrincipal());
      } catch {
        return null;
      }
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useSavePersistentProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: PersistentProfile) => {
      if (!actor) throw new Error("Not authenticated");
      await actor.saveCallerUserProfile({ name: profile.name });
      await actor.savePersistentProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["callerProfile"] });
      queryClient.invalidateQueries({ queryKey: ["callerPersistentProfile"] });
    },
  });
}
