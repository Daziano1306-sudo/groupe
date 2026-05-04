// ============================================================
// app.js — PayFlow - Gestion de Paie (Black + Gold theme)
// ============================================================

let currentPage = "dashboard";
let currentUser = null;

const modalOverlay = document.getElementById("modalOverlay");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalClose = document.getElementById("modalClose");
const bulletinModalOverlay = document.getElementById("bulletinModalOverlay");
const bulletinContent = document.getElementById("bulletinContent");
const bulletinModalClose = document.getElementById("bulletinModalClose");

document.addEventListener("DOMContentLoaded", () => {
  configurerModals();
  chargerStatsAccueil();

  const saved = localStorage.getItem("payflow_user");
  if (saved) {
    currentUser = JSON.parse(saved);
    entrerEspace();
  }
});

// ============================================================
// AUTH
// ============================================================
function afficherAuth(type) {
  document.getElementById("authOverlay").classList.add("active");
  basculerAuth(type);
}

function fermerAuth() {
  document.getElementById("authOverlay").classList.remove("active");
}

function basculerAuth(type) {
  document.getElementById("formConnexion").style.display =
    type === "connexion" ? "block" : "none";
  const cand = document.getElementById("formCandidature");
  if (cand) cand.style.display = type === "candidature" ? "block" : "none";
}

async function connecter(e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const motDePasse = document.getElementById("loginMdp").value;
  try {
    const res = await fetch("/api/auth/connexion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, motDePasse }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.erreur || "Erreur de connexion");
      return;
    }
    currentUser = data;
    localStorage.setItem("payflow_user", JSON.stringify(data));
    fermerAuth();
    entrerEspace();
  } catch (err) {
    alert("Erreur de connexion au serveur");
  }
}

async function envoyerCandidature(e) {
  e.preventDefault();
  const nom = document.getElementById("candNom").value;
  const email = document.getElementById("candEmail").value;
  const telephone = document.getElementById("candTel").value;
  const motDePasse = document.getElementById("candMdp").value;
  const message = document.getElementById("candMessage").value;
  try {
    const res = await fetch("/api/auth/candidature", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nom, email, telephone, message, motDePasse }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.erreur || "Erreur");
      return;
    }
    alert(
      "Demande envoyée avec succès !\n\nL'administrateur examinera votre demande et vous communiquera vos identifiants de connexion.",
    );
    fermerAuth();
    document.getElementById("candNom").value = "";
    document.getElementById("candEmail").value = "";
    document.getElementById("candTel").value = "";
    const mdpEl = document.getElementById("candMdp");
    if (mdpEl) mdpEl.value = "";
    document.getElementById("candMessage").value = "";
  } catch (err) {
    alert("Erreur de connexion au serveur");
  }
}

function deconnecter() {
  currentUser = null;
  localStorage.removeItem("payflow_user");
  document.getElementById("espacePrincipal").style.display = "none";
  document.getElementById("pageAccueil").style.display = "";
  document.getElementById("pageAccueil").scrollTo(0, 0);
  window.scrollTo(0, 0);
}

// ============================================================
// ENTER MAIN SPACE
// ============================================================
function entrerEspace() {
  document.getElementById("pageAccueil").style.display = "none";
  document.getElementById("espacePrincipal").style.display = "flex";

  const isAdmin = currentUser.role === "admin";
  const initials = currentUser.nom
    ? currentUser.nom
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  document.getElementById("sidebarAvatar").textContent = initials;
  document.getElementById("sidebarName").textContent = currentUser.nom;
  document.getElementById("sidebarRole").textContent = isAdmin
    ? "Administrateur"
    : "Employe";
  document.getElementById("topbarBadge").textContent = initials;

  const menu = document.getElementById("sidebarMenu");
  if (isAdmin) {
    menu.innerHTML = `
            <li class="active" data-page="dashboard"><i class="fas fa-th-large"></i><span>Tableau de bord</span></li>
            <li data-page="employes"><i class="fas fa-user-tie"></i><span>Employes</span></li>
            <li data-page="salaires"><i class="fas fa-coins"></i><span>Salaires</span></li>
            <li data-page="primes"><i class="fas fa-trophy"></i><span>Primes</span></li>
            <li data-page="deductions"><i class="fas fa-percentage"></i><span>Deductions</span></li>
            <li data-page="bulletins"><i class="fas fa-receipt"></i><span>Bulletins de paie</span></li>
            <li data-page="utilisateurs"><i class="fas fa-users-cog"></i><span>Utilisateurs</span></li>
            <li data-page="candidatures"><i class="fas fa-inbox"></i><span>Candidatures</span></li>
            <li data-page="monprofil"><i class="fas fa-user-circle"></i><span>Mon profil</span></li>
        `;
  } else {
    menu.innerHTML = `
            <li class="active" data-page="dashboard"><i class="fas fa-th-large"></i><span>Tableau de bord</span></li>
            <li data-page="mesprimes"><i class="fas fa-trophy"></i><span>Mes primes</span></li>
            <li data-page="mesdeductions"><i class="fas fa-percentage"></i><span>Mes deductions</span></li>
            <li data-page="mesbulletins"><i class="fas fa-receipt"></i><span>Mes bulletins</span></li>
            <li data-page="monprofil"><i class="fas fa-user-circle"></i><span>Mon profil</span></li>
        `;
  }

  configurerSidebar();
  afficherDateDuJour();
  chargerPage("dashboard");
}

function configurerSidebar() {
  document.querySelectorAll(".sidebar-menu li").forEach((item) => {
    item.addEventListener("click", () => {
      document
        .querySelectorAll(".sidebar-menu li")
        .forEach((i) => i.classList.remove("active"));
      item.classList.add("active");
      chargerPage(item.dataset.page);
      document.getElementById("sidebar").classList.remove("open");
    });
  });

  document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });
}

function chargerPage(page) {
  currentPage = page;
  const titres = {
    dashboard: "Tableau de bord",
    employes: "Gestion des employes",
    salaires: "Salaires",
    primes: "Gestion des primes",
    deductions: "Gestion des deductions",
    bulletins: "Bulletins de paie",
    mesprimes: "Mes primes",
    mesdeductions: "Mes deductions",
    mesbulletins: "Mes bulletins de paie",
  };
  document.getElementById("pageTitle").textContent = titres[page] || "Page";

  switch (page) {
    case "dashboard":
      chargerDashboard();
      break;
    case "employes":
      chargerEmployes();
      break;
    case "salaires":
      chargerSalaires();
      break;
    case "primes":
      chargerPrimes();
      break;
    case "deductions":
      chargerDeductions();
      break;
    case "bulletins":
      chargerBulletins();
      break;
    case "utilisateurs":
      chargerUtilisateurs();
      break;
    case "candidatures":
      chargerCandidatures();
      break;
    case "monprofil":
      chargerMonProfil();
      break;
    case "mesprimes":
      chargerMesPrimes();
      break;
    case "mesdeductions":
      chargerMesDeductions();
      break;
    case "mesbulletins":
      chargerMesBulletins();
      break;
  }
}

// ============================================================
// HOMEPAGE STATS
// ============================================================
async function chargerStatsAccueil() {
  try {
    const res = await fetch("/api/stats");
    const stats = await res.json();
    const el = (id) => document.getElementById(id);
    if (el("statEmp")) el("statEmp").textContent = stats.totalEmployes || 0;
    if (el("statDept")) el("statDept").textContent = stats.departements || 0;
    if (el("statBull")) el("statBull").textContent = stats.totalBulletins || 0;
  } catch (e) {}
}

// ============================================================
// DASHBOARD
// ============================================================
async function chargerDashboard() {
  const area = document.getElementById("contentArea");
  try {
    const [statsRes, empRes, primesRes, dedsRes] = await Promise.all([
      fetch("/api/stats"),
      fetch("/api/employes"),
      fetch("/api/primes"),
      fetch("/api/deductions"),
    ]);
    const stats = await statsRes.json();
    const employes = await empRes.json();
    const primes = await primesRes.json();
    const deds = await dedsRes.json();

    const recentPrimes = primes.slice(-5).reverse();

    area.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card gold">
                    <div class="stat-card-top">
                        <span class="stat-label">Employes actifs</span>
                        <div class="stat-icon-wrap"><i class="fas fa-user-tie"></i></div>
                    </div>
                    <div class="stat-value">${stats.employesActifs}</div>
                    <p class="stat-desc">${stats.totalEmployes} au total &bull; ${stats.departements} dept(s)</p>
                </div>
                <div class="stat-card green">
                    <div class="stat-card-top">
                        <span class="stat-label">Masse salariale</span>
                        <div class="stat-icon-wrap"><i class="fas fa-euro-sign"></i></div>
                    </div>
                    <div class="stat-value">${formatMontant(stats.masseSalariale)}</div>
                    <p class="stat-desc">Salaires de base mensuels</p>
                </div>
                <div class="stat-card amber">
                    <div class="stat-card-top">
                        <span class="stat-label">Primes du mois</span>
                        <div class="stat-icon-wrap"><i class="fas fa-trophy"></i></div>
                    </div>
                    <div class="stat-value">${formatMontant(stats.totalPrimesMois)}</div>
                    <p class="stat-desc">Mois en cours</p>
                </div>
                <div class="stat-card rose">
                    <div class="stat-card-top">
                        <span class="stat-label">Deductions du mois</span>
                        <div class="stat-icon-wrap"><i class="fas fa-percentage"></i></div>
                    </div>
                    <div class="stat-value">${formatMontant(stats.totalDeductionsMois)}</div>
                    <p class="stat-desc">Cotisations &amp; retenues</p>
                </div>
            </div>

            <div class="recent-grid">
                <div class="recent-card">
                    <h3><i class="fas fa-users"></i> Employes recents</h3>
                    <ul class="recent-list">
                        ${employes
                          .slice(-5)
                          .reverse()
                          .map(
                            (e) => `
                            <li>
                                <span class="name">${e.prenom} ${e.nom}</span>
                                <span class="amount positive">${formatMontant(e.salaireBase)}</span>
                            </li>
                        `,
                          )
                          .join("")}
                    </ul>
                </div>
                <div class="recent-card">
                    <h3><i class="fas fa-trophy"></i> Dernieres primes</h3>
                    <ul class="recent-list">
                        ${
                          recentPrimes.length > 0
                            ? recentPrimes
                                .map(
                                  (p) => `
                            <li>
                                <span class="name">${p.nomEmploye} - ${p.type}</span>
                                <span class="amount positive">+${formatMontant(p.montant)}</span>
                            </li>
                        `,
                                )
                                .join("")
                            : '<li><span class="name" style="color:var(--text-muted)">Aucune prime</span></li>'
                        }
                    </ul>
                </div>
            </div>
        `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur de chargement</p></div>';
  }
}

// ============================================================
// EMPLOYES
// ============================================================
async function chargerEmployes() {
  const area = document.getElementById("contentArea");
  try {
    const res = await fetch("/api/employes");
    const employes = await res.json();

    area.innerHTML = `
            <div class="toolbar">
                <div class="search-box">
                    <i class="fas fa-search"></i>
                    <input type="text" placeholder="Rechercher un employe..." id="searchEmploye" oninput="rechercherEmployes()">
                </div>
                <button class="btn btn-accent" onclick="ouvrirModalAjoutEmploye()">
                    <i class="fas fa-plus"></i> Nouvel employe
                </button>
            </div>
            <div id="employesContainer">${genererTableEmployes(employes)}</div>
        `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur</p></div>';
  }
}

function genererTableEmployes(employes) {
  if (employes.length === 0)
    return '<div class="empty-state"><i class="fas fa-users"></i><p>Aucun employe</p></div>';
  return `
        <div class="table-container">
            <table>
                <thead><tr><th>Employe</th><th>Poste</th><th>Departement</th><th>Date embauche</th><th>Salaire base</th><th>Statut</th><th>Actions</th></tr></thead>
                <tbody>
                    ${employes
                      .map(
                        (e) => `
                        <tr>
                            <td>
                                <div class="employee-info">
                                    <div class="employee-avatar">${e.prenom[0]}${e.nom[0]}</div>
                                    <div>
                                        <div class="employee-name">${e.prenom} ${e.nom}</div>
                                        <div class="employee-email">${e.email}</div>
                                    </div>
                                </div>
                            </td>
                            <td>${e.poste}</td>
                            <td>${e.departement}</td>
                            <td>${formatDate(e.dateEmbauche)}</td>
                            <td><strong style="color:var(--gold)">${formatMontant(e.salaireBase)}</strong></td>
                            <td><span class="badge ${e.statut === "actif" ? "badge-success" : "badge-danger"}">${e.statut === "actif" ? "Actif" : "Inactif"}</span></td>
                            <td>
                                <div class="btn-group">
                                    <button class="btn btn-primary btn-sm" onclick="ouvrirModalModifierEmploye(${e.id})"><i class="fas fa-edit"></i></button>
                                    <button class="btn btn-accent btn-sm" onclick="voirFicheEmploye(${e.id})"><i class="fas fa-eye"></i></button>
                                    <button class="btn btn-danger btn-sm" onclick="supprimerEmploye(${e.id})"><i class="fas fa-trash"></i></button>
                                </div>
                            </td>
                        </tr>
                    `,
                      )
                      .join("")}
                </tbody>
            </table>
        </div>
    `;
}

async function rechercherEmployes() {
  const terme = document.getElementById("searchEmploye").value;
  let employes;
  if (!terme.trim()) {
    const res = await fetch("/api/employes");
    employes = await res.json();
  } else {
    const res = await fetch(
      `/api/employes/recherche?q=${encodeURIComponent(terme)}`,
    );
    employes = await res.json();
  }
  document.getElementById("employesContainer").innerHTML =
    genererTableEmployes(employes);
}

function ouvrirModalAjoutEmploye() {
  modalTitle.textContent = "Nouvel employe";
  modalBody.innerHTML = `
        <form onsubmit="ajouterEmploye(event)">
            <div class="form-row">
                <div class="form-group"><label><i class="fas fa-user"></i> Nom *</label><input type="text" id="nom" required placeholder="Agossou"></div>
                <div class="form-group"><label><i class="fas fa-user"></i> Prenom *</label><input type="text" id="prenom" required placeholder="Jean-Baptiste"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label><i class="fas fa-envelope"></i> Email</label><input type="email" id="email" placeholder="prenom.nom@entreprise.bj"></div>
                <div class="form-group"><label><i class="fas fa-phone"></i> Telephone</label><input type="text" id="telephone" placeholder="+229 97 00 00 00"></div>
            </div>
            <div style="background:var(--dark-4);border:1px solid var(--border);border-radius:12px;padding:12px 14px;margin:10px 0 16px">
              <div style="font-size:11px;color:var(--text-muted);font-weight:700;letter-spacing:.6px;text-transform:uppercase;margin-bottom:8px">Compte de connexion (optionnel)</div>
              <div class="form-group" style="margin-bottom:10px">
                <label><i class="fas fa-lock"></i> Mot de passe provisoire</label>
                <input type="password" id="compteMdp" minlength="6" placeholder="Laisser vide si pas de compte" />
                <small style="color:var(--text-muted);font-size:11px"><i class="fas fa-info-circle"></i> Si tu renseignes un mot de passe, un compte employe sera cree avec cet email.</small>
              </div>
            </div>
            <div class="form-row">
                <div class="form-group"><label><i class="fas fa-briefcase"></i> Poste *</label><input type="text" id="poste" required placeholder="Developpeur"></div>
                <div class="form-group"><label><i class="fas fa-building"></i> Departement</label>
                    <select id="departement">
                        <option value="Informatique">Informatique</option><option value="Finance">Finance</option>
                        <option value="Ressources Humaines">Ressources Humaines</option><option value="Management">Management</option>
                        <option value="Marketing">Marketing</option><option value="Commercial">Commercial</option><option value="Autre">Autre</option>
                    </select>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group"><label><i class="fas fa-calendar"></i> Date d'embauche</label><input type="date" id="dateEmbauche"></div>
                <div class="form-group"><label><i class="fas fa-euro-sign"></i> Salaire de base *</label><input type="number" id="salaireBase" required min="0" step="0.01" placeholder="3000"></div>
            </div>
            <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px"><i class="fas fa-plus"></i> Ajouter</button>
        </form>
    `;
  ouvrirModal();
}

async function ajouterEmploye(e) {
  e.preventDefault();
  const data = {
    nom: document.getElementById("nom").value,
    prenom: document.getElementById("prenom").value,
    email: document.getElementById("email").value,
    telephone: document.getElementById("telephone").value,
    poste: document.getElementById("poste").value,
    departement: document.getElementById("departement").value,
    dateEmbauche: document.getElementById("dateEmbauche").value,
    salaireBase: parseFloat(document.getElementById("salaireBase").value),
  };
  try {
    const res = await fetch("/api/employes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      toast(err.erreur || "Erreur", "error");
      return;
    }

    // Creer aussi le compte utilisateur si l'admin a fourni un mot de passe
    const compteMdpEl = document.getElementById("compteMdp");
    const compteMdp = compteMdpEl ? compteMdpEl.value : "";
    if (data.email && compteMdp && String(compteMdp).length >= 6) {
      const nomComplet = `${data.prenom} ${data.nom}`.trim();
      const resCompte = await fetch("/api/auth/creer-compte", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom: nomComplet,
          email: data.email,
          motDePasse: compteMdp,
          role: "employe",
          statut: "actif",
        }),
      });
      const dataCompte = await resCompte.json();
      if (!resCompte.ok) {
        // L'employe a ete cree mais le compte a echoue
        toast(
          dataCompte.erreur || "Employe cree, mais compte non cree",
          "error",
        );
      } else {
        toast("Employe et compte crees", "success");
      }
    } else {
      toast("Employe ajoute avec succes", "success");
    }

    fermerModal();
    chargerEmployes();
  } catch (err) {
    toast("Erreur serveur", "error");
  }
}

async function ouvrirModalModifierEmploye(id) {
  try {
    const res = await fetch(`/api/employes/${id}`);
    const emp = await res.json();
    modalTitle.textContent = "Modifier employe";
    modalBody.innerHTML = `
            <form onsubmit="modifierEmploye(event, ${id})">
                <div class="form-row">
                    <div class="form-group"><label>Nom *</label><input type="text" id="nom" value="${emp.nom}" required></div>
                    <div class="form-group"><label>Prenom *</label><input type="text" id="prenom" value="${emp.prenom}" required></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Email</label><input type="email" id="email" value="${emp.email || ""}"></div>
                    <div class="form-group"><label>Telephone</label><input type="text" id="telephone" value="${emp.telephone || ""}"></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Poste *</label><input type="text" id="poste" value="${emp.poste}" required></div>
                    <div class="form-group"><label>Departement</label>
                        <select id="departement">
                            ${["Informatique", "Finance", "Ressources Humaines", "Management", "Marketing", "Commercial", "Autre"].map((d) => `<option value="${d}" ${emp.departement === d ? "selected" : ""}>${d}</option>`).join("")}
                        </select>
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Date d'embauche</label><input type="date" id="dateEmbauche" value="${emp.dateEmbauche || ""}"></div>
                    <div class="form-group"><label>Salaire (EUR) *</label><input type="number" id="salaireBase" value="${emp.salaireBase}" required min="0" step="0.01"></div>
                </div>
                <div class="form-group"><label>Statut</label>
                    <select id="statut"><option value="actif" ${emp.statut === "actif" ? "selected" : ""}>Actif</option><option value="inactif" ${emp.statut === "inactif" ? "selected" : ""}>Inactif</option></select>
                </div>
                <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px"><i class="fas fa-save"></i> Enregistrer</button>
            </form>
        `;
    ouvrirModal();
  } catch (err) {
    toast("Erreur", "error");
  }
}

async function modifierEmploye(e, id) {
  e.preventDefault();
  const data = {
    nom: document.getElementById("nom").value,
    prenom: document.getElementById("prenom").value,
    email: document.getElementById("email").value,
    telephone: document.getElementById("telephone").value,
    poste: document.getElementById("poste").value,
    departement: document.getElementById("departement").value,
    dateEmbauche: document.getElementById("dateEmbauche").value,
    salaireBase: parseFloat(document.getElementById("salaireBase").value),
    statut: document.getElementById("statut").value,
  };
  try {
    const res = await fetch(`/api/employes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast("Employe modifie", "success");
      fermerModal();
      chargerEmployes();
    } else {
      const err = await res.json();
      toast(err.erreur || "Erreur", "error");
    }
  } catch (err) {
    toast("Erreur", "error");
  }
}

async function supprimerEmploye(id) {
  if (!confirm("Supprimer cet employe et toutes ses donnees ?")) return;
  try {
    const res = await fetch(`/api/employes/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Employe supprime", "success");
      chargerEmployes();
    }
  } catch (err) {
    toast("Erreur", "error");
  }
}

async function voirFicheEmploye(id) {
  try {
    const res = await fetch(`/api/employes/${id}`);
    const emp = await res.json();
    const totalPrimes = (emp.primes || []).reduce((t, p) => t + p.montant, 0);
    const totalDeds = (emp.deductions || []).reduce((t, d) => t + d.montant, 0);
    modalTitle.textContent = `${emp.prenom} ${emp.nom}`;
    modalBody.innerHTML = `
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px">
                <div class="employee-avatar" style="width:50px;height:50px;font-size:18px">${emp.prenom[0]}${emp.nom[0]}</div>
                <div>
                    <div style="font-weight:700;font-size:16px;color:#fff">${emp.prenom} ${emp.nom}</div>
                    <div style="color:var(--text-muted);font-size:13px">${emp.poste} &bull; ${emp.departement}</div>
                </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
                <div style="background:var(--dark-4);padding:12px;border-radius:8px"><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase">Email</div><div style="font-size:13px;color:var(--text)">${emp.email || "-"}</div></div>
                <div style="background:var(--dark-4);padding:12px;border-radius:8px"><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase">Telephone</div><div style="font-size:13px;color:var(--text)">${emp.telephone || "-"}</div></div>
                <div style="background:var(--dark-4);padding:12px;border-radius:8px"><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase">Embauche</div><div style="font-size:13px;color:var(--text)">${formatDate(emp.dateEmbauche)}</div></div>
                <div style="background:var(--dark-4);padding:12px;border-radius:8px"><div style="font-size:11px;color:var(--text-muted);text-transform:uppercase">Statut</div><div><span class="badge ${emp.statut === "actif" ? "badge-success" : "badge-danger"}">${emp.statut}</span></div></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
                <div style="background:var(--gold-bg);padding:14px;border-radius:8px;text-align:center;border:1px solid var(--gold-border)"><div style="font-size:11px;color:var(--gold);text-transform:uppercase">Salaire</div><div style="font-size:18px;font-weight:800;color:var(--gold)">${formatMontant(emp.salaireBase)}</div></div>
                <div style="background:var(--emerald-bg);padding:14px;border-radius:8px;text-align:center"><div style="font-size:11px;color:var(--emerald);text-transform:uppercase">Primes</div><div style="font-size:18px;font-weight:800;color:var(--emerald)">+${formatMontant(totalPrimes)}</div></div>
                <div style="background:var(--rose-bg);padding:14px;border-radius:8px;text-align:center"><div style="font-size:11px;color:var(--rose);text-transform:uppercase">Deductions</div><div style="font-size:18px;font-weight:800;color:var(--rose)">-${formatMontant(totalDeds)}</div></div>
            </div>
        `;
    ouvrirModal();
  } catch (e) {
    toast("Erreur", "error");
  }
}

// ============================================================
// SALAIRES
// ============================================================
async function chargerSalaires() {
  const area = document.getElementById("contentArea");
  try {
    const res = await fetch("/api/employes");
    const employes = await res.json();
    const actifs = employes.filter((e) => e.statut === "actif");
    const total = actifs.reduce((t, e) => t + e.salaireBase, 0);
    const moyen = actifs.length > 0 ? total / actifs.length : 0;

    area.innerHTML = `
            <div class="stats-grid" style="grid-template-columns:repeat(3,1fr)">
                <div class="stat-card green">
                    <div class="stat-card-top"><span class="stat-label">Masse salariale</span><div class="stat-icon-wrap"><i class="fas fa-euro-sign"></i></div></div>
                    <div class="stat-value">${formatMontant(total)}</div>
                    <p class="stat-desc">${actifs.length} employes actifs</p>
                </div>
                <div class="stat-card gold">
                    <div class="stat-card-top"><span class="stat-label">Salaire moyen</span><div class="stat-icon-wrap"><i class="fas fa-chart-bar"></i></div></div>
                    <div class="stat-value">${formatMontant(moyen)}</div>
                    <p class="stat-desc">Par employe</p>
                </div>
                <div class="stat-card amber">
                    <div class="stat-card-top"><span class="stat-label">Salaire max</span><div class="stat-icon-wrap"><i class="fas fa-arrow-up"></i></div></div>
                    <div class="stat-value">${formatMontant(actifs.length > 0 ? Math.max(...actifs.map((e) => e.salaireBase)) : 0)}</div>
                    <p class="stat-desc">Plus haut salaire</p>
                </div>
            </div>
            <h3 class="section-title"><i class="fas fa-list"></i> Grille salariale</h3>
            <div class="table-container">
                <table>
                    <thead><tr><th>Employe</th><th>Poste</th><th>Departement</th><th>Salaire de base</th><th>Action</th></tr></thead>
                    <tbody>
                        ${actifs
                          .sort((a, b) => b.salaireBase - a.salaireBase)
                          .map(
                            (e) => `
                            <tr>
                                <td><div class="employee-info"><div class="employee-avatar">${e.prenom[0]}${e.nom[0]}</div><div><div class="employee-name">${e.prenom} ${e.nom}</div></div></div></td>
                                <td>${e.poste}</td>
                                <td>${e.departement}</td>
                                <td><strong style="color:var(--gold)">${formatMontant(e.salaireBase)}</strong></td>
                                <td><button class="btn btn-primary btn-sm" onclick="ouvrirModalModifierSalaire(${e.id}, '${e.prenom} ${e.nom}', ${e.salaireBase})"><i class="fas fa-edit"></i> Modifier</button></td>
                            </tr>
                        `,
                          )
                          .join("")}
                    </tbody>
                </table>
            </div>
        `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur</p></div>';
  }
}

function ouvrirModalModifierSalaire(id, nom, salaireActuel) {
  modalTitle.textContent = "Modifier salaire - " + nom;
  modalBody.innerHTML = `
        <form onsubmit="modifierSalaire(event, ${id})">
            <div class="form-group"><label><i class="fas fa-euro-sign"></i> Nouveau salaire de base (EUR)</label>
                <input type="number" id="nouveauSalaire" value="${salaireActuel}" required min="0" step="0.01">
            </div>
            <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px"><i class="fas fa-save"></i> Enregistrer</button>
        </form>
    `;
  ouvrirModal();
}

async function modifierSalaire(e, id) {
  e.preventDefault();
  const salaireBase = parseFloat(
    document.getElementById("nouveauSalaire").value,
  );
  try {
    const res = await fetch(`/api/employes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ salaireBase }),
    });
    if (res.ok) {
      toast("Salaire modifie", "success");
      fermerModal();
      chargerSalaires();
    }
  } catch (err) {
    toast("Erreur", "error");
  }
}

// ============================================================
// PRIMES
// ============================================================
async function chargerPrimes() {
  const area = document.getElementById("contentArea");
  try {
    const res = await fetch("/api/primes");
    const primes = await res.json();
    area.innerHTML = `
            <div class="toolbar">
                <h3 class="section-title" style="margin:0"><i class="fas fa-trophy"></i> Liste des primes</h3>
                <button class="btn btn-accent" onclick="ouvrirModalAjoutPrime()"><i class="fas fa-plus"></i> Nouvelle prime</button>
            </div>
            ${
              primes.length === 0
                ? '<div class="empty-state"><i class="fas fa-trophy"></i><p>Aucune prime</p></div>'
                : `
            <div class="table-container">
                <table>
                    <thead><tr><th>Employe</th><th>Type</th><th>Montant</th><th>Mois</th><th>Description</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${primes
                          .map(
                            (p) => `
                            <tr>
                                <td><strong>${p.nomEmploye || "-"}</strong></td>
                                <td><span class="badge badge-success">${p.type}</span></td>
                                <td><strong style="color:var(--emerald)">+${formatMontant(p.montant)}</strong></td>
                                <td>${p.mois}</td>
                                <td style="color:var(--text-muted)">${p.description || "-"}</td>
                                <td>
                                    <div class="btn-group">
                                        <button class="btn btn-primary btn-sm" onclick="ouvrirModalModifierPrime(${p.id})"><i class="fas fa-edit"></i></button>
                                        <button class="btn btn-danger btn-sm" onclick="supprimerPrime(${p.id})"><i class="fas fa-trash"></i></button>
                                    </div>
                                </td>
                            </tr>
                        `,
                          )
                          .join("")}
                    </tbody>
                </table>
            </div>`
            }
        `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur</p></div>';
  }
}

async function ouvrirModalAjoutPrime() {
  const empRes = await fetch("/api/employes");
  const employes = await empRes.json();
  modalTitle.textContent = "Nouvelle prime";
  modalBody.innerHTML = `
        <form onsubmit="ajouterPrime(event)">
            <div class="form-group"><label><i class="fas fa-user-tie"></i> Employe *</label>
                <select id="primeEmployeId" required>${employes.map((e) => `<option value="${e.id}">${e.prenom} ${e.nom}</option>`).join("")}</select>
            </div>
            <div class="form-row">
                <div class="form-group"><label><i class="fas fa-tag"></i> Type *</label>
                    <select id="primeType" required>
                        <option value="Performance">Performance</option><option value="Anciennete">Anciennete</option>
                        <option value="Responsabilite">Responsabilite</option><option value="Objectifs">Objectifs</option>
                        <option value="Exceptionnelle">Exceptionnelle</option><option value="13eme mois">13eme mois</option><option value="Autre">Autre</option>
                    </select>
                </div>
                <div class="form-group"><label><i class="fas fa-euro-sign"></i> Montant *</label><input type="number" id="primeMontant" required min="0" step="0.01" placeholder="500"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label><i class="fas fa-calendar"></i> Mois *</label><input type="month" id="primeMois" required></div>
                <div class="form-group"><label><i class="fas fa-align-left"></i> Description</label><input type="text" id="primeDesc" placeholder="Raison de la prime"></div>
            </div>
            <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px"><i class="fas fa-plus"></i> Ajouter</button>
        </form>
    `;
  ouvrirModal();
}

async function ajouterPrime(e) {
  e.preventDefault();
  const data = {
    employeId: parseInt(document.getElementById("primeEmployeId").value),
    type: document.getElementById("primeType").value,
    montant: parseFloat(document.getElementById("primeMontant").value),
    mois: document.getElementById("primeMois").value,
    description: document.getElementById("primeDesc").value,
  };
  try {
    const res = await fetch("/api/primes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast("Prime ajoutee", "success");
      fermerModal();
      chargerPrimes();
    }
  } catch (err) {
    toast("Erreur", "error");
  }
}

async function ouvrirModalModifierPrime(id) {
  try {
    const res = await fetch("/api/primes");
    const primes = await res.json();
    const p = primes.find((x) => x.id === id);
    if (!p) return toast("Prime non trouvee", "error");
    const empRes = await fetch("/api/employes");
    const employes = await empRes.json();
    modalTitle.textContent = "Modifier prime";
    modalBody.innerHTML = `
            <form onsubmit="modifierPrime(event, ${id})">
                <div class="form-group"><label>Employe</label><select id="primeEmployeId">${employes.map((e) => `<option value="${e.id}" ${e.id === p.employeId ? "selected" : ""}>${e.prenom} ${e.nom}</option>`).join("")}</select></div>
                <div class="form-row">
                    <div class="form-group"><label>Type</label><select id="primeType">${["Performance", "Anciennete", "Responsabilite", "Objectifs", "Exceptionnelle", "13eme mois", "Autre"].map((t) => `<option value="${t}" ${t === p.type ? "selected" : ""}>${t}</option>`).join("")}</select></div>
                    <div class="form-group"><label>Montant</label><input type="number" id="primeMontant" value="${p.montant}" required min="0" step="0.01"></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Mois</label><input type="month" id="primeMois" value="${p.mois}" required></div>
                    <div class="form-group"><label>Description</label><input type="text" id="primeDesc" value="${p.description || ""}"></div>
                </div>
                <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px"><i class="fas fa-save"></i> Enregistrer</button>
            </form>
        `;
    ouvrirModal();
  } catch (err) {
    toast("Erreur", "error");
  }
}

async function modifierPrime(e, id) {
  e.preventDefault();
  const data = {
    employeId: parseInt(document.getElementById("primeEmployeId").value),
    type: document.getElementById("primeType").value,
    montant: parseFloat(document.getElementById("primeMontant").value),
    mois: document.getElementById("primeMois").value,
    description: document.getElementById("primeDesc").value,
  };
  try {
    const res = await fetch(`/api/primes/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast("Prime modifiee", "success");
      fermerModal();
      chargerPrimes();
    }
  } catch (err) {
    toast("Erreur", "error");
  }
}

async function supprimerPrime(id) {
  if (!confirm("Supprimer cette prime ?")) return;
  try {
    const res = await fetch(`/api/primes/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Prime supprimee", "success");
      chargerPrimes();
    }
  } catch (e) {
    toast("Erreur", "error");
  }
}

// ============================================================
// DEDUCTIONS
// ============================================================
async function chargerDeductions() {
  const area = document.getElementById("contentArea");
  try {
    const res = await fetch("/api/deductions");
    const deds = await res.json();
    area.innerHTML = `
            <div class="toolbar">
                <h3 class="section-title" style="margin:0"><i class="fas fa-percentage"></i> Liste des deductions</h3>
                <button class="btn btn-accent" onclick="ouvrirModalAjoutDeduction()"><i class="fas fa-plus"></i> Nouvelle deduction</button>
            </div>
            ${
              deds.length === 0
                ? '<div class="empty-state"><i class="fas fa-percentage"></i><p>Aucune deduction</p></div>'
                : `
            <div class="table-container">
                <table>
                    <thead><tr><th>Employe</th><th>Type</th><th>Montant</th><th>Mois</th><th>Description</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${deds
                          .map(
                            (d) => `
                            <tr>
                                <td><strong>${d.nomEmploye || "-"}</strong></td>
                                <td><span class="badge badge-danger">${d.type}</span></td>
                                <td><strong style="color:var(--rose)">-${formatMontant(d.montant)}</strong></td>
                                <td>${d.mois}</td>
                                <td style="color:var(--text-muted)">${d.description || "-"}</td>
                                <td>
                                    <div class="btn-group">
                                        <button class="btn btn-primary btn-sm" onclick="ouvrirModalModifierDeduction(${d.id})"><i class="fas fa-edit"></i></button>
                                        <button class="btn btn-danger btn-sm" onclick="supprimerDeduction(${d.id})"><i class="fas fa-trash"></i></button>
                                    </div>
                                </td>
                            </tr>
                        `,
                          )
                          .join("")}
                    </tbody>
                </table>
            </div>`
            }
        `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur</p></div>';
  }
}

async function ouvrirModalAjoutDeduction() {
  const empRes = await fetch("/api/employes");
  const employes = await empRes.json();
  modalTitle.textContent = "Nouvelle deduction";
  modalBody.innerHTML = `
        <form onsubmit="ajouterDeduction(event)">
            <div class="form-group"><label><i class="fas fa-user-tie"></i> Employe *</label>
                <select id="dedEmployeId" required>${employes.map((e) => `<option value="${e.id}">${e.prenom} ${e.nom}</option>`).join("")}</select>
            </div>
            <div class="form-row">
                <div class="form-group"><label><i class="fas fa-tag"></i> Type *</label>
                    <select id="dedType" required>
                        <option value="Cotisation retraite">Cotisation retraite</option><option value="Mutuelle">Mutuelle</option>
                        <option value="CSG/CRDS">CSG/CRDS</option><option value="Prevoyance">Prevoyance</option>
                        <option value="Impot a la source">Impot a la source</option><option value="Absence">Absence</option><option value="Autre">Autre</option>
                    </select>
                </div>
                <div class="form-group"><label><i class="fas fa-euro-sign"></i> Montant *</label><input type="number" id="dedMontant" required min="0" step="0.01" placeholder="350"></div>
            </div>
            <div class="form-row">
                <div class="form-group"><label><i class="fas fa-calendar"></i> Mois *</label><input type="month" id="dedMois" required></div>
                <div class="form-group"><label><i class="fas fa-align-left"></i> Description</label><input type="text" id="dedDesc" placeholder="Description"></div>
            </div>
            <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px"><i class="fas fa-plus"></i> Ajouter</button>
        </form>
    `;
  ouvrirModal();
}

async function ajouterDeduction(e) {
  e.preventDefault();
  const data = {
    employeId: parseInt(document.getElementById("dedEmployeId").value),
    type: document.getElementById("dedType").value,
    montant: parseFloat(document.getElementById("dedMontant").value),
    mois: document.getElementById("dedMois").value,
    description: document.getElementById("dedDesc").value,
  };
  try {
    const res = await fetch("/api/deductions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast("Deduction ajoutee", "success");
      fermerModal();
      chargerDeductions();
    }
  } catch (err) {
    toast("Erreur", "error");
  }
}

async function ouvrirModalModifierDeduction(id) {
  try {
    const res = await fetch("/api/deductions");
    const deds = await res.json();
    const d = deds.find((x) => x.id === id);
    if (!d) return toast("Deduction non trouvee", "error");
    const empRes = await fetch("/api/employes");
    const employes = await empRes.json();
    modalTitle.textContent = "Modifier deduction";
    modalBody.innerHTML = `
            <form onsubmit="modifierDeduction(event, ${id})">
                <div class="form-group"><label>Employe</label><select id="dedEmployeId">${employes.map((e) => `<option value="${e.id}" ${e.id === d.employeId ? "selected" : ""}>${e.prenom} ${e.nom}</option>`).join("")}</select></div>
                <div class="form-row">
                    <div class="form-group"><label>Type</label><select id="dedType">${["Cotisation retraite", "Mutuelle", "CSG/CRDS", "Prevoyance", "Impot a la source", "Absence", "Autre"].map((t) => `<option value="${t}" ${t === d.type ? "selected" : ""}>${t}</option>`).join("")}</select></div>
                    <div class="form-group"><label>Montant</label><input type="number" id="dedMontant" value="${d.montant}" required min="0" step="0.01"></div>
                </div>
                <div class="form-row">
                    <div class="form-group"><label>Mois</label><input type="month" id="dedMois" value="${d.mois}" required></div>
                    <div class="form-group"><label>Description</label><input type="text" id="dedDesc" value="${d.description || ""}"></div>
                </div>
                <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px"><i class="fas fa-save"></i> Enregistrer</button>
            </form>
        `;
    ouvrirModal();
  } catch (err) {
    toast("Erreur", "error");
  }
}

async function modifierDeduction(e, id) {
  e.preventDefault();
  const data = {
    employeId: parseInt(document.getElementById("dedEmployeId").value),
    type: document.getElementById("dedType").value,
    montant: parseFloat(document.getElementById("dedMontant").value),
    mois: document.getElementById("dedMois").value,
    description: document.getElementById("dedDesc").value,
  };
  try {
    const res = await fetch(`/api/deductions/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      toast("Deduction modifiee", "success");
      fermerModal();
      chargerDeductions();
    }
  } catch (err) {
    toast("Erreur", "error");
  }
}

async function supprimerDeduction(id) {
  if (!confirm("Supprimer cette deduction ?")) return;
  try {
    const res = await fetch(`/api/deductions/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Deduction supprimee", "success");
      chargerDeductions();
    }
  } catch (e) {
    toast("Erreur", "error");
  }
}

// ============================================================
// BULLETINS
// ============================================================
async function chargerBulletins() {
  const area = document.getElementById("contentArea");
  try {
    const res = await fetch("/api/bulletins");
    const bulletins = await res.json();
    area.innerHTML = `
            <div class="toolbar">
                <div class="btn-group">
                    <button class="btn btn-accent" onclick="ouvrirModalGenererBulletin()"><i class="fas fa-file-invoice-dollar"></i> Generer un bulletin</button>
                    <button class="btn btn-success" onclick="ouvrirModalGenererTous()"><i class="fas fa-users"></i> Generer tous (mois)</button>
                </div>
            </div>
            ${
              bulletins.length === 0
                ? '<div class="empty-state"><i class="fas fa-file-invoice-dollar"></i><p>Aucun bulletin genere. Generez votre premier bulletin !</p></div>'
                : `
            <div class="table-container">
                <table>
                    <thead><tr><th>ID</th><th>Employe</th><th>Mois</th><th>Salaire base</th><th>Primes</th><th>Deductions</th><th>Net a payer</th><th>Actions</th></tr></thead>
                    <tbody>
                        ${bulletins
                          .map(
                            (b) => `
                            <tr>
                                <td>#${b.id}</td>
                                <td><strong>${b.nomEmploye || "-"}</strong><br><span style="font-size:11px;color:var(--text-muted)">${b.posteEmploye || ""}</span></td>
                                <td>${b.mois}</td>
                                <td>${formatMontant(b.salaireBase)}</td>
                                <td><span style="color:var(--emerald)">+${formatMontant(b.totalPrimes)}</span></td>
                                <td><span style="color:var(--rose)">-${formatMontant(b.totalDeductions)}</span></td>
                                <td><strong style="color:var(--gold)">${formatMontant(b.salaireNet)}</strong></td>
                                <td>
                                    <div class="btn-group">
                                        <button class="btn btn-accent btn-sm" onclick="voirBulletin(${b.id})"><i class="fas fa-eye"></i></button>
                                        <button class="btn btn-danger btn-sm" onclick="supprimerBulletin(${b.id})"><i class="fas fa-trash"></i></button>
                                    </div>
                                </td>
                            </tr>
                        `,
                          )
                          .join("")}
                    </tbody>
                </table>
            </div>`
            }
        `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur</p></div>';
  }
}

async function ouvrirModalGenererBulletin() {
  const empRes = await fetch("/api/employes");
  const employes = await empRes.json();
  modalTitle.textContent = "Generer un bulletin";
  modalBody.innerHTML = `
        <form onsubmit="genererBulletin(event)">
            <div class="form-group"><label><i class="fas fa-user-tie"></i> Employe *</label>
                <select id="bulletinEmployeId" required>${employes
                  .filter((e) => e.statut === "actif")
                  .map(
                    (e) =>
                      `<option value="${e.id}">${e.prenom} ${e.nom}</option>`,
                  )
                  .join("")}</select>
            </div>
            <div class="form-group"><label><i class="fas fa-calendar"></i> Mois *</label><input type="month" id="bulletinMois" required></div>
            <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px"><i class="fas fa-file-invoice-dollar"></i> Generer</button>
        </form>
    `;
  ouvrirModal();
}

async function genererBulletin(e) {
  e.preventDefault();
  try {
    const res = await fetch("/api/bulletins/generer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeId: parseInt(document.getElementById("bulletinEmployeId").value),
        mois: document.getElementById("bulletinMois").value,
      }),
    });
    if (res.ok) {
      toast("Bulletin genere", "success");
      fermerModal();
      chargerBulletins();
    } else {
      const err = await res.json();
      toast(err.erreur || "Erreur", "error");
    }
  } catch (err) {
    toast("Erreur", "error");
  }
}

function ouvrirModalGenererTous() {
  modalTitle.textContent = "Generer tous les bulletins";
  modalBody.innerHTML = `
        <form onsubmit="genererTousBulletins(event)">
            <div class="form-group"><label><i class="fas fa-calendar"></i> Mois *</label><input type="month" id="bulletinMoisAll" required></div>
            <p style="font-size:12px;color:var(--text-muted);margin-bottom:16px"><i class="fas fa-info-circle"></i> Un bulletin sera genere pour chaque employe actif qui n'a pas encore de bulletin ce mois-ci.</p>
            <button type="submit" class="btn btn-success" style="width:100%"><i class="fas fa-users"></i> Generer pour tous</button>
        </form>
    `;
  ouvrirModal();
}

async function genererTousBulletins(e) {
  e.preventDefault();
  try {
    const res = await fetch("/api/bulletins/generer-tous", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mois: document.getElementById("bulletinMoisAll").value,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast(`${data.bulletinsGeneres || 0} bulletin(s) genere(s)`, "success");
      fermerModal();
      chargerBulletins();
    } else {
      toast(data.erreur || "Erreur", "error");
    }
  } catch (err) {
    toast("Erreur", "error");
  }
}

async function voirBulletin(id) {
  try {
    const res = await fetch(`/api/bulletins/${id}`);
    const b = await res.json();
    const moisLabel = new Date(b.mois + "-01").toLocaleDateString("fr-FR", {
      month: "long",
      year: "numeric",
    });

    bulletinContent.innerHTML = `
            <div class="bulletin">
                <div class="bulletin-header">
                    <div class="bulletin-company">
                        <h2><i class="fas fa-coins"></i> PayFlow</h2>
                        <p>123 Rue de l'Entreprise<br>75000 Paris, France</p>
                    </div>
                    <div class="bulletin-title">
                        <h3>Bulletin de paie</h3>
                        <p>${moisLabel}</p>
                    </div>
                </div>
                <div class="bulletin-employee">
                    <p><strong>Nom :</strong> ${b.nomEmploye}</p>
                    <p><strong>Poste :</strong> ${b.posteEmploye || "-"}</p>
                    <p><strong>Departement :</strong> ${b.departementEmploye || "-"}</p>
                    <p><strong>Date :</strong> ${new Date(b.dateGeneration).toLocaleDateString("fr-FR")}</p>
                </div>

                <table class="bulletin-table">
                    <thead><tr><th>Designation</th><th style="text-align:right">Montant</th></tr></thead>
                    <tbody>
                        <tr><td>Salaire de base</td><td class="amount">${formatMontant(b.salaireBase)}</td></tr>
                        ${b.primes.map((p) => `<tr><td style="color:var(--emerald)">+ ${p.type}</td><td class="amount" style="color:var(--emerald)">+${formatMontant(p.montant)}</td></tr>`).join("")}
                        ${b.primes.length === 0 ? '<tr><td colspan="2" style="color:var(--text-muted);font-size:12px">Aucune prime ce mois</td></tr>' : ""}
                    </tbody>
                </table>

                <div class="bulletin-total brut">
                    <span>Salaire brut</span>
                    <span>${formatMontant(b.salaireBrut)}</span>
                </div>

                <table class="bulletin-table" style="margin-top:16px">
                    <thead><tr><th>Deductions</th><th style="text-align:right">Montant</th></tr></thead>
                    <tbody>
                        ${b.deductions.map((d) => `<tr><td style="color:var(--rose)">- ${d.type}</td><td class="amount" style="color:var(--rose)">-${formatMontant(d.montant)}</td></tr>`).join("")}
                        ${b.deductions.length === 0 ? '<tr><td colspan="2" style="color:var(--text-muted);font-size:12px">Aucune deduction</td></tr>' : ""}
                    </tbody>
                </table>

                <div class="bulletin-total net">
                    <span>NET A PAYER</span>
                    <span>${formatMontant(b.salaireNet)}</span>
                </div>

                <div class="bulletin-footer">
                    PayFlow &mdash; Gestion de Paie &mdash; Groupe 13 &mdash; Document genere le ${new Date(b.dateGeneration).toLocaleDateString("fr-FR")}
                </div>
            </div>
        `;
    bulletinModalOverlay.classList.add("active");
  } catch (e) {
    toast("Erreur", "error");
  }
}

function imprimerBulletin() {
  window.print();
}

async function supprimerBulletin(id) {
  if (!confirm("Supprimer ce bulletin ?")) return;
  try {
    const res = await fetch(`/api/bulletins/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast("Bulletin supprime", "success");
      chargerBulletins();
    }
  } catch (e) {
    toast("Erreur", "error");
  }
}

// ============================================================
// EMPLOYEE SPACE (employe role)
// ============================================================
async function chargerMesPrimes() {
  const area = document.getElementById("contentArea");
  if (!currentUser || !currentUser.employeId) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-info-circle"></i><p>Votre compte n\'est pas lie a un profil employe. Contactez l\'administrateur.</p></div>';
    return;
  }
  try {
    const res = await fetch(`/api/primes/employe/${currentUser.employeId}`);
    const primes = await res.json();
    area.innerHTML = `
            <h3 class="section-title"><i class="fas fa-trophy"></i> Mes primes</h3>
            ${
              primes.length === 0
                ? '<div class="empty-state"><i class="fas fa-trophy"></i><p>Aucune prime attribuee</p></div>'
                : `
            <div class="table-container">
                <table>
                    <thead><tr><th>Type</th><th>Montant</th><th>Mois</th><th>Description</th></tr></thead>
                    <tbody>${primes.map((p) => `<tr><td><span class="badge badge-success">${p.type}</span></td><td><strong style="color:var(--emerald)">+${formatMontant(p.montant)}</strong></td><td>${p.mois}</td><td style="color:var(--text-muted)">${p.description || "-"}</td></tr>`).join("")}</tbody>
                </table>
            </div>`
            }
        `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur</p></div>';
  }
}

async function chargerMesDeductions() {
  const area = document.getElementById("contentArea");
  if (!currentUser || !currentUser.employeId) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-info-circle"></i><p>Votre compte n\'est pas lie a un profil employe.</p></div>';
    return;
  }
  try {
    const res = await fetch(`/api/deductions/employe/${currentUser.employeId}`);
    const deds = await res.json();
    area.innerHTML = `
            <h3 class="section-title"><i class="fas fa-percentage"></i> Mes deductions</h3>
            ${
              deds.length === 0
                ? '<div class="empty-state"><i class="fas fa-percentage"></i><p>Aucune deduction</p></div>'
                : `
            <div class="table-container">
                <table>
                    <thead><tr><th>Type</th><th>Montant</th><th>Mois</th><th>Description</th></tr></thead>
                    <tbody>${deds.map((d) => `<tr><td><span class="badge badge-danger">${d.type}</span></td><td><strong style="color:var(--rose)">-${formatMontant(d.montant)}</strong></td><td>${d.mois}</td><td style="color:var(--text-muted)">${d.description || "-"}</td></tr>`).join("")}</tbody>
                </table>
            </div>`
            }
        `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur</p></div>';
  }
}

async function chargerMesBulletins() {
  const area = document.getElementById("contentArea");
  if (!currentUser || !currentUser.employeId) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-info-circle"></i><p>Votre compte n\'est pas lie a un profil employe.</p></div>';
    return;
  }
  try {
    const [res, notifRes] = await Promise.all([
      fetch(`/api/bulletins/employe/${currentUser.employeId}`),
      fetch(`/api/bulletins/notifications/employe/${currentUser.employeId}`),
    ]);
    const bulletins = await res.json();
    const notifs = await notifRes.json();

    const nonLues = (notifs || []).filter((n) => !n.lu);

    area.innerHTML = `
            <div class="toolbar" style="justify-content:space-between">
              <h3 class="section-title" style="margin:0"><i class="fas fa-receipt"></i> Mes bulletins de paie</h3>
              <div style="color:var(--text-muted);font-size:13px">Nouveaux : <strong style="color:var(--gold)">${nonLues.length}</strong></div>
            </div>

            ${
              notifs && notifs.length
                ? `
              <div class="table-container" style="margin-bottom:18px">
                <table>
                  <thead><tr><th>Notifications</th><th>Mois</th><th>Date</th><th>Etat</th><th>Action</th></tr></thead>
                  <tbody>
                    ${notifs
                      .slice(0, 6)
                      .map(
                        (n) => `
                      <tr>
                        <td style="color:${n.lu ? "var(--text-muted)" : "var(--text)"}">${n.message}</td>
                        <td>${n.mois}</td>
                        <td>${formatDate(n.dateCreation)}</td>
                        <td><span class="badge ${n.lu ? "badge-success" : "badge-warning"}">${n.lu ? "Lu" : "Nouveau"}</span></td>
                        <td>
                          <div class="btn-group">
                            <button class="btn btn-accent btn-sm" onclick="voirBulletin(${n.bulletinId}); marquerNotifLue(${n.id})"><i class="fas fa-eye"></i> Ouvrir</button>
                          </div>
                        </td>
                      </tr>
                    `,
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            `
                : ""
            }

            <h3 class="section-title"><i class="fas fa-list"></i> Historique</h3>
            ${
              bulletins.length === 0
                ? '<div class="empty-state"><i class="fas fa-receipt"></i><p>Aucun bulletin disponible</p></div>'
                : `
            <div class="table-container">
                <table>
                    <thead><tr><th>Mois</th><th>Salaire base</th><th>Primes</th><th>Deductions</th><th>Net a payer</th><th>Action</th></tr></thead>
                    <tbody>
                        ${bulletins
                          .map(
                            (b) => `
                            <tr>
                                <td>${b.mois}</td>
                                <td>${formatMontant(b.salaireBase)}</td>
                                <td style="color:var(--emerald)">+${formatMontant(b.totalPrimes)}</td>
                                <td style="color:var(--rose)">-${formatMontant(b.totalDeductions)}</td>
                                <td><strong style="color:var(--gold)">${formatMontant(b.salaireNet)}</strong></td>
                                <td><button class="btn btn-accent btn-sm" onclick="voirBulletin(${b.id})"><i class="fas fa-eye"></i> Voir</button></td>
                            </tr>
                        `,
                          )
                          .join("")}
                    </tbody>
                </table>
            </div>`
            }
        `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur</p></div>';
  }
}

// ============================================================
// UTILITAIRES
// ============================================================
function formatMontant(n) {
  return (
    new Intl.NumberFormat("fr-FR", {
      style: "decimal",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(n || 0) + " FCFA"
  );
}

function formatDate(dateStr) {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function afficherDateDuJour() {
  const el = document.getElementById("currentDate");
  if (el)
    el.textContent = new Date().toLocaleDateString("fr-FR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
}

function configurerModals() {
  modalClose.addEventListener("click", fermerModal);
  modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) fermerModal();
  });
  bulletinModalClose.addEventListener("click", () =>
    bulletinModalOverlay.classList.remove("active"),
  );
  bulletinModalOverlay.addEventListener("click", (e) => {
    if (e.target === bulletinModalOverlay)
      bulletinModalOverlay.classList.remove("active");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      fermerModal();
      bulletinModalOverlay.classList.remove("active");
      fermerAuth();
    }
  });
}

function ouvrirModal() {
  modalOverlay.classList.add("active");
}
function fermerModal() {
  modalOverlay.classList.remove("active");
}

function toast(message, type = "success") {
  const toastEl = document.getElementById("toast");
  const icon = toastEl.querySelector(".toast-icon");
  document.getElementById("toastMessage").textContent = message;
  toastEl.className = "toast show " + type;
  icon.className =
    "toast-icon fas " +
    (type === "success" ? "fa-check-circle" : "fa-exclamation-circle");
  setTimeout(() => {
    toastEl.classList.remove("show");
  }, 4000);
}

// ============================================================
// ADMIN — UTILISATEURS
// ============================================================
async function chargerUtilisateurs() {
  const area = document.getElementById("contentArea");
  try {
    const res = await fetch("/api/auth/utilisateurs");
    const utilisateurs = await res.json();

    area.innerHTML = `
      <div class="toolbar">
        <h3 class="section-title" style="margin:0"><i class="fas fa-users-cog"></i> Utilisateurs</h3>
        <button class="btn btn-accent" onclick="ouvrirModalCreerCompte()"><i class="fas fa-user-plus"></i> Creer un compte</button>
      </div>

      <div class="table-container">
        <table>
          <thead><tr><th>Nom</th><th>Email</th><th>Role</th><th>Statut</th><th>Date creation</th><th>Actions</th></tr></thead>
          <tbody>
            ${utilisateurs
              .map((u) => {
                const initials = u.nom
                  ? u.nom
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)
                  : "U";
                const roleLabel =
                  u.role === "admin" ? "Administrateur" : "Employe";
                const statut = u.statut || "actif";
                return `
                  <tr>
                    <td>
                      <div class="employee-info">
                        <div class="employee-avatar">${initials}</div>
                        <div><div class="employee-name">${u.nom}</div></div>
                      </div>
                    </td>
                    <td>${u.email}</td>
                    <td><span class="badge ${u.role === "admin" ? "badge-warning" : "badge-success"}">${roleLabel}</span></td>
                    <td><span class="badge ${statut === "actif" ? "badge-success" : "badge-warning"}">${statut === "actif" ? "Actif" : "En attente"}</span></td>
                    <td>${formatDate(u.dateCreation)}</td>
                    <td>
                      <div class="btn-group">
                        ${u.role !== "admin" && statut !== "actif" ? `<button class="btn btn-success btn-sm" onclick="activerUtilisateur('${u.email}')"><i class='fas fa-check'></i></button>` : ""}
                        <button class="btn btn-primary btn-sm" onclick="ouvrirModalResetMdp(${u.id}, '${u.nom.replaceAll("'", "\\'")}')"><i class="fas fa-key"></i></button>
                        <button class="btn btn-danger btn-sm" onclick="supprimerUtilisateur(${u.id})"><i class="fas fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur</p></div>';
  }
}

function ouvrirModalCreerCompte() {
  modalTitle.textContent = "Creer un compte";
  modalBody.innerHTML = `
    <form onsubmit="creerCompte(event)">
      <div class="form-group"><label><i class="fas fa-user"></i> Nom complet *</label><input type="text" id="newNom" required placeholder="Nom Prenom"></div>
      <div class="form-group"><label><i class="fas fa-envelope"></i> Email *</label><input type="email" id="newEmail" required placeholder="email@entreprise.bj"></div>
      <div class="form-group"><label><i class="fas fa-lock"></i> Mot de passe *</label><input type="password" id="newMdp" required minlength="6" placeholder="Minimum 6 caracteres"></div>
      <div class="form-group"><label><i class="fas fa-shield-alt"></i> Role</label>
        <select id="newRole"><option value="employe">Employe</option><option value="admin">Administrateur</option></select>
      </div>
      <div class="form-group"><label><i class="fas fa-toggle-on"></i> Statut</label>
        <select id="newStatut"><option value="actif">Actif</option><option value="en_attente">En attente</option></select>
      </div>
      <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px"><i class="fas fa-user-plus"></i> Creer</button>
    </form>
  `;
  ouvrirModal();
}

async function creerCompte(e) {
  e.preventDefault();
  const nom = document.getElementById("newNom").value;
  const email = document.getElementById("newEmail").value;
  const motDePasse = document.getElementById("newMdp").value;
  const role = document.getElementById("newRole").value;
  const statut = document.getElementById("newStatut").value;

  try {
    const res = await fetch("/api/auth/creer-compte", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nom, email, motDePasse, role, statut }),
    });
    const data = await res.json();
    if (!res.ok) return toast(data.erreur || "Erreur", "error");
    toast("Compte cree", "success");
    fermerModal();
    chargerUtilisateurs();
  } catch (e) {
    toast("Erreur serveur", "error");
  }
}

function ouvrirModalResetMdp(id, nom) {
  modalTitle.textContent = "Reinitialiser mot de passe";
  modalBody.innerHTML = `
    <form onsubmit="resetMdp(event, ${id})">
      <p style="color:var(--text-muted);margin-bottom:10px">Utilisateur : <strong style="color:#fff">${nom}</strong></p>
      <div class="form-group"><label><i class="fas fa-lock"></i> Nouveau mot de passe *</label><input type="password" id="resetMdpVal" required minlength="6" placeholder="Minimum 6 caracteres"></div>
      <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px"><i class="fas fa-key"></i> Reinitialiser</button>
    </form>
  `;
  ouvrirModal();
}

async function resetMdp(e, id) {
  e.preventDefault();
  const nouveauMdp = document.getElementById("resetMdpVal").value;
  try {
    const res = await fetch(`/api/auth/utilisateurs/${id}/reset-mdp`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nouveauMdp }),
    });
    const data = await res.json();
    if (!res.ok) return toast(data.erreur || "Erreur", "error");
    toast("Mot de passe reinitialise", "success");
    fermerModal();
  } catch (e) {
    toast("Erreur", "error");
  }
}

async function supprimerUtilisateur(id) {
  if (!confirm("Supprimer cet utilisateur ?")) return;
  try {
    const res = await fetch(`/api/auth/utilisateurs/${id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) return toast(data.erreur || "Erreur", "error");
    toast("Utilisateur supprime", "success");
    chargerUtilisateurs();
  } catch (e) {
    toast("Erreur", "error");
  }
}

async function activerUtilisateur(email) {
  try {
    const res = await fetch("/api/auth/candidatures");
    const cands = await res.json();
    const cand = (cands || []).find(
      (c) => c.email === email && c.statut === "en_attente",
    );
    if (!cand)
      return toast("Aucune candidature en attente pour cet email", "error");

    approuverCandidature(cand.id);
  } catch (e) {
    toast("Erreur", "error");
  }
}

// ============================================================
// ADMIN — CANDIDATURES
// ============================================================
async function chargerCandidatures() {
  const area = document.getElementById("contentArea");
  try {
    const res = await fetch("/api/auth/candidatures");
    const candidatures = await res.json();

    const enAttente = (candidatures || []).filter(
      (c) => c.statut === "en_attente",
    );
    const traitees = (candidatures || []).filter(
      (c) => c.statut !== "en_attente",
    );

    area.innerHTML = `
      <div class="section-title"><i class="fas fa-inbox"></i> Candidatures en attente (${enAttente.length})</div>
      ${
        enAttente.length === 0
          ? '<div class="empty-state"><i class="fas fa-check-circle"></i><p>Aucune candidature en attente</p></div>'
          : `
        <div class="table-container" style="margin-bottom:24px">
          <table>
            <thead><tr><th>Nom</th><th>Email</th><th>Telephone</th><th>Message</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              ${enAttente
                .map(
                  (c) => `
                    <tr>
                      <td><strong>${c.nom}</strong></td>
                      <td>${c.email}</td>
                      <td>${c.telephone || "-"}</td>
                      <td style="color:var(--text-muted);max-width:260px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.message || "-"}</td>
                      <td>${formatDate(c.dateCreation)}</td>
                      <td>
                        <div class="btn-group">
                          <button class="btn btn-success btn-sm" onclick="approuverCandidature(${c.id})"><i class="fas fa-check"></i></button>
                          <button class="btn btn-danger btn-sm" onclick="rejeterCandidature(${c.id})"><i class="fas fa-times"></i></button>
                        </div>
                      </td>
                    </tr>
                  `,
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `
      }

      <div class="section-title"><i class="fas fa-history"></i> Historique</div>
      ${
        traitees.length === 0
          ? '<div class="empty-state"><i class="fas fa-history"></i><p>Aucun historique</p></div>'
          : `
        <div class="table-container">
          <table>
            <thead><tr><th>Nom</th><th>Email</th><th>Statut</th><th>Date demande</th><th>Date traitement</th></tr></thead>
            <tbody>
              ${traitees
                .map(
                  (c) => `
                    <tr>
                      <td>${c.nom}</td>
                      <td>${c.email}</td>
                      <td><span class="badge ${c.statut === "approuvee" ? "badge-success" : "badge-danger"}">${c.statut === "approuvee" ? "Approuvee" : "Rejetee"}</span></td>
                      <td>${formatDate(c.dateCreation)}</td>
                      <td>${c.dateTraitement ? formatDate(c.dateTraitement) : "-"}</td>
                    </tr>
                  `,
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `
      }
    `;
  } catch (e) {
    area.innerHTML =
      '<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>Erreur</p></div>';
  }
}

function approuverCandidature(id) {
  modalTitle.textContent = "Valider la candidature — Definir le poste et salaire";
  modalBody.innerHTML = `
    <form onsubmit="confirmerApprobationCandidature(event, ${id})">
      <div class="form-row">
        <div class="form-group">
          <label><i class="fas fa-briefcase"></i> Poste / Role *</label>
          <input type="text" id="appPoste" required placeholder="Ex: Developpeur, Comptable...">
        </div>
        <div class="form-group">
          <label><i class="fas fa-building"></i> Departement</label>
          <select id="appDepartement">
            <option value="Informatique">Informatique</option>
            <option value="Finance">Finance</option>
            <option value="Management">Management</option>
            <option value="Ressources Humaines">Ressources Humaines</option>
            <option value="Marketing">Marketing</option>
            <option value="Commercial">Commercial</option>
            <option value="Logistique">Logistique</option>
            <option value="Non assigne">Non assigne</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label><i class="fas fa-coins"></i> Salaire de base (FCFA) *</label>
          <input type="number" id="appSalaireBase" required min="0" step="0.01" placeholder="Ex: 150000">
        </div>
      </div>
      <button type="submit" class="btn btn-accent" style="width:100%;margin-top:10px">
        <i class="fas fa-check"></i> Approuver et creer l'employe
      </button>
    </form>
  `;
  ouvrirModal();
}

async function confirmerApprobationCandidature(e, id) {
  e.preventDefault();
  const poste = document.getElementById("appPoste").value;
  const departement = document.getElementById("appDepartement").value;
  const salaireBase = document.getElementById("appSalaireBase").value;
  try {
    const res = await fetch(`/api/auth/candidatures/${id}/approuver`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ poste, departement, salaireBase: parseFloat(salaireBase) }),
    });
    const data = await res.json();
    if (!res.ok) return toast(data.erreur || "Erreur", "error");
    fermerModal();
    toast("Candidature approuvee et employe cree avec succes", "success");
    chargerCandidatures();
  } catch (err) {
    toast("Erreur serveur", "error");
  }
}

async function rejeterCandidature(id) {
  if (!confirm("Rejeter cette candidature ?")) return;
  try {
    const res = await fetch(`/api/auth/candidatures/${id}/rejeter`, {
      method: "PUT",
    });
    const data = await res.json();
    if (!res.ok) return toast(data.erreur || "Erreur", "error");
    toast("Candidature rejetee", "success");
    chargerCandidatures();
  } catch (e) {
    toast("Erreur", "error");
  }
}

// ============================================================
// MON PROFIL (changer mot de passe)
// ============================================================
function chargerMonProfil() {
  const area = document.getElementById("contentArea");
  area.innerHTML = `
    <div style="max-width:520px;margin:0 auto">
      <div style="background:var(--dark-2);border:1px solid var(--border);border-radius:16px;padding:22px;margin-bottom:18px">
        <div style="font-weight:800;color:#fff;font-size:18px;margin-bottom:6px">${currentUser.nom}</div>
        <div style="color:var(--text-muted)">${currentUser.email}</div>
      </div>

      <div style="background:var(--dark-2);border:1px solid var(--border);border-radius:16px;padding:22px">
        <h3 class="section-title" style="margin:0 0 12px"><i class="fas fa-key"></i> Changer mon mot de passe</h3>
        <form onsubmit="changerMotDePasse(event)">
          <div class="form-group"><label><i class="fas fa-lock"></i> Mot de passe actuel *</label><input type="password" id="ancienMdp" required></div>
          <div class="form-group"><label><i class="fas fa-lock"></i> Nouveau mot de passe *</label><input type="password" id="nouveauMdp" required minlength="6"></div>
          <div class="form-group"><label><i class="fas fa-lock"></i> Confirmation *</label><input type="password" id="confirmMdp" required minlength="6"></div>
          <button class="btn btn-accent" style="width:100%"><i class="fas fa-save"></i> Enregistrer</button>
        </form>
      </div>
    </div>
  `;
}

async function marquerNotifLue(id) {
  try {
    await fetch(`/api/bulletins/notifications/${id}/lu`, { method: "PUT" });
  } catch (e) {}
}

async function changerMotDePasse(e) {
  e.preventDefault();
  const ancienMdp = document.getElementById("ancienMdp").value;
  const nouveauMdp = document.getElementById("nouveauMdp").value;
  const confirmMdp = document.getElementById("confirmMdp").value;

  if (nouveauMdp !== confirmMdp)
    return toast("Les mots de passe ne correspondent pas", "error");

  try {
    const res = await fetch("/api/auth/changer-mdp", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: currentUser.email, ancienMdp, nouveauMdp }),
    });
    const data = await res.json();
    if (!res.ok) return toast(data.erreur || "Erreur", "error");
    toast("Mot de passe modifie", "success");
    document.getElementById("ancienMdp").value = "";
    document.getElementById("nouveauMdp").value = "";
    document.getElementById("confirmMdp").value = "";
  } catch (e) {
    toast("Erreur serveur", "error");
  }
}
