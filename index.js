// ============================================================
//  Async / Await Checkpoint — 5 tâches
// ============================================================

// ── Utilitaires ───────────────────────────────────────────────

// Transforme setTimeout en Promise → permet d'utiliser await pour attendre
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sep = (label) => console.log(`\n${"─".repeat(55)}\n  ${label}\n${"─".repeat(55)}`);

// Simule un appel API réseau (remplace fetch pour éviter les dépendances)
function fakeAPI(endpoint, { fail = false, latency = 600 } = {}) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) {
        return reject(new Error(`Erreur réseau : "${endpoint}" inaccessible`));
      }
      const db = {
        "/users":   [{ id: 1, name: "Alice" }, { id: 2, name: "Bob" }],
        "/posts":   [{ id: 1, title: "Maîtriser Async/Await" }, { id: 2, title: "Node.js en pratique" }],
        "/weather": { city: "Tunis", temp: 32, unit: "°C" },
        "/news":    [{ headline: "Async/Await simplifie le JS asynchrone" }],
        "/products":[{ id: 1, name: "Laptop", price: 1200 }, { id: 2, name: "Phone", price: 800 }],
      };
      resolve({ endpoint, data: db[endpoint] ?? `Données de ${endpoint}` });
    }, latency);
  });
}

// ─────────────────────────────────────────────────────────────
//  TÂCHE 01 — Itération avec Async/Await
//  Affiche chaque valeur avec 1 seconde d'écart
// ─────────────────────────────────────────────────────────────
async function iterateWithAsyncAwait(values) {
  sep("TÂCHE 01 — Itération avec Async/Await");
  for (const value of values) {
    await delay(1000);              // attend 1 seconde avant chaque log
    console.log(`  ⏱  Valeur : ${value}`);
  }
  console.log("  ✅ Itération terminée");
}

// ─────────────────────────────────────────────────────────────
//  TÂCHE 02 — Attente d'un appel API
//  Simule un fetch et attend la réponse avant de logguer
// ─────────────────────────────────────────────────────────────
async function awaitCall() {
  sep("TÂCHE 02 — Attente d'un appel API");
  console.log("  ⏳ Appel en cours vers /users...");
  const response = await fakeAPI("/users");
  console.log("  ✅ Données reçues :", JSON.stringify(response.data));
}

// ─────────────────────────────────────────────────────────────
//  TÂCHE 03A — Gestion des erreurs avec Async/Await
//  try/catch intercepte l'échec de l'API et affiche un message clair
// ─────────────────────────────────────────────────────────────
async function awaitCallWithError() {
  sep("TÂCHE 03A — Gestion des erreurs Async/Await");
  console.log("  ⏳ Appel vers un endpoint qui va échouer...");
  try {
    const response = await fakeAPI("/broken", { fail: true });
    console.log("  Données :", response.data); // ne sera jamais atteint
  } catch (error) {
    console.error(`  ❌ Erreur interceptée : ${error.message}`);
    console.log("  ℹ️  Impossible de charger les données. Veuillez réessayer plus tard.");
  }
}

// ─────────────────────────────────────────────────────────────
//  TÂCHE 03B — Chaînage d'appels asynchrones (chainedAsyncFunctions)
//  3 fonctions async appelées séquentiellement avec await
// ─────────────────────────────────────────────────────────────
async function step1() {
  await delay(1000);
  console.log("  ✅ Étape 1 — Authentification réussie");
}

async function step2() {
  await delay(1000);
  console.log("  ✅ Étape 2 — Profil utilisateur chargé");
}

async function step3() {
  await delay(1000);
  console.log("  ✅ Étape 3 — Tableau de bord prêt");
}

async function chainedAsyncFunctions() {
  sep("TÂCHE 03B — Chaînage d'appels Async/Await");
  console.log("  ⏳ Démarrage de la séquence...");
  await step1();   // attend que step1 soit fini avant de lancer step2
  await step2();   // idem
  await step3();
  console.log("  🎉 Séquence complète (3 secondes écoulées)");
}

// ─────────────────────────────────────────────────────────────
//  TÂCHE 04 — Requêtes simultanées (Promise.all)
//  Deux appels lancés EN MÊME TEMPS — on attend que les DEUX finissent
// ─────────────────────────────────────────────────────────────
async function concurrentRequests() {
  sep("TÂCHE 04 — Requêtes simultanées (Promise.all)");
  console.log("  ⏳ Lancement simultané de /users et /posts...");

  const [users, posts] = await Promise.all([
    fakeAPI("/users"),
    fakeAPI("/posts"),
  ]);

  console.log("  ✅ /users  :", JSON.stringify(users.data));
  console.log("  ✅ /posts  :", JSON.stringify(posts.data));
  console.log("  ℹ️  Les deux réponses sont arrivées en parallèle");
}

// ─────────────────────────────────────────────────────────────
//  TÂCHE 05 — Appels parallèles depuis un tableau d'URLs
//  Mappe chaque URL vers un appel API, attend tous les résultats
// ─────────────────────────────────────────────────────────────
async function parallelCalls(urls) {
  sep("TÂCHE 05 — Appels parallèles (Promise.all sur tableau d'URLs)");
  console.log(`  ⏳ ${urls.length} requêtes lancées en parallèle...`);

  const results = await Promise.all(
    urls.map((url) => fakeAPI(url))   // chaque URL → une Promise
  );

  results.forEach(({ endpoint, data }) => {
    console.log(`  ✅ ${endpoint.padEnd(12)} → ${JSON.stringify(data)}`);
  });
  console.log("  🎉 Toutes les réponses reçues");
}

// ─────────────────────────────────────────────────────────────
//  EXÉCUTION — séquençage des 5 tâches
// ─────────────────────────────────────────────────────────────
(async () => {
  await iterateWithAsyncAwait(["alpha", "beta", "gamma"]);
  await awaitCall();
  await awaitCallWithError();
  await chainedAsyncFunctions();
  await concurrentRequests();
  await parallelCalls(["/users", "/weather", "/news", "/products"]);

  console.log("\n✅ Toutes les tâches async/await terminées\n");
})();
