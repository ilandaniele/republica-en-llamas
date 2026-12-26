/** Games of an account that a feature keeps in this browser. */
export interface AccountSaves {
  /** Sends what is left to the cloud, whether or not it works. */
  flush: () => Promise<void>;
  /** Clears the account's game from this browser. */
  leave: () => void;
}

type AccountSavesLoader = () => Promise<AccountSaves>;

const loaders: AccountSavesLoader[] = [];

/** Lets a feature take part in signing out without the shared code knowing it. */
export const registerAccountSaves = (loader: AccountSavesLoader): void => void loaders.push(loader);

export const loadAccountSaves = (): Promise<AccountSaves[]> => Promise.all(loaders.map((load) => load()));
