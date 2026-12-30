// Talks to Firebase: accounts (Authentication) and posts (Firestore). Loaded only when the board is open.
const V = 'https://www.gstatic.com/firebasejs/11.0.2/';
export async function connect(cfg) {
  const [{ initializeApp }, A, D] = await Promise.all([import(V + 'firebase-app.js'), import(V + 'firebase-auth.js'), import(V + 'firebase-firestore.js')]);
  const app = initializeApp(cfg), auth = A.getAuth(app), db = D.getFirestore(app), mine = () => D.doc(db, 'users', auth.currentUser.uid);
  const look = async (u) => { if (!u) return null; const d = (await D.getDoc(D.doc(db, 'users', u.uid))).data() || {}, b = await D.getDoc(D.doc(db, 'admins', u.uid)); return { uid: u.uid, email: u.email, checked: u.emailVerified, name: d.name || '', news: !!d.news, last: d.last, boss: b.exists() }; };
  const save = async (u, name, news, last) => D.setDoc(D.doc(db, 'users', u.uid), { name, email: u.email, news, at: D.serverTimestamp(), ...(last ? { last } : {}) });
  return {
    user: (f) => A.onAuthStateChanged(auth, async (u) => f(await look(u))),
    async join(email, pass, name, news) { const { user } = await A.createUserWithEmailAndPassword(auth, email, pass); await save(user, name, news); await A.sendEmailVerification(user, { url: location.origin + '/#board' }); return look(user); },
    async enter(email, pass) { return look((await A.signInWithEmailAndPassword(auth, email, pass)).user); },
    leave: () => A.signOut(auth), forgot: (email) => A.sendPasswordResetEmail(auth, email), again: () => A.sendEmailVerification(auth.currentUser, { url: location.origin + '/#board' }),
    async fresh() { await auth.currentUser.reload(); await auth.currentUser.getIdToken(true); return look(auth.currentUser); },
    async news(me, on) { await D.updateDoc(mine(), { news: on }); },
    posts: (n, f, bad) => D.onSnapshot(D.query(D.collection(db, 'posts'), D.orderBy('at', 'desc'), D.limit(n)), (s) => f(s.docs.map((d) => { const x = d.data({ serverTimestamps: 'estimate' }); return { id: d.id, uid: x.uid, name: x.name, game: x.game, text: x.text, at: x.at?.toDate() || new Date() }; })), bad),
    async post(me, game, text) { const b = D.writeBatch(db), t = D.serverTimestamp(), p = D.doc(D.collection(db, 'posts')); b.update(mine(), { last: t, post: p.id }); b.set(p, { uid: me.uid, name: me.name, game, text, at: t }); await b.commit(); },
    remove: (id) => D.deleteDoc(D.doc(db, 'posts', id)), report: (me, id) => D.setDoc(D.doc(db, 'reports', me.uid + '_' + id), { post: id, uid: me.uid, at: D.serverTimestamp() }),
    async gone(me, pass) { const u = auth.currentUser; await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, pass)); for (;;) { const s = await D.getDocs(D.query(D.collection(db, 'posts'), D.where('uid', '==', u.uid), D.limit(100))); if (s.empty) break; for (const d of s.docs) await D.deleteDoc(d.ref); } await D.deleteDoc(mine()); await A.deleteUser(u); },
  };
}
