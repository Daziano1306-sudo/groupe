const express = require("express");
const path = require("path");
const fs = require("fs");

const employesRoutes = require("./routes/employes");
const primesRoutes = require("./routes/primes");
const deductionsRoutes = require("./routes/deductions");
const bulletinsRoutes = require("./routes/bulletins");
const authRoutes = require("./routes/auth");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const dataFilePath = path.join(__dirname, "data", "paie.json");

const initialData = {
  employes: [
    {
      id: 1,
      nom: "Agossou",
      prenom: "Jean-Baptiste",
      email: "jb.agossou@entreprise.bj",
      telephone: "+229 97 12 34 56",
      poste: "Developpeur Senior",
      departement: "Informatique",
      dateEmbauche: "2020-03-15",
      salaireBase: 150000,
      statut: "actif",
    },
    {
      id: 2,
      nom: "Dossou",
      prenom: "Marie-Claire",
      email: "mc.dossou@entreprise.bj",
      telephone: "+229 96 23 45 67",
      poste: "Chef de projet",
      departement: "Management",
      dateEmbauche: "2019-06-01",
      salaireBase: 200000,
      statut: "actif",
    },
    {
      id: 3,
      nom: "Koude",
      prenom: "Pierre",
      email: "p.koude@entreprise.bj",
      telephone: "+229 95 34 56 78",
      poste: "Comptable",
      departement: "Finance",
      dateEmbauche: "2021-01-10",
      salaireBase: 130000,
      statut: "actif",
    },
    {
      id: 4,
      nom: "Gbedji",
      prenom: "Alphonsine",
      email: "a.gbedji@entreprise.bj",
      telephone: "+229 94 45 67 89",
      poste: "Responsable RH",
      departement: "Ressources Humaines",
      dateEmbauche: "2018-09-20",
      salaireBase: 180000,
      statut: "actif",
    },
    {
      id: 5,
      nom: "Hounkpatin",
      prenom: "Theodore",
      email: "t.hounkpatin@entreprise.bj",
      telephone: "+229 93 56 78 90",
      poste: "Designer UI/UX",
      departement: "Informatique",
      dateEmbauche: "2022-02-14",
      salaireBase: 140000,
      statut: "actif",
    },
  ],
  primes: [
    {
      id: 1,
      employeId: 1,
      type: "Performance",
      montant: 15000,
      mois: "2026-04",
      description: "Objectifs depasses",
    },
    {
      id: 2,
      employeId: 2,
      type: "Anciennete",
      montant: 12000,
      mois: "2026-04",
      description: "7 ans d'anciennete",
    },
    {
      id: 3,
      employeId: 4,
      type: "Responsabilite",
      montant: 18000,
      mois: "2026-04",
      description: "Gestion equipe RH",
    },
  ],
  deductions: [
    {
      id: 1,
      employeId: 1,
      type: "CNSS (3.6%)",
      montant: 5400,
      mois: "2026-04",
      description: "Cotisation securite sociale",
    },
    {
      id: 2,
      employeId: 1,
      type: "Mutuelle",
      montant: 5000,
      mois: "2026-04",
      description: "Assurance sante",
    },
    {
      id: 3,
      employeId: 2,
      type: "CNSS (3.6%)",
      montant: 7200,
      mois: "2026-04",
      description: "Cotisation securite sociale",
    },
    {
      id: 4,
      employeId: 2,
      type: "Mutuelle",
      montant: 5000,
      mois: "2026-04",
      description: "Assurance sante",
    },
    {
      id: 5,
      employeId: 3,
      type: "CNSS (3.6%)",
      montant: 4680,
      mois: "2026-04",
      description: "Cotisation securite sociale",
    },
    {
      id: 6,
      employeId: 3,
      type: "Mutuelle",
      montant: 5000,
      mois: "2026-04",
      description: "Assurance sante",
    },
    {
      id: 7,
      employeId: 4,
      type: "CNSS (3.6%)",
      montant: 6480,
      mois: "2026-04",
      description: "Cotisation securite sociale",
    },
    {
      id: 8,
      employeId: 4,
      type: "Mutuelle",
      montant: 5000,
      mois: "2026-04",
      description: "Assurance sante",
    },
    {
      id: 9,
      employeId: 5,
      type: "CNSS (3.6%)",
      montant: 5040,
      mois: "2026-04",
      description: "Cotisation securite sociale",
    },
    {
      id: 10,
      employeId: 5,
      type: "Mutuelle",
      montant: 5000,
      mois: "2026-04",
      description: "Assurance sante",
    },
  ],
  bulletins: [],
  candidatures: [],
  utilisateurs: [
    {
      id: 1,
      nom: "Administrateur",
      email: "admin@payflow.bj",
      motDePasse: "admin123",
      role: "admin",
      dateCreation: "2024-01-01",
    },
    {
      id: 2,
      nom: "Jean-Baptiste Agossou",
      email: "jb.agossou@entreprise.bj",
      motDePasse: "employe123",
      role: "employe",
      dateCreation: "2024-01-01",
    },
    {
      id: 3,
      nom: "Marie-Claire Dossou",
      email: "mc.dossou@entreprise.bj",
      motDePasse: "employe123",
      role: "employe",
      dateCreation: "2024-01-01",
    },
  ],
};

if (!fs.existsSync(path.join(__dirname, "data"))) {
  fs.mkdirSync(path.join(__dirname, "data"));
}

if (!fs.existsSync(dataFilePath)) {
  fs.writeFileSync(dataFilePath, JSON.stringify(initialData, null, 2));
  console.log("Fichier de donnees cree.");
}

function lireDonnees() {
  const contenu = fs.readFileSync(dataFilePath, "utf-8");
  return JSON.parse(contenu);
}

function sauvegarderDonnees(donnees) {
  fs.writeFileSync(dataFilePath, JSON.stringify(donnees, null, 2));
}

app.locals.lireDonnees = lireDonnees;
app.locals.sauvegarderDonnees = sauvegarderDonnees;

app.use("/api/auth", authRoutes);
app.use("/api/employes", employesRoutes);
app.use("/api/primes", primesRoutes);
app.use("/api/deductions", deductionsRoutes);
app.use("/api/bulletins", bulletinsRoutes);

app.get("/api/stats", (req, res) => {
  const donnees = lireDonnees();
  const moisActuel = new Date().toISOString().slice(0, 7);
  const employesActifs = donnees.employes.filter((e) => e.statut === "actif");
  const masseSalariale = employesActifs.reduce((t, e) => t + e.salaireBase, 0);
  const totalPrimesMois = donnees.primes
    .filter((p) => p.mois === moisActuel)
    .reduce((t, p) => t + p.montant, 0);
  const totalDeductionsMois = donnees.deductions
    .filter((d) => d.mois === moisActuel)
    .reduce((t, d) => t + d.montant, 0);
  const candidaturesEnAttente = (donnees.candidatures || []).filter(
    (c) => c.statut === "en_attente",
  ).length;

  res.json({
    totalEmployes: donnees.employes.length,
    employesActifs: employesActifs.length,
    masseSalariale,
    totalPrimesMois,
    totalDeductionsMois,
    totalBulletins: donnees.bulletins.length,
    departements: [...new Set(donnees.employes.map((e) => e.departement))]
      .length,
    candidaturesEnAttente,
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Serveur demarre sur http://localhost:${PORT}`);
});
