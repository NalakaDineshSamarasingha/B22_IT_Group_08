/** Everything the Register page asks for. */
export interface Account {
  fullName: string;
  email: string;
  username: string;
  password: string;
}

/** A second Client. Registered once, then reused: users cannot be deleted in the app. */
export const JANE: Account = {
  fullName: 'Jane Doe', email: 'jane.doe@mail.com', username: 'jane_doe', password: 'Jane@1234',
};

/** A Client who never buys anything. */
export const NEWBIE: Account = {
  fullName: 'New Bie', email: 'newbie@mail.com', username: 'newbie_01', password: 'Newbie123',
};

/** An account that is not registered yet, e.g. john_mfx2k1a9. */
export function newAccount(prefix = 'john', fullName = 'John Silva'): Account {
  const username = `${prefix}_${Date.now().toString(36)}${Math.floor(Math.random() * 36).toString(36)}`;
  return { fullName, email: `${username}@mail.com`, username, password: 'Secret123' };
}
