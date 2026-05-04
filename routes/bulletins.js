const express = require("express");
const router = express.Router();

// GET all
router.get("/", (req, res) => {
  const donnees = req.app.locals.lireDonnees();
  const bulletins = donnees.bulletins.map((b) => {
    const emp = donnees.employes.find((e) => e.id === b.employeId);
    return {
      ...b,
      nomEmploye: emp ? `${emp.prenom} ${emp.nom}` : "Inconnu",
      posteEmploye: emp ? emp.poste : "",
      departement: emp ? emp.departement : "",
    };
  });
  res.json(bulletins);
});

// GET by employee
router.get("/employe/:employeId", (req, res) => {
  const employeId = parseInt(req.params.employeId);
  const donnees = req.app.locals.lireDonnees();
  const bulletins = donnees.bulletins.filter((b) => b.employeId === employeId);
  res.json(bulletins);
});

// GET one
router.get("/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const donnees = req.app.locals.lireDonnees();
  const bulletin = donnees.bulletins.find((b) => b.id === id);
  if (!bulletin) return res.status(404).json({ erreur: "Bulletin non trouve" });

  const emp = donnees.employes.find((e) => e.id === bulletin.employeId);
  res.json({
    ...bulletin,
    nomEmploye: emp ? `${emp.prenom} ${emp.nom}` : "Inconnu",
    posteEmploye: emp ? emp.poste : "",
    departement: emp ? emp.departement : "",
    emailEmploye: emp ? emp.email : "",
  });
});

// POST - generate bulletin
router.post("/generer", (req, res) => {
  const { employeId, mois } = req.body;
  if (!employeId || !mois) {
    return res
      .status(400)
      .json({ erreur: "employeId et mois sont obligatoires" });
  }
  const donnees = req.app.locals.lireDonnees();
  const emp = donnees.employes.find((e) => e.id === parseInt(employeId));
  if (!emp) return res.status(404).json({ erreur: "Employe non trouve" });

  const existe = donnees.bulletins.find(
    (b) => b.employeId === parseInt(employeId) && b.mois === mois,
  );
  if (existe)
    return res
      .status(409)
      .json({ erreur: "Un bulletin existe deja pour cet employe ce mois" });

  const primesMois = donnees.primes.filter(
    (p) => p.employeId === parseInt(employeId) && p.mois === mois,
  );
  const deductionsMois = donnees.deductions.filter(
    (d) => d.employeId === parseInt(employeId) && d.mois === mois,
  );

  const totalPrimes = primesMois.reduce((t, p) => t + p.montant, 0);
  const totalDeductions = deductionsMois.reduce((t, d) => t + d.montant, 0);
  const salaireBrut = emp.salaireBase + totalPrimes;
  const salaireNet = salaireBrut - totalDeductions;

  const nouvelId =
    donnees.bulletins.length > 0
      ? Math.max(...donnees.bulletins.map((b) => b.id)) + 1
      : 1;

  const bulletin = {
    id: nouvelId,
    employeId: parseInt(employeId),
    mois,
    salaireBase: emp.salaireBase,
    primes: primesMois.map((p) => ({ type: p.type, montant: p.montant })),
    totalPrimes,
    deductions: deductionsMois.map((d) => ({
      type: d.type,
      montant: d.montant,
    })),
    totalDeductions,
    salaireBrut,
    salaireNet,
    dateGeneration: new Date().toISOString(),
  };

  donnees.bulletins.push(bulletin);

  // Inbox employe : permettre a l'utilisateur de "recevoir" le bulletin directement dans son espace
  if (!donnees.notifications) donnees.notifications = [];
  donnees.notifications.push({
    id:
      donnees.notifications.length > 0
        ? Math.max(...donnees.notifications.map((n) => n.id)) + 1
        : 1,
    type: "bulletin",
    employeId: emp.id,
    emailEmploye: emp.email || "",
    bulletinId: bulletin.id,
    mois: bulletin.mois,
    dateCreation: new Date().toISOString(),
    lu: false,
    message: `Votre bulletin de paie (${bulletin.mois}) est disponible.`,
  });

  req.app.locals.sauvegarderDonnees(donnees);

  res.status(201).json({
    ...bulletin,
    nomEmploye: `${emp.prenom} ${emp.nom}`,
    posteEmploye: emp.poste,
    departement: emp.departement,
  });
});

// POST - generate all bulletins for a month
router.post("/generer-tous", (req, res) => {
  const { mois } = req.body;
  if (!mois) return res.status(400).json({ erreur: "mois est obligatoire" });

  const donnees = req.app.locals.lireDonnees();
  const employesActifs = donnees.employes.filter((e) => e.statut === "actif");
  const resultats = [];

  for (const emp of employesActifs) {
    const existe = donnees.bulletins.find(
      (b) => b.employeId === emp.id && b.mois === mois,
    );
    if (existe) {
      resultats.push({
        employe: `${emp.prenom} ${emp.nom}`,
        statut: "existe_deja",
      });
      continue;
    }

    const primesMois = donnees.primes.filter(
      (p) => p.employeId === emp.id && p.mois === mois,
    );
    const deductionsMois = donnees.deductions.filter(
      (d) => d.employeId === emp.id && d.mois === mois,
    );

    const totalPrimes = primesMois.reduce((t, p) => t + p.montant, 0);
    const totalDeductions = deductionsMois.reduce((t, d) => t + d.montant, 0);
    const salaireBrut = emp.salaireBase + totalPrimes;
    const salaireNet = salaireBrut - totalDeductions;

    const nouvelId =
      donnees.bulletins.length > 0
        ? Math.max(...donnees.bulletins.map((b) => b.id)) + 1
        : 1;

    const bulletin = {
      id: nouvelId,
      employeId: emp.id,
      mois,
      salaireBase: emp.salaireBase,
      primes: primesMois.map((p) => ({ type: p.type, montant: p.montant })),
      totalPrimes,
      deductions: deductionsMois.map((d) => ({
        type: d.type,
        montant: d.montant,
      })),
      totalDeductions,
      salaireBrut,
      salaireNet,
      dateGeneration: new Date().toISOString(),
    };

    donnees.bulletins.push(bulletin);

    if (!donnees.notifications) donnees.notifications = [];
    donnees.notifications.push({
      id:
        donnees.notifications.length > 0
          ? Math.max(...donnees.notifications.map((n) => n.id)) + 1
          : 1,
      type: "bulletin",
      employeId: emp.id,
      emailEmploye: emp.email || "",
      bulletinId: bulletin.id,
      mois: bulletin.mois,
      dateCreation: new Date().toISOString(),
      lu: false,
      message: `Votre bulletin de paie (${bulletin.mois}) est disponible.`,
    });

    resultats.push({
      employe: `${emp.prenom} ${emp.nom}`,
      statut: "genere",
      salaireNet,
    });
  }

  req.app.locals.sauvegarderDonnees(donnees);
  res.status(201).json({
    message: `${resultats.filter((r) => r.statut === "genere").length} bulletin(s) genere(s)`,
    resultats,
  });
});

// GET notifications by employee (inbox)
router.get("/notifications/employe/:employeId", (req, res) => {
  const employeId = parseInt(req.params.employeId);
  const donnees = req.app.locals.lireDonnees();
  const notifs = (donnees.notifications || [])
    .filter((n) => n.type === "bulletin" && n.employeId === employeId)
    .sort((a, b) => new Date(b.dateCreation) - new Date(a.dateCreation));
  res.json(notifs);
});

// PUT mark notification read
router.put("/notifications/:id/lu", (req, res) => {
  const id = parseInt(req.params.id);
  const donnees = req.app.locals.lireDonnees();
  if (!donnees.notifications) donnees.notifications = [];
  const n = donnees.notifications.find((x) => x.id === id);
  if (!n) return res.status(404).json({ erreur: "Notification non trouvee" });
  n.lu = true;
  req.app.locals.sauvegarderDonnees(donnees);
  res.json({ message: "OK" });
});

// DELETE
router.delete("/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const donnees = req.app.locals.lireDonnees();
  const index = donnees.bulletins.findIndex((b) => b.id === id);
  if (index === -1)
    return res.status(404).json({ erreur: "Bulletin non trouve" });

  donnees.bulletins.splice(index, 1);
  req.app.locals.sauvegarderDonnees(donnees);
  res.json({ message: "Bulletin supprime" });
});

module.exports = router;
