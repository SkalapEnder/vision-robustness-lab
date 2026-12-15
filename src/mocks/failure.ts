import { readStorage, writeStorage } from "@/shared/lib/storage";

const KEY = "vrl:mock-failure";

export const isMockFailureEnabled = () => readStorage(KEY) === true;
export const setMockFailure = (enabled: boolean) => writeStorage(KEY, enabled);
