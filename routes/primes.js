const express = require('express');
const router = express.Router();

// GET all
router.get('/', (req, res) => {
    const donnees = req.app.locals.lireDonnees();
    const primes = donnees.primes.map(p => {
        const emp = donnees.employes.find(e => e.id === p.employeId);
        return { ...p, nomEmploye: emp ? `${emp.prenom} ${emp.nom}` : 'Inconnu', posteEmploye: emp ? emp.poste : '' };
    });
    res.json(primes);
});

// GET by employee
router.get('/employe/:employeId', (req, res) => {
    const employeId = parseInt(req.params.employeId);
    const donnees = req.app.locals.lireDonnees();
    const primes = donnees.primes.filter(p => p.employeId === employeId);
    res.json(primes);
});

// POST
router.post('/', (req, res) => {
    const { employeId, type, montant, mois, description } = req.body;
    if (!employeId || !type || !montant) {
        return res.status(400).json({ erreur: 'employeId, type et montant sont obligatoires' });
    }
    const donnees = req.app.locals.lireDonnees();
    const emp = donnees.employes.find(e => e.id === parseInt(employeId));
    if (!emp) return res.status(404).json({ erreur: 'Employe non trouve' });

    const nouvelId = donnees.primes.length > 0 ? Math.max(...donnees.primes.map(p => p.id)) + 1 : 1;

    const nouvellePrime = {
        id: nouvelId,
        employeId: parseInt(employeId),
        type,
        montant: parseFloat(montant),
        mois: mois || new Date().toISOString().slice(0, 7),
        description: description || ''
    };

    donnees.primes.push(nouvellePrime);
    req.app.locals.sauvegarderDonnees(donnees);
    res.status(201).json(nouvellePrime);
});

// PUT
router.put('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const donnees = req.app.locals.lireDonnees();
    const index = donnees.primes.findIndex(p => p.id === id);
    if (index === -1) return res.status(404).json({ erreur: 'Prime non trouvee' });

    const { type, montant, mois, description } = req.body;
    const p = donnees.primes[index];
    if (type) p.type = type;
    if (montant !== undefined) p.montant = parseFloat(montant);
    if (mois) p.mois = mois;
    if (description !== undefined) p.description = description;

    req.app.locals.sauvegarderDonnees(donnees);
    res.json(p);
});

// DELETE
router.delete('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const donnees = req.app.locals.lireDonnees();
    const index = donnees.primes.findIndex(p => p.id === id);
    if (index === -1) return res.status(404).json({ erreur: 'Prime non trouvee' });

    donnees.primes.splice(index, 1);
    req.app.locals.sauvegarderDonnees(donnees);
    res.json({ message: 'Prime supprimee' });
});

module.exports = router;
