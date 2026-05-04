const express = require('express');
const router = express.Router();

// GET all
router.get('/', (req, res) => {
    const donnees = req.app.locals.lireDonnees();
    const deductions = donnees.deductions.map(d => {
        const emp = donnees.employes.find(e => e.id === d.employeId);
        return { ...d, nomEmploye: emp ? `${emp.prenom} ${emp.nom}` : 'Inconnu', posteEmploye: emp ? emp.poste : '' };
    });
    res.json(deductions);
});

// GET by employee
router.get('/employe/:employeId', (req, res) => {
    const employeId = parseInt(req.params.employeId);
    const donnees = req.app.locals.lireDonnees();
    const deductions = donnees.deductions.filter(d => d.employeId === employeId);
    res.json(deductions);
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

    const nouvelId = donnees.deductions.length > 0 ? Math.max(...donnees.deductions.map(d => d.id)) + 1 : 1;

    const nouvelleDeduction = {
        id: nouvelId,
        employeId: parseInt(employeId),
        type,
        montant: parseFloat(montant),
        mois: mois || new Date().toISOString().slice(0, 7),
        description: description || ''
    };

    donnees.deductions.push(nouvelleDeduction);
    req.app.locals.sauvegarderDonnees(donnees);
    res.status(201).json(nouvelleDeduction);
});

// PUT
router.put('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const donnees = req.app.locals.lireDonnees();
    const index = donnees.deductions.findIndex(d => d.id === id);
    if (index === -1) return res.status(404).json({ erreur: 'Deduction non trouvee' });

    const { type, montant, mois, description } = req.body;
    const d = donnees.deductions[index];
    if (type) d.type = type;
    if (montant !== undefined) d.montant = parseFloat(montant);
    if (mois) d.mois = mois;
    if (description !== undefined) d.description = description;

    req.app.locals.sauvegarderDonnees(donnees);
    res.json(d);
});

// DELETE
router.delete('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const donnees = req.app.locals.lireDonnees();
    const index = donnees.deductions.findIndex(d => d.id === id);
    if (index === -1) return res.status(404).json({ erreur: 'Deduction non trouvee' });

    donnees.deductions.splice(index, 1);
    req.app.locals.sauvegarderDonnees(donnees);
    res.json({ message: 'Deduction supprimee' });
});

module.exports = router;
