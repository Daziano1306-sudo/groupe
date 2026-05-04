const express = require('express');
const router = express.Router();

// GET all
router.get('/', (req, res) => {
    const donnees = req.app.locals.lireDonnees();
    res.json(donnees.employes);
});

// GET search
router.get('/recherche', (req, res) => {
    const terme = req.query.q ? req.query.q.toLowerCase() : '';
    if (!terme) return res.status(400).json({ erreur: 'Parametre q requis' });
    const donnees = req.app.locals.lireDonnees();
    const resultats = donnees.employes.filter(e =>
        e.nom.toLowerCase().includes(terme) ||
        e.prenom.toLowerCase().includes(terme) ||
        e.poste.toLowerCase().includes(terme) ||
        e.departement.toLowerCase().includes(terme) ||
        e.email.toLowerCase().includes(terme)
    );
    res.json(resultats);
});

// GET one
router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const donnees = req.app.locals.lireDonnees();
    const employe = donnees.employes.find(e => e.id === id);
    if (!employe) return res.status(404).json({ erreur: 'Employe non trouve' });

    const primes = donnees.primes.filter(p => p.employeId === id);
    const deductions = donnees.deductions.filter(d => d.employeId === id);
    const bulletins = donnees.bulletins.filter(b => b.employeId === id);

    res.json({ ...employe, primes, deductions, bulletins });
});

// POST
router.post('/', (req, res) => {
    const { nom, prenom, email, telephone, poste, departement, dateEmbauche, salaireBase } = req.body;
    if (!nom || !prenom || !poste || !salaireBase) {
        return res.status(400).json({ erreur: 'Nom, prenom, poste et salaire de base sont obligatoires' });
    }
    const donnees = req.app.locals.lireDonnees();

    const emailExiste = donnees.employes.find(e => e.email === email);
    if (email && emailExiste) return res.status(409).json({ erreur: 'Email deja utilise' });

    const nouvelId = donnees.employes.length > 0 ? Math.max(...donnees.employes.map(e => e.id)) + 1 : 1;

    const nouvelEmploye = {
        id: nouvelId,
        nom, prenom,
        email: email || '',
        telephone: telephone || '',
        poste,
        departement: departement || 'Non assigne',
        dateEmbauche: dateEmbauche || new Date().toISOString().slice(0, 10),
        salaireBase: parseFloat(salaireBase),
        statut: 'actif'
    };

    donnees.employes.push(nouvelEmploye);
    req.app.locals.sauvegarderDonnees(donnees);
    res.status(201).json(nouvelEmploye);
});

// PUT
router.put('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const donnees = req.app.locals.lireDonnees();
    const index = donnees.employes.findIndex(e => e.id === id);
    if (index === -1) return res.status(404).json({ erreur: 'Employe non trouve' });

    const { nom, prenom, email, telephone, poste, departement, dateEmbauche, salaireBase, statut } = req.body;
    const e = donnees.employes[index];

    e.nom = nom || e.nom;
    e.prenom = prenom || e.prenom;
    e.email = email || e.email;
    e.telephone = telephone || e.telephone;
    e.poste = poste || e.poste;
    e.departement = departement || e.departement;
    e.dateEmbauche = dateEmbauche || e.dateEmbauche;
    if (salaireBase !== undefined) e.salaireBase = parseFloat(salaireBase);
    if (statut) e.statut = statut;

    req.app.locals.sauvegarderDonnees(donnees);
    res.json(e);
});

// DELETE
router.delete('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const donnees = req.app.locals.lireDonnees();
    const index = donnees.employes.findIndex(e => e.id === id);
    if (index === -1) return res.status(404).json({ erreur: 'Employe non trouve' });

    donnees.employes.splice(index, 1);
    donnees.primes = donnees.primes.filter(p => p.employeId !== id);
    donnees.deductions = donnees.deductions.filter(d => d.employeId !== id);
    donnees.bulletins = donnees.bulletins.filter(b => b.employeId !== id);

    req.app.locals.sauvegarderDonnees(donnees);
    res.json({ message: 'Employe supprime' });
});

module.exports = router;
