const FRESH_FOR = 5 * 60 * 1000; // milliseconds
const MOST = 80; // answers kept; the oldest leaves first

/**
 * Keeps the API's answers in memory, so a page that was open a moment ago is there at once.
 * It knows nothing about pages or React. A key is a list that starts with its kind: ['title', 'tt0099685'].
 * The kinds in `lasting` are also kept on the device, for the next visit.
 */
export class QueryCache {
  #answers = new Map(); // key as text => { kind, data, askedAt }
  #asking = new Map(); // key as text => { promise, askedAt }, for requests on their way
  #markedOldAt = new Map(); // kind => when
  #device;
  #lasting;

  /** @param {import('../memory/DeviceMemory.js').DeviceMemory} device  @param {string[]} lasting */
  constructor(device, lasting) {
    this.#device = device;
    this.#lasting = new Set(lasting);
  }

  /**
   * The kept answer as { data, old, lastVisit }, or null. old: the server may know better by now.
   * lastVisit: it's from an earlier visit, good to look at until the new answer is here.
   */
  kept(key) {
    const id = JSON.stringify(key);
    const answer = this.#answers.get(id);
    if (!answer) return this.#fromLastVisit(key[0], id);
    const old = Date.now() - answer.askedAt > FRESH_FOR || this.#isMarkedOld(key[0], answer.askedAt);
    return { data: answer.data, old, lastVisit: false };
  }

  /** The answer to a question: the kept one while it's fresh, otherwise the server's. */
  need(key, ask) {
    const kept = this.kept(key);
    return kept && !kept.old ? Promise.resolve(kept.data) : this.load(key, ask);
  }

  /** Asks the server and keeps the answer. Two that ask the same at the same time share one request. */
  load(key, ask) {
    const id = JSON.stringify(key);
    const onItsWay = this.#asking.get(id);
    if (onItsWay && !this.#isMarkedOld(key[0], onItsWay.askedAt)) return onItsWay.promise;

    const request = { askedAt: Date.now() };
    request.promise = ask().then(
      (data) => {
        if (this.#finish(id, request)) this.#keep(id, { kind: key[0], data, askedAt: request.askedAt });
        return data;
      },
      (error) => {
        this.#finish(id, request);
        throw error;
      },
    );
    this.#asking.set(id, request);
    return request.promise;
  }

  /** Something changed on the server: these kinds of answers are only good for going back. */
  markOld(kinds) {
    kinds.forEach((kind) => this.#markedOldAt.set(kind, Date.now()));
    this.#device.forgetAnswers((id) => kinds.includes(JSON.parse(id)[0]));
  }

  /** Forgets everything, for example when somebody else signs in. Requests on their way won't be kept either. */
  clear() {
    this.#answers.clear();
    this.#asking.clear();
    this.#device.forgetAnswers();
  }

  #fromLastVisit(kind, id) {
    const data = this.#lasting.has(kind) ? this.#device.answer(id) : undefined;
    return data === undefined ? null : { data, old: true, lastVisit: true };
  }

  #isMarkedOld(kind, askedAt) {
    return askedAt <= (this.#markedOldAt.get(kind) ?? -1);
  }

  /** @returns {boolean} whether this is still the latest request for its key */
  #finish(id, request) {
    return this.#asking.get(id) === request && this.#asking.delete(id);
  }

  #keep(id, answer) {
    this.#answers.delete(id); // so it moves to the end of the line
    this.#answers.set(id, answer);
    if (this.#answers.size > MOST) this.#answers.delete(this.#answers.keys().next().value);
    const current = !this.#isMarkedOld(answer.kind, answer.askedAt); // no, if the user rated something meanwhile
    if (current && this.#lasting.has(answer.kind)) this.#device.keepAnswer(id, answer.data);
  }
}
