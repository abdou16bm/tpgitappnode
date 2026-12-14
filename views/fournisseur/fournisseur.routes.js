const express = require("express");
const router = express.Router();

const fournisseurs = [
  {
    id: 1,
    nom: "Atlas Distribution",
    contact: "Karim Benali",
    email: "contact@atlas-dist.example.com",
    telephone: "+213 21 55 01 10",
    ville: "Alger",
    actif: true
  },
  {
    id: 2,
    nom: "Maghreb Equipements",
    contact: "Amina Haddad",
    email: "ventes@maghreb-equip.example.com",
    telephone: "+213 31 44 02 20",
    ville: "Constantine",
    actif: true
  },
  {
    id: 3,
    nom: "Sahara Logistique",
    contact: "Yacine Mansouri",
    email: "info@sahara-logistique.example.com",
    telephone: "+213 29 33 03 30",
    ville: "Ouargla",
    actif: true
  },
  {
    id: 4,
    nom: "Oran Pieces & Services",
    contact: "Sofia Meziane",
    email: "support@oran-pieces.example.com",
    telephone: "+213 41 22 04 40",
    ville: "Oran",
    actif: false
  },
  {
    id: 5,
    nom: "Kabylie Agro Fournitures",
    contact: "Riad Cherifi",
    email: "commandes@kabylie-agro.example.com",
    telephone: "+213 34 11 05 50",
    ville: "Bejaia",
    actif: true
  }
];

router.get("/", (req, res) => {
  res.render("fournisseur/fournisseurs", { fournisseurs });
});

module.exports = router;