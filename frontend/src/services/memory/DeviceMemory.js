const STORAGE_KEY = 'watchnext:device';
const NOTHING = { user: null, answers: {}, notes: {} };

/**
 * What this device keeps between visits: who was signed in, the last picks they saw, and small notes like their last
 * searches. So the site opens with something to look at while the sign-in is checked and the new picks are on their way.
 * Signing out, or signing in as somebody else, empties it.
 */
export class DeviceMemory {
  #kept;
  #storage;

  /** @param {Storage|null} storage  null: nothing is kept */
  constructor(storage) {
    this.#storage = storage;
    this.#kept = this.#saved();
  }

  /** Who was signed in last time, or null. Only for what to show first: the server checks every request itself. */
  get user() {
    return this.#kept.user;
  }

  /** @param {import('../auth/AuthService.js').AuthUser|null} user  null: signed out */
  setUser(user) {
    const same = user !== null && user.id === this.#kept.user?.id;
    this.#save(same ? { ...this.#kept, user } : { ...NOTHING, user });
  }

  answer(id) {
    return this.#kept.answers[id];
  }

  keepAnswer(id, data) {
    if (this.#kept.user) this.#save({ ...this.#kept, answers: { ...this.#kept.answers, [id]: data } });
  }

  /** @param {(id: string) => boolean} [which]  all of them without it */
  forgetAnswers(which = () => true) {
    const others = Object.entries(this.#kept.answers).filter(([id]) => !which(id));
    this.#save({ ...this.#kept, answers: Object.fromEntries(others) });
  }

  note(name) {
    return this.#kept.notes[name];
  }

  keepNote(name, value) {
    this.#save({ ...this.#kept, notes: { ...this.#kept.notes, [name]: value } });
  }

  #save(kept) {
    this.#kept = kept;
    try {
      this.#storage?.setItem(STORAGE_KEY, JSON.stringify(kept));
    } catch {
      this.#storage?.removeItem(STORAGE_KEY); // full: an old copy would be worse than none
    }
  }

  #saved() {
    try {
      return { ...NOTHING, ...JSON.parse(this.#storage?.getItem(STORAGE_KEY) ?? '{}') };
    } catch {
      return NOTHING;
    }
  }
}
