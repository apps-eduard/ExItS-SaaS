import {
  consumerStorageKey,
  readConsumerItem,
  removeConsumerItem,
  writeConsumerItem,
} from "@/storage/consumer-storage";

const REMEMBER_ME_KEY = consumerStorageKey("rememberMe");
const REMEMBERED_USERNAME_KEY = consumerStorageKey("rememberedUsername");

export function readRememberMePreference(): boolean {
  return readConsumerItem("local", REMEMBER_ME_KEY) === "1";
}

export function writeRememberMePreference(enabled: boolean): void {
  if (enabled) {
    writeConsumerItem("local", REMEMBER_ME_KEY, "1");
  } else {
    removeConsumerItem("local", REMEMBER_ME_KEY);
    removeConsumerItem("local", REMEMBERED_USERNAME_KEY);
  }
}

export function readRememberedUsername(): string {
  if (!readRememberMePreference()) {
    return "";
  }
  return readConsumerItem("local", REMEMBERED_USERNAME_KEY)?.trim() ?? "";
}

export function persistRememberedUsername(username: string, remember: boolean): void {
  writeRememberMePreference(remember);
  if (!remember) {
    return;
  }
  writeConsumerItem("local", REMEMBERED_USERNAME_KEY, username.trim());
}
