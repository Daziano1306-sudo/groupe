const express = require("express");
const router = express.Router();

// POST - connexion
router.post("/connexion", (req, res) => {
  const { email, motDePasse } = req.body;
  if (!email || !motDePasse) {
    return res
      .status(400)
      .json({ erreur: "Email et mot de passe obligatoires" });
  }
  const donnees = req.app.locals.lireDonnees();
  if (!donnees.utilisateurs) donnees.utilisateurs = [];
  const utilisateur = donnees.utilisateurs.find(
    (u) => u.email === email && u.motDePasse === motDePasse,
  );
  if (!utilisateur)
    return res.status(401).json({ erreur: "Email ou mot de passe incorrect" });

  // Bloquer les comptes non valides (workflow B)
  if (utilisateur.role !== "admin") {
    const statut = utilisateur.statut || "actif";
    if (statut !== "actif") {
      return res
        .status(403)
        .json({
          erreur:
            "Votre compte est en attente de validation par l'administrateur.",
        });
    }
  }

  const { motDePasse: _, ...sansMotDePasse } = utilisateur;

  if (utilisateur.role === "admin") {
    return res.json(sansMotDePasse);
  }

  const employe = donnees.employes.find((e) => e.email === email);
  res.json({ ...sansMotDePasse, employeId: employe ? employe.id : null });
});

// POST - candidature (demande d'inscription publique)
router.post("/candidature", (req, res) => {
  const { nom, email, telephone, message, motDePasse } = req.body;
  if (!nom || !email || !motDePasse) {
    return res
      .status(400)
      .json({ erreur: "Nom, email et mot de passe obligatoires" });
  }
  if (String(motDePasse).length < 6) {
    return res
      .status(400)
      .json({ erreur: "Le mot de passe doit avoir au moins 6 caracteres" });
  }
  const donnees = req.app.locals.lireDonnees();
  if (!donnees.candidatures) donnees.candidatures = [];
  if (!donnees.utilisateurs) donnees.utilisateurs = [];

  const compteExiste = donnees.utilisateurs.find((u) => u.email === email);
  if (compteExiste)
    return res
      .status(409)
      .json({ erreur: "Un compte avec cet email existe deja" });

  const candidatureExiste = donnees.candidatures.find(
    (c) => c.email === email && c.statut === "en_attente",
  );
  if (candidatureExiste)
    return res.status(409).json({
      erreur: "Une demande avec cet email est deja en cours de traitement",
    });

  const nouvelId =
    donnees.candidatures.length > 0
      ? Math.max(...donnees.candidatures.map((c) => c.id)) + 1
      : 1;
  const candidature = {
    id: nouvelId,
    nom,
    email,
    telephone: telephone || "",
    message: message || "",
    statut: "en_attente",
    dateCreation: new Date().toISOString(),
  };
  // Creer le compte immediatement (en attente de validation)
  const nouvelUserId =
    donnees.utilisateurs.length > 0
      ? Math.max(...donnees.utilisateurs.map((u) => u.id)) + 1
      : 1;

  const utilisateur = {
    id: nouvelUserId,
    nom,
    email,
    motDePasse,
    role: "employe",
    statut: "en_attente",
    dateCreation: new Date().toISOString(),
  };

  donnees.utilisateurs.push(utilisateur);
  donnees.candidatures.push(candidature);
  req.app.locals.sauvegarderDonnees(donnees);

  res.status(201).json({
    message:
      "Votre demande a bien ete envoyee. Votre compte a ete cree et est en attente de validation par l'administrateur.",
  });
});

// GET - toutes les candidatures (admin)
router.get("/candidatures", (req, res) => {
  const donnees = req.app.locals.lireDonnees();
  res.json(
    (donnees.candidatures || []).sort(
      (a, b) => new Date(b.dateCreation) - new Date(a.dateCreation),
    ),
  );
});

// PUT - approuver une candidature (admin valide le compte + cree l'employe)
router.put("/candidatures/:id/approuver", (req, res) => {
  const id = parseInt(req.params.id);
  const { poste, departement, salaireBase } = req.body;

  if (!poste || salaireBase === undefined || salaireBase === null) {
    return res
      .status(400)
      .json({ erreur: "Le poste et le salaire de base sont obligatoires" });
  }

  const donnees = req.app.locals.lireDonnees();
  if (!donnees.candidatures) donnees.candidatures = [];
  if (!donnees.utilisateurs) donnees.utilisateurs = [];
  if (!donnees.employes) donnees.employes = [];

  const index = donnees.candidatures.findIndex((c) => c.id === id);
  if (index === -1)
    return res.status(404).json({ erreur: "Candidature non trouvee" });

  const candidature = donnees.candidatures[index];

  const utilisateur = donnees.utilisateurs.find(
    (u) => u.email === candidature.email,
  );
  if (!utilisateur)
    return res
      .status(404)
      .json({ erreur: "Compte non trouve pour cette candidature" });

  utilisateur.statut = "actif";

  donnees.candidatures[index].statut = "approuvee";
  donnees.candidatures[index].dateTraitement = new Date().toISOString();

  const nouvelIdEmploye =
    donnees.employes.length > 0
      ? Math.max(...donnees.employes.map((e) => e.id)) + 1
      : 1;

  const nomParts = candidature.nom.trim().split(/\s+/);
  const nom = nomParts.length > 1 ? nomParts.slice(-1).join(" ") : nomParts[0];
  const prenom = nomParts.length > 1 ? nomParts.slice(0, -1).join(" ") : "";

  const nouvelEmploye = {
    id: nouvelIdEmploye,
    nom,
    prenom,
    email: candidature.email,
    telephone: candidature.telephone || "",
    poste,
    departement: departement || "Non assigne",
    dateEmbauche: new Date().toISOString().slice(0, 10),
    salaireBase: parseFloat(salaireBase),
    statut: "actif",
  };

  donnees.employes.push(nouvelEmploye);
  req.app.locals.sauvegarderDonnees(donnees);

  const { motDePasse: _, ...sansMotDePasse } = utilisateur;
  res.json({
    message: "Candidature approuvee, compte active et employe cree",
    utilisateur: sansMotDePasse,
    employe: nouvelEmploye,
  });
});

// PUT - rejeter une candidature (admin)
router.put("/candidatures/:id/rejeter", (req, res) => {
  const id = parseInt(req.params.id);
  const donnees = req.app.locals.lireDonnees();
  if (!donnees.candidatures) donnees.candidatures = [];

  const index = donnees.candidatures.findIndex((c) => c.id === id);
  if (index === -1)
    return res.status(404).json({ erreur: "Candidature non trouvee" });

  donnees.candidatures[index].statut = "rejetee";
  donnees.candidatures[index].dateTraitement = new Date().toISOString();

  req.app.locals.sauvegarderDonnees(donnees);
  res.json({ message: "Candidature rejetee" });
});

// POST - creer un compte utilisateur (admin)
router.post("/creer-compte", (req, res) => {
  const { nom, email, motDePasse, role, statut } = req.body;
  if (!nom || !email || !motDePasse) {
    return res
      .status(400)
      .json({ erreur: "Nom, email et mot de passe obligatoires" });
  }
  const donnees = req.app.locals.lireDonnees();
  if (!donnees.utilisateurs) donnees.utilisateurs = [];

  const existe = donnees.utilisateurs.find((u) => u.email === email);
  if (existe)
    return res.status(409).json({ erreur: "Cet email est deja utilise" });

  const nouvelId =
    donnees.utilisateurs.length > 0
      ? Math.max(...donnees.utilisateurs.map((u) => u.id)) + 1
      : 1;
  const utilisateur = {
    id: nouvelId,
    nom,
    email,
    motDePasse,
    role: role || "employe",
    statut: statut || "actif",
    dateCreation: new Date().toISOString(),
  };
  donnees.utilisateurs.push(utilisateur);
  req.app.locals.sauvegarderDonnees(donnees);

  const { motDePasse: _, ...sansMotDePasse } = utilisateur;
  res.status(201).json(sansMotDePasse);
});

// GET - liste des utilisateurs (admin)
router.get("/utilisateurs", (req, res) => {
  const donnees = req.app.locals.lireDonnees();
  const utilisateurs = (donnees.utilisateurs || []).map(
    ({ motDePasse, ...u }) => u,
  );
  res.json(utilisateurs);
});

// DELETE - supprimer un utilisateur (admin)
router.delete("/utilisateurs/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const donnees = req.app.locals.lireDonnees();
  if (!donnees.utilisateurs) donnees.utilisateurs = [];

  const index = donnees.utilisateurs.findIndex((u) => u.id === id);
  if (index === -1)
    return res.status(404).json({ erreur: "Utilisateur non trouve" });

  const admins = donnees.utilisateurs.filter((u) => u.role === "admin");
  if (donnees.utilisateurs[index].role === "admin" && admins.length <= 1) {
    return res
      .status(403)
      .json({ erreur: "Impossible de supprimer le dernier administrateur" });
  }

  donnees.utilisateurs.splice(index, 1);
  req.app.locals.sauvegarderDonnees(donnees);
  res.json({ message: "Utilisateur supprime" });
});

// PUT - reinitialiser mot de passe (admin)
router.put("/utilisateurs/:id/reset-mdp", (req, res) => {
  const id = parseInt(req.params.id);
  const { nouveauMdp } = req.body;
  if (!nouveauMdp)
    return res.status(400).json({ erreur: "Nouveau mot de passe obligatoire" });

  const donnees = req.app.locals.lireDonnees();
  const utilisateur = donnees.utilisateurs.find((u) => u.id === id);
  if (!utilisateur)
    return res.status(404).json({ erreur: "Utilisateur non trouve" });

  utilisateur.motDePasse = nouveauMdp;
  req.app.locals.sauvegarderDonnees(donnees);
  res.json({ message: "Mot de passe reinitialise avec succes" });
});

// PUT - changer son propre mot de passe (utilisateur connecte)
router.put("/changer-mdp", (req, res) => {
  const { email, ancienMdp, nouveauMdp } = req.body;
  if (!email || !ancienMdp || !nouveauMdp) {
    return res
      .status(400)
      .json({ erreur: "Tous les champs sont obligatoires" });
  }
  if (nouveauMdp.length < 6) {
    return res.status(400).json({
      erreur: "Le nouveau mot de passe doit avoir au moins 6 caracteres",
    });
  }
  const donnees = req.app.locals.lireDonnees();
  const utilisateur = donnees.utilisateurs.find(
    (u) => u.email === email && u.motDePasse === ancienMdp,
  );
  if (!utilisateur)
    return res.status(401).json({ erreur: "Mot de passe actuel incorrect" });

  utilisateur.motDePasse = nouveauMdp;
  req.app.locals.sauvegarderDonnees(donnees);
  res.json({ message: "Mot de passe modifie avec succes" });
});

module.exports = router;
