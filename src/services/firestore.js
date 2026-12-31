// The light Firestore client: plain requests, no live connection to keep open.
let ready;
export const firestore = () =>
  (ready ??= Promise.all([import("firebase/firestore/lite"), import("../firebase/firebase-config")])
    .then(([fs, { db }]) => ({ ...fs, db }))
    .catch((error) => { ready = undefined; throw error; }));
