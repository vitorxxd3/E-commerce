import type { AccountProfile } from "@/types/modelosDaLoja";
import type { CartLine } from "./carrinhoSlice";
import type { AppStore } from "./configuracaoDaStore";

const cartStorageKey = "otimo:cart:v1";
const accountStorageKey = "otimo:account:v1";
const signedOutMarker = "signed-out";

export function readPersistedCartLines(): CartLine[] {
  try {
    const storedCart = window.localStorage.getItem(cartStorageKey);
    return storedCart ? (JSON.parse(storedCart) as CartLine[]) : [];
  } catch {
    return [];
  }
}

export function readPersistedAccountProfile(): AccountProfile | null | undefined {
  try {
    const storedAccount = window.localStorage.getItem(accountStorageKey);
    if (storedAccount === null) return undefined;
    if (storedAccount === signedOutMarker) return null;
    return JSON.parse(storedAccount) as AccountProfile;
  } catch {
    return undefined;
  }
}

export function persistCartAndAccountOnChange(store: AppStore): () => void {
  let previousCartLines = store.getState().cart.lines;
  let previousAccountProfile = store.getState().account.signedInProfile;
  return store.subscribe(() => {
    const { cart, account } = store.getState();
    if (cart.lines !== previousCartLines) {
      previousCartLines = cart.lines;
      window.localStorage.setItem(cartStorageKey, JSON.stringify(cart.lines));
    }
    if (account.signedInProfile !== previousAccountProfile) {
      previousAccountProfile = account.signedInProfile;
      window.localStorage.setItem(
        accountStorageKey,
        account.signedInProfile ? JSON.stringify(account.signedInProfile) : signedOutMarker,
      );
    }
  });
}
