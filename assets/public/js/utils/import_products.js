const MEDICINES_DATA = [
  {
    "nom": "INDOCIDE 10X10 CAPS",
    "date_entree": "2024-09-26",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1800,
    "prix_vente": 2871,
    "marque": "BT"
  },
  {
    "nom": "CHLORAPHENERAMINE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-11-10",
    "prix_achat": 4511,
    "prix_vente": 899,
    "marque": "BT"
  },
  {
    "nom": "ANAFLAME 10X10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 45111,
    "prix_vente": 5511,
    "marque": "BT"
  },
  {
    "nom": "AMOXYCICLINE 250MG 10X10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-12",
    "prix_achat": 4511,
    "prix_vente": 6211,
    "marque": "BT"
  },
  {
    "nom": "DIAZEPA 10X10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1300,
    "prix_vente": 2399,
    "marque": "BT"
  },
  {
    "nom": "IBUPROFEN 10X10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2871,
    "prix_vente": 3711,
    "marque": "BT"
  },
  {
    "nom": "DICLOFENAC 10X10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 666,
    "prix_vente": 751,
    "marque": "BT"
  },
  {
    "nom": "PAPAVERINE 10X10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 3300,
    "prix_vente": 3899,
    "marque": "BT"
  },
  {
    "nom": "QUININE VR BT 100CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 3500,
    "prix_vente": 5500,
    "marque": "BT"
  },
  {
    "nom": "QUININE VR BT 1000CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 30000,
    "prix_vente": 37500,
    "marque": "BT"
  },
  {
    "nom": "ZENDEX BT 100CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 3000,
    "prix_vente": 6251,
    "marque": "BT"
  },
  {
    "nom": "ACTION BT 100CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 10400,
    "prix_vente": 13888,
    "marque": "BT"
  },
  {
    "nom": "LUAGRA SACHET 1BT 2PIECE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1498,
    "prix_vente": 1999,
    "marque": "BT"
  },
  {
    "nom": "TENSIOMETRE DIGITAL",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 30000,
    "prix_vente": 98888,
    "marque": "BT"
  },
  {
    "nom": "AMOXYCICLINE 500MG PL 10CAPS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 761,
    "prix_vente": 867,
    "marque": "PL"
  },
  {
    "nom": "ARTHEMETE INJ PL 6 AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1281,
    "prix_vente": 1389,
    "marque": "PL"
  },
  {
    "nom": "QUININE 250MG PL 10CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2289,
    "prix_vente": 2521,
    "marque": "PL"
  },
  {
    "nom": "VITAMINE BCX INJ PL 10 AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 891,
    "prix_vente": 1299,
    "marque": "PL"
  },
  {
    "nom": "SERINGUE 5ML 1PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 105,
    "prix_vente": 128,
    "marque": "PC"
  },
  {
    "nom": "SERINGUE 20ML 1PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 500,
    "prix_vente": 1671,
    "marque": "PC"
  },
  {
    "nom": "SERINGUE 10 ML 1PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 147,
    "prix_vente": 189,
    "marque": "PC"
  },
  {
    "nom": "SERINGUE 2ML 1PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 103,
    "prix_vente": 119,
    "marque": "PC"
  },
  {
    "nom": "DOXYCICLINE CAPS PL10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 418,
    "prix_vente": 789,
    "marque": "PL"
  },
  {
    "nom": "VITAMINE BCX 10X10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1200,
    "prix_vente": 1897,
    "marque": "BT"
  },
  {
    "nom": "QUININE 500MG PL 10CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2891,
    "prix_vente": 3871,
    "marque": "PL"
  },
  {
    "nom": "QUININE SUROP 1FL",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 4500,
    "prix_vente": 5500,
    "marque": "FL"
  },
  {
    "nom": "QUININE GOUTTE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1100,
    "prix_vente": 1899,
    "marque": "FL"
  },
  {
    "nom": "MULTIVITAMINE 10X10",
    "date_entree": "2024-09-26",
    "date_dexpiration": "2027-09-10",
    "prix_achat": 550,
    "prix_vente": 899,
    "marque": "BT"
  },
  {
    "nom": "QUININE 300MG PL 10CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2291,
    "prix_vente": 2589,
    "marque": "PL"
  },
  {
    "nom": "PROGESTERONE INJ PL 10AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1431,
    "prix_vente": 2211,
    "marque": "PL"
  },
  {
    "nom": "LUAGRA PL 2CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 579,
    "prix_vente": 689,
    "marque": "PL"
  },
  {
    "nom": "PARACETAMOLE SUROP 1FL",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1451,
    "prix_vente": 1678,
    "marque": "FL"
  },
  {
    "nom": "PAPAVERINE INJ PL 10AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2200,
    "prix_vente": 2789,
    "marque": "PL"
  },
  {
    "nom": "DEXAMETAZONE GOUTTE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 687,
    "prix_vente": 1299,
    "marque": "FL"
  },
  {
    "nom": "TEMPERINE INJ PL 5AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 8700,
    "prix_vente": 11999,
    "marque": "PL"
  },
  {
    "nom": "CHIMAR PL 10CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2000,
    "prix_vente": 3999,
    "marque": "PL"
  },
  {
    "nom": "PARACETAMOL INJ PL 5AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1541,
    "prix_vente": 1981,
    "marque": "PL"
  },
  {
    "nom": "TEMPERINE PL 4 CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1500,
    "prix_vente": 2258,
    "marque": "PL"
  },
  {
    "nom": "CARNE HEMOGLOBINE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2999,
    "prix_vente": 4998,
    "marque": "FL"
  },
  {
    "nom": "TRAMADOL INJ 1AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 500,
    "prix_vente": 899,
    "marque": "AMP"
  },
  {
    "nom": "TENSIOMETRE MANUEL",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 24000,
    "prix_vente": 30500,
    "marque": "PC"
  },
  {
    "nom": "CHIMAR INJ 1MP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2600,
    "prix_vente": 3879,
    "marque": "AMP"
  },
  {
    "nom": "GENTAMICINE INJ PL 10AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1511,
    "prix_vente": 1788,
    "marque": "PL"
  },
  {
    "nom": "VITAMINE B12 PL 10 AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 871,
    "prix_vente": 1099,
    "marque": "PL"
  },
  {
    "nom": "QUININE INJ PL 10AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3811,
    "prix_vente": 8971,
    "marque": "PL"
  },
  {
    "nom": "GENTAMISINE GOUTTE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 611,
    "prix_vente": 981,
    "marque": "FL"
  },
  {
    "nom": "DICLOFENAC INJ PL 10AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1432,
    "prix_vente": 1687,
    "marque": "PL"
  },
  {
    "nom": "NOCIGEL SACHET PC",
    "date_entree": "2024-09-26",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 899,
    "prix_vente": 1099,
    "marque": "PC"
  },
  {
    "nom": "IBUCAP 10X10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3511,
    "prix_vente": 3800,
    "marque": "BT"
  },
  {
    "nom": "CITRATE 250ML BT 5PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 16000,
    "prix_vente": 17899,
    "marque": "BT"
  },
  {
    "nom": "CITRATE 450ML BT 5PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 15000,
    "prix_vente": 17899,
    "marque": "BT"
  },
  {
    "nom": "VERMOX BT 25X6",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2766,
    "prix_vente": 3299,
    "marque": "BT"
  },
  {
    "nom": "TETRACICLINE 10X10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 4300,
    "prix_vente": 4896,
    "marque": "BT"
  },
  {
    "nom": "TANZOL SUROP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 876,
    "prix_vente": 1467,
    "marque": "BT"
  },
  {
    "nom": "ACIDI FOLIC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 561,
    "prix_vente": 899,
    "marque": "BT"
  },
  {
    "nom": "TRIBEX FORT INJ PL 10AMP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2655,
    "prix_vente": 2999,
    "marque": "BT"
  },
  {
    "nom": "TRIBEX FORT 10X3",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1455,
    "prix_vente": 1999,
    "marque": "BT"
  },
  {
    "nom": "COMPRESSE 40X40 BT 10PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2333,
    "prix_vente": 3211,
    "marque": "BT"
  },
  {
    "nom": "TERMOMETRE MERCURE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 4000,
    "prix_vente": 5999,
    "marque": "BT"
  },
  {
    "nom": "GANT VRAGUE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 5000,
    "prix_vente": 12000,
    "marque": "BT"
  },
  {
    "nom": "GANT NON STERILE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 7000,
    "prix_vente": 12000,
    "marque": "BT"
  },
  {
    "nom": "DEXAROSE 10X10",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1888,
    "prix_vente": 2899,
    "marque": "BT"
  },
  {
    "nom": "MIFUPEN BT 100CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 8888,
    "prix_vente": 12877,
    "marque": "BT"
  },
  {
    "nom": "BICARBONATE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 611,
    "prix_vente": 967,
    "marque": "BT"
  },
  {
    "nom": "AMIGYN BT 12CS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2500,
    "prix_vente": 4876,
    "marque": "BT"
  },
  {
    "nom": "PRUDANCE BT 144",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-12-10",
    "prix_achat": 5000,
    "prix_vente": 10899,
    "marque": "BT"
  },
  {
    "nom": "PREVENT BT DE 100CS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-09",
    "prix_achat": 40000,
    "prix_vente": 40000,
    "marque": "BT"
  },
  {
    "nom": "FAMICALD 10X10",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2026-10-11",
    "prix_achat": 5500,
    "prix_vente": 5500,
    "marque": "BT"
  },
  {
    "nom": "SUREMED TEST BT 50PC",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-11",
    "prix_achat": 7000,
    "prix_vente": 7000,
    "marque": "BT"
  },
  {
    "nom": "CONFON GOUTTE PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1011,
    "prix_vente": 1199,
    "marque": "PC"
  },
  {
    "nom": "COTON PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 7000,
    "prix_vente": 15222,
    "marque": "PC"
  },
  {
    "nom": "EAU DISTILE PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 171,
    "prix_vente": 199,
    "marque": "PC"
  },
  {
    "nom": "SONDE URINAIR N 16 PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2455,
    "prix_vente": 3999,
    "marque": "PC"
  },
  {
    "nom": "SAC COLECTER PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1500,
    "prix_vente": 4000,
    "marque": "PC"
  },
  {
    "nom": "CITRATE 450ML 1PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2877,
    "prix_vente": 3571,
    "marque": "PC"
  },
  {
    "nom": "CITRATE 250ML 1PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2881,
    "prix_vente": 3500,
    "marque": "PC"
  },
  {
    "nom": "SERUM GLUCOSE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 3511,
    "prix_vente": 3781,
    "marque": "BX"
  },
  {
    "nom": "SERUM PHISIO",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 3300,
    "prix_vente": 3731,
    "marque": "BX"
  },
  {
    "nom": "TETRA PL 10 CAPS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 431,
    "prix_vente": 478,
    "marque": "PL"
  },
  {
    "nom": "EAU DIGESTIVE SUROP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1451,
    "prix_vente": 1689,
    "marque": "FL"
  },
  {
    "nom": "VITR0N Z SUROP FL",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 5877,
    "prix_vente": 6871,
    "marque": "FL"
  },
  {
    "nom": "CEFTRIAXONE 1GM",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 699,
    "prix_vente": 767,
    "marque": "FL"
  },
  {
    "nom": "AMPICILINE 1GR",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 421,
    "prix_vente": 487,
    "marque": "FL"
  },
  {
    "nom": "SERUM RINGER",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3511,
    "prix_vente": 3891,
    "marque": "BX"
  },
  {
    "nom": "MAGENE PLUS GOUTTE",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 4500,
    "prix_vente": 6211,
    "marque": "FL"
  },
  {
    "nom": "HAEMBANK SUROP 200ML",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 8700,
    "prix_vente": 12777,
    "marque": "FL"
  },
  {
    "nom": "VERMOX SUROP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 786,
    "prix_vente": 1456,
    "marque": "FL"
  },
  {
    "nom": "AMLOR 5MG PL 10CAPS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 8766,
    "prix_vente": 10881,
    "marque": "PL"
  },
  {
    "nom": "ACT ADULT PL 6CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 200,
    "prix_vente": 988,
    "marque": "PL"
  },
  {
    "nom": "POVIDONE FL",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 4000,
    "prix_vente": 5432,
    "marque": "FL"
  },
  {
    "nom": "DR GOLD PL 4CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 233,
    "prix_vente": 340,
    "marque": "PL"
  },
  {
    "nom": "LIDOCAINE 2%",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1111,
    "prix_vente": 1451,
    "marque": "FL"
  },
  {
    "nom": "MEPROBAMATE PL 10CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 13211,
    "prix_vente": 1887,
    "marque": "PL"
  },
  {
    "nom": "AMOXYCICLINE SUROP FL",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 987,
    "prix_vente": 1299,
    "marque": "FL"
  },
  {
    "nom": "ZINC PL 10CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 200,
    "prix_vente": 576,
    "marque": "PL"
  },
  {
    "nom": "TRAMADOL PL 10CAPS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1211,
    "prix_vente": 1521,
    "marque": "PL"
  },
  {
    "nom": "DR MAISON PL 10CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 487,
    "prix_vente": 621,
    "marque": "PL"
  },
  {
    "nom": "DICLOFENAC SUPO",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1455,
    "prix_vente": 2099,
    "marque": "BT"
  },
  {
    "nom": "S.R.O",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 251,
    "prix_vente": 389,
    "marque": "PC"
  },
  {
    "nom": "DICLOMEX PL 10CS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-12-01",
    "prix_achat": 300,
    "prix_vente": 897,
    "marque": "PL"
  },
  {
    "nom": "ANTIFUNGALE TUBE",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2026-01-10",
    "prix_achat": 1000,
    "prix_vente": 1000,
    "marque": "PC"
  },
  {
    "nom": "SYLUMET FORT PL 6CS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-09",
    "prix_achat": 3000,
    "prix_vente": 3000,
    "marque": "PL"
  },
  {
    "nom": "POWAGRA BT 30PL",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-12-11",
    "prix_achat": 16000,
    "prix_vente": 16000,
    "marque": "BT"
  },
  {
    "nom": "PILL FEM PLUS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-11",
    "prix_achat": 4000,
    "prix_vente": 4000,
    "marque": "BT"
  },
  {
    "nom": "AZIMAP BT 20 PL",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2026-12-01",
    "prix_achat": 20000,
    "prix_vente": 20000,
    "marque": "BT"
  },
  {
    "nom": "HELICOBACTEUR BT 25PL",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-01",
    "prix_achat": 42000,
    "prix_vente": 42000,
    "marque": "BT"
  },
  {
    "nom": "TOP 100 BT 25 PL",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-09",
    "prix_achat": 35000,
    "prix_vente": 35000,
    "marque": "BT"
  },
  {
    "nom": "DICLOFENAC SUPO BT 10PC",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-10",
    "prix_achat": 1511,
    "prix_vente": 1999,
    "marque": "BT"
  },
  {
    "nom": "SUPER APETIT BT 10X2",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-11",
    "prix_achat": 451,
    "prix_vente": 591,
    "marque": "BT"
  },
  {
    "nom": "TANZOL BT 20CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-11-11",
    "prix_achat": 5800,
    "prix_vente": 6877,
    "marque": "BT"
  },
  {
    "nom": "CHLORAPHENERAMINE 10X10",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 671,
    "prix_vente": 899,
    "marque": "BT"
  },
  {
    "nom": "AMINOPHILINE 10X10",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1500,
    "prix_vente": 2291,
    "marque": "BT"
  },
  {
    "nom": "MECTIZAN BT",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-10-11",
    "prix_achat": 14000,
    "prix_vente": 20000,
    "marque": "BT"
  },
  {
    "nom": "INDOCIDE 10X10",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-10-12",
    "prix_achat": 1700,
    "prix_vente": 2877,
    "marque": "BT"
  },
  {
    "nom": "PARACETAMOL 10X10",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1400,
    "prix_vente": 1989,
    "marque": "BT"
  },
  {
    "nom": "VITAMINE 10X10 CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-10-10",
    "prix_achat": 1300,
    "prix_vente": 1898,
    "marque": "BT"
  },
  {
    "nom": "LC CLAV 1125 BT 2X8CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 14450,
    "prix_vente": 14450,
    "marque": "BT"
  },
  {
    "nom": "LC CLAV 562.5 BT 2X8CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-12-10",
    "prix_achat": 10115,
    "prix_vente": 10115,
    "marque": "BT"
  },
  {
    "nom": "MEDI DERME TUBE 1PC",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-11",
    "prix_achat": 1600,
    "prix_vente": 1600,
    "marque": "PC"
  },
  {
    "nom": "OXYN TUBE 3OG 1PC",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-11",
    "prix_achat": 1200,
    "prix_vente": 1200,
    "marque": "PC"
  },
  {
    "nom": "CHALEUR POUVOIR",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-01-11",
    "prix_achat": 1200,
    "prix_vente": 1200,
    "marque": "PC"
  },
  {
    "nom": "VITAMINE C PL 10AMP",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 4300,
    "prix_vente": 4981,
    "marque": "PL"
  },
  {
    "nom": "VITAMINE B1 10X10",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1300,
    "prix_vente": 2399,
    "marque": "BT"
  },
  {
    "nom": "SERUM RINGER PC",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-10",
    "prix_achat": 3700,
    "prix_vente": 3899,
    "marque": "BX"
  },
  {
    "nom": "TROUSSE PERF PC",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2026-10-10",
    "prix_achat": 331,
    "prix_vente": 478,
    "marque": "PC"
  },
  {
    "nom": "POMADE ANTIGAL PC",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 899,
    "prix_vente": 1299,
    "marque": "PC"
  },
  {
    "nom": "BAUME DE NERD PC",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-10-11",
    "prix_achat": 2300,
    "prix_vente": 3488,
    "marque": "PC"
  },
  {
    "nom": "KETAZOL TUBE PC",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 899,
    "prix_vente": 1099,
    "marque": "PC"
  },
  {
    "nom": "AT 120MG PC",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-12",
    "prix_achat": 3500,
    "prix_vente": 5111,
    "marque": "PC"
  },
  {
    "nom": "MIVOLIS EFF 1PC",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 4000,
    "prix_vente": 4000,
    "marque": "PC"
  },
  {
    "nom": "RELIEF PL 10CS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-01-03",
    "prix_achat": 451,
    "prix_vente": 576,
    "marque": "PL"
  },
  {
    "nom": "DEXAMETAZONE INJ PL 10AMP",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-12-11",
    "prix_achat": 871,
    "prix_vente": 1398,
    "marque": "PL"
  },
  {
    "nom": "PENIV PL 10CS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 681,
    "prix_vente": 831,
    "marque": "PL"
  },
  {
    "nom": "PPF FLACON",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-10",
    "prix_achat": 876,
    "prix_vente": 987,
    "marque": "FL"
  },
  {
    "nom": "CLOXACICLINE 1GR 1FL",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-01-10",
    "prix_achat": 677,
    "prix_vente": 1411,
    "marque": "FL"
  },
  {
    "nom": "SPASFON INJ 1AMP",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-10",
    "prix_achat": 2500,
    "prix_vente": 3111,
    "marque": "AMP"
  },
  {
    "nom": "IBUCAP FORT PL 10CAPS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 511,
    "prix_vente": 687,
    "marque": "PL"
  },
  {
    "nom": "DOXYCICLINE PL 10CAPS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-10",
    "prix_achat": 451,
    "prix_vente": 698,
    "marque": "PL"
  },
  {
    "nom": "S.R.O SACHET 1PC",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 250,
    "prix_vente": 389,
    "marque": "PC"
  },
  {
    "nom": "CEFIXIM 200MG PL10CS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-10",
    "prix_achat": 2300,
    "prix_vente": 2681,
    "marque": "PL"
  },
  {
    "nom": "VITAMINE B12 1NJ PL1AMP",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-10",
    "prix_achat": 811,
    "prix_vente": 1211,
    "marque": "PL"
  },
  {
    "nom": "VITAMINE B1 PL 10AMP",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 811,
    "prix_vente": 1211,
    "marque": "PL"
  },
  {
    "nom": "AMOXYCICLINE 500MG 1PL 10CAPS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2026-10-10",
    "prix_achat": 721,
    "prix_vente": 861,
    "marque": "PL"
  },
  {
    "nom": "GRISEVIN PL 1OCS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1299,
    "prix_vente": 1981,
    "marque": "PL"
  },
  {
    "nom": "PROGESTERONE INJ PL10AMP",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-11-12",
    "prix_achat": 1300,
    "prix_vente": 2211,
    "marque": "PL"
  },
  {
    "nom": "VITAMINE C PL 10CS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-10",
    "prix_achat": 451,
    "prix_vente": 671,
    "marque": "PL"
  },
  {
    "nom": "ZEBU PL 10CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-10-10",
    "prix_achat": 781,
    "prix_vente": 989,
    "marque": "PL"
  },
  {
    "nom": "DIAZEPAN INJ PL 10AMP",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7111,
    "prix_vente": 10500,
    "marque": "PL"
  },
  {
    "nom": "HYDROCORTIZONE 1FL",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 711,
    "prix_vente": 978,
    "marque": "FL"
  },
  {
    "nom": "ERYTRO SUROP FL",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1451,
    "prix_vente": 1711,
    "marque": "FL"
  },
  {
    "nom": "PROMETAZINE SUROP FL",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1451,
    "prix_vente": 1711,
    "marque": "FL"
  },
  {
    "nom": "CLOXACICLINE 500MG PL 10CAPS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1211,
    "prix_vente": 1488,
    "marque": "PL"
  },
  {
    "nom": "ERYTROMICINE 500MG PL 10CS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1200,
    "prix_vente": 1511,
    "marque": "PL"
  },
  {
    "nom": "CEFUNAT 100 PL 10CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-12-10",
    "prix_achat": 4046,
    "prix_vente": 4046,
    "marque": "BT"
  },
  {
    "nom": "CEFUNAT 200 PL 10CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 5491,
    "prix_vente": 5491,
    "marque": "BT"
  },
  {
    "nom": "CEFUNAT 400 PL 10CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 8381,
    "prix_vente": 8381,
    "marque": "BT"
  },
  {
    "nom": "LEOCON 500 PL 10CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 6936,
    "prix_vente": 6936,
    "marque": "BT"
  },
  {
    "nom": "LEOCON 750 PL 10CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 10982,
    "prix_vente": 10982,
    "marque": "BT"
  },
  {
    "nom": "NEW ZITA 500 PL 5CS",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7225,
    "prix_vente": 7225,
    "marque": "BT"
  },
  {
    "nom": "NEW ZITA SUSP",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-12-29",
    "prix_achat": 7225,
    "prix_vente": 7225,
    "marque": "BT"
  },
  {
    "nom": "CONTHER 20/120 BT 6CS",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2027-10-22",
    "prix_achat": 4624,
    "prix_vente": 4624,
    "marque": "BT"
  },
  {
    "nom": "CONTHER 80/480 BT 6CS",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2027-10-22",
    "prix_achat": 7514,
    "prix_vente": 7514,
    "marque": "BT"
  },
  {
    "nom": "PANTOCON 40MG BT 30CS",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2027-10-22",
    "prix_achat": 10982,
    "prix_vente": 10982,
    "marque": "BT"
  },
  {
    "nom": "ACP PLUS PL 10CS",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2027-10-22",
    "prix_achat": 5202,
    "prix_vente": 5202,
    "marque": "BT"
  },
  {
    "nom": "DAKIN VR BT/100CES",
    "date_entree": "2024-10-06",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 4511,
    "prix_vente": 6511,
    "marque": "BT"
  },
  {
    "nom": "METRONIDAZOLE 10X10",
    "date_entree": "2024-10-06",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1987,
    "prix_vente": 2199,
    "marque": "BT"
  },
  {
    "nom": "SPARDRA TROUE RL",
    "date_entree": "2024-10-06",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 13888,
    "prix_vente": 14888,
    "marque": "BT"
  },
  {
    "nom": "VITAMINE K3 INJ PL 10AMP",
    "date_entree": "2024-10-07",
    "date_dexpiration": "2027-10-07",
    "prix_achat": 1500,
    "prix_vente": 2211,
    "marque": "PL"
  },
  {
    "nom": "PERMANGANATE BT/1OOCSE VR",
    "date_entree": "2024-10-07",
    "date_dexpiration": "2027-10-07",
    "prix_achat": 7000,
    "prix_vente": 10995,
    "marque": "BT"
  },
  {
    "nom": "INDOSIDE SUPO BT/10PC",
    "date_entree": "2024-10-07",
    "date_dexpiration": "2027-10-07",
    "prix_achat": 1511,
    "prix_vente": 1876,
    "marque": "BT"
  },
  {
    "nom": "CAF PL 10CAPS",
    "date_entree": "2024-10-07",
    "date_dexpiration": "2027-10-07",
    "prix_achat": 671,
    "prix_vente": 899,
    "marque": "PL"
  },
  {
    "nom": "VITAMINE B6 10X10",
    "date_entree": "2024-10-07",
    "date_dexpiration": "2027-10-07",
    "prix_achat": 1220,
    "prix_vente": 1897,
    "marque": "BT"
  },
  {
    "nom": "CAF GOUTTE",
    "date_entree": "2024-10-07",
    "date_dexpiration": "2027-10-07",
    "prix_achat": 511,
    "prix_vente": 899,
    "marque": "FL"
  },
  {
    "nom": "SUPOMEX BT/2PL",
    "date_entree": "2024-10-07",
    "date_dexpiration": "2027-10-07",
    "prix_achat": 451,
    "prix_vente": 578,
    "marque": "PL"
  },
  {
    "nom": "AT 60 FL",
    "date_entree": "2024-10-07",
    "date_dexpiration": "2027-10-07",
    "prix_achat": 1500,
    "prix_vente": 2711,
    "marque": "FL"
  },
  {
    "nom": "AT 30 FL",
    "date_entree": "2024-10-07",
    "date_dexpiration": "2027-10-07",
    "prix_achat": 1500,
    "prix_vente": 2871,
    "marque": "FL"
  },
  {
    "nom": "CIPROFLOXACIN 1PL 10CS",
    "date_entree": "2024-10-08",
    "date_dexpiration": "2027-10-08",
    "prix_achat": 671,
    "prix_vente": 789,
    "marque": "PL"
  },
  {
    "nom": "CIPROFLOXACIN INF FL",
    "date_entree": "2024-10-08",
    "date_dexpiration": "2027-10-08",
    "prix_achat": 1211,
    "prix_vente": 1398,
    "marque": "FL"
  },
  {
    "nom": "METRONIDAZOLE INF FL",
    "date_entree": "2024-10-08",
    "date_dexpiration": "2027-10-08",
    "prix_achat": 1211,
    "prix_vente": 1398,
    "marque": "FL"
  },
  {
    "nom": "SOCOMOL PL 10CES",
    "date_entree": "2024-10-08",
    "date_dexpiration": "2027-10-08",
    "prix_achat": 876,
    "prix_vente": 1143,
    "marque": "PL"
  },
  {
    "nom": "EXTANCILINE FL",
    "date_entree": "2024-10-08",
    "date_dexpiration": "2027-10-08",
    "prix_achat": 651,
    "prix_vente": 987,
    "marque": "FL"
  },
  {
    "nom": "CEFAM PL 10 CAPS",
    "date_entree": "2024-10-08",
    "date_dexpiration": "2027-10-08",
    "prix_achat": 4500,
    "prix_vente": 5000,
    "marque": "PL"
  },
  {
    "nom": "ERGOMETRINE PL 10AMP",
    "date_entree": "2024-10-08",
    "date_dexpiration": "2027-10-08",
    "prix_achat": 5000,
    "prix_vente": 7861,
    "marque": "PL"
  },
  {
    "nom": "BANDE LASTIC PC",
    "date_entree": "2024-10-08",
    "date_dexpiration": "2027-10-08",
    "prix_achat": 500,
    "prix_vente": 831,
    "marque": "PC"
  },
  {
    "nom": "STUMILEX 1X10 PL10CES",
    "date_entree": "2024-10-08",
    "date_dexpiration": "2027-10-08",
    "prix_achat": 5000,
    "prix_vente": 6712,
    "marque": "PL"
  },
  {
    "nom": "POMADE VITAGO PC",
    "date_entree": "2024-10-09",
    "date_dexpiration": "2027-10-09",
    "prix_achat": 876,
    "prix_vente": 1099,
    "marque": "PC"
  },
  {
    "nom": "ALCOL 60 ML FL",
    "date_entree": "2024-10-09",
    "date_dexpiration": "2027-10-09",
    "prix_achat": 876,
    "prix_vente": 1387,
    "marque": "FL"
  },
  {
    "nom": "DICLOFENAC TUBE PC",
    "date_entree": "2024-10-09",
    "date_dexpiration": "2027-10-09",
    "prix_achat": 876,
    "prix_vente": 1478,
    "marque": "PC"
  },
  {
    "nom": "CATHETER G24 PC",
    "date_entree": "2024-10-06",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 251,
    "prix_vente": 315,
    "marque": "PC"
  },
  {
    "nom": "ASTIR 240MG INJ",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2027-10-22",
    "prix_achat": 13872,
    "prix_vente": 13872,
    "marque": "FL"
  },
  {
    "nom": "ASTIR 180 MG INJ",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2027-10-22",
    "prix_achat": 10982,
    "prix_vente": 10982,
    "marque": "FL"
  },
  {
    "nom": "ASTIR 60 MG INJ",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 5346,
    "prix_vente": 5346,
    "marque": "FL"
  },
  {
    "nom": "ASTIR 30 MG",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3612,
    "prix_vente": 3612,
    "marque": "FL"
  },
  {
    "nom": "CONCEF FORT INJ",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 4913,
    "prix_vente": 4913,
    "marque": "FL"
  },
  {
    "nom": "CONCEF 1GM INJ",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3179,
    "prix_vente": 3179,
    "marque": "FL"
  },
  {
    "nom": "Cefatax",
    "date_entree": "2024-10-06",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 571,
    "prix_vente": 761,
    "marque": "FL"
  },
  {
    "nom": "CONCEF PLUS INJ",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 6502,
    "prix_vente": 6502,
    "marque": "FL"
  },
  {
    "nom": "VOLGESIC PLUS creme",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2167,
    "prix_vente": 2167,
    "marque": "PC"
  },
  {
    "nom": "OMESCOT 40 MG INJ 1FL",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2312,
    "prix_vente": 2312,
    "marque": "FL"
  },
  {
    "nom": "ACICURE SUSPENSION SUSP",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 6502,
    "prix_vente": 6502,
    "marque": "FL"
  },
  {
    "nom": "TONE ON PLUS",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7947,
    "prix_vente": 7947,
    "marque": "FL"
  },
  {
    "nom": "ASTIR 120 MG INJ",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 8381,
    "prix_vente": 8381,
    "marque": "FL"
  },
  {
    "nom": "PANTOCON 40MG INJ 1FL",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3468,
    "prix_vente": 3468,
    "marque": "FL"
  },
  {
    "nom": "LC CLAV 562.5 SUSP",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 10115,
    "prix_vente": 10115,
    "marque": "FL"
  },
  {
    "nom": "ASTIR 150 MG INJ",
    "date_entree": "2024-10-05",
    "date_dexpiration": "2027-10-22",
    "prix_achat": 9392,
    "prix_vente": 9392,
    "marque": "FL"
  },
  {
    "nom": "SUPER APETIT SUROP",
    "date_entree": "2024-10-09",
    "date_dexpiration": "2027-10-09",
    "prix_achat": 1700,
    "prix_vente": 3700,
    "marque": "FL"
  },
  {
    "nom": "KAPTOLE SUSP",
    "date_entree": "2024-10-09",
    "date_dexpiration": "2027-10-09",
    "prix_achat": 2677,
    "prix_vente": 4289,
    "marque": "FL"
  },
  {
    "nom": "HEMOFORCE 200 ML FL",
    "date_entree": "2024-10-10",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 6000,
    "prix_vente": 9211,
    "marque": "FL"
  },
  {
    "nom": "KANAMISINE FL",
    "date_entree": "2024-10-10",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 587,
    "prix_vente": 897,
    "marque": "FL"
  },
  {
    "nom": "CIMETEDINE INJ PL 10AMP",
    "date_entree": "2024-10-10",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1999,
    "prix_vente": 3500,
    "marque": "PL"
  },
  {
    "nom": "TETRA TUBE PC",
    "date_entree": "2024-10-10",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 500,
    "prix_vente": 890,
    "marque": "PC"
  },
  {
    "nom": "OMEPRAZOL PL 10CAPS",
    "date_entree": "2024-10-10",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 351,
    "prix_vente": 587,
    "marque": "PL"
  },
  {
    "nom": "CATHETER G22 PC",
    "date_entree": "2024-10-11",
    "date_dexpiration": "2027-06-17",
    "prix_achat": 250,
    "prix_vente": 315,
    "marque": "PC"
  },
  {
    "nom": "SERUM MIXTE BX",
    "date_entree": "2024-10-11",
    "date_dexpiration": "2027-10-20",
    "prix_achat": 3200,
    "prix_vente": 3600,
    "marque": "BX"
  },
  {
    "nom": "DOLARIN 10X10",
    "date_entree": "2024-10-11",
    "date_dexpiration": "2027-12-10",
    "prix_achat": 1900,
    "prix_vente": 2200,
    "marque": "BT"
  },
  {
    "nom": "OXYTOCIN PL 10 AMP",
    "date_entree": "2024-10-11",
    "date_dexpiration": "2028-12-10",
    "prix_achat": 1800,
    "prix_vente": 3000,
    "marque": "PL"
  },
  {
    "nom": "GLUBENE M PL 30CES",
    "date_entree": "2024-10-11",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 4500,
    "prix_vente": 5000,
    "marque": "PL"
  },
  {
    "nom": "CAPTOPRIL PL 10CES",
    "date_entree": "2024-10-11",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 250,
    "prix_vente": 766,
    "marque": "PL"
  },
  {
    "nom": "KENACOR 40 FL",
    "date_entree": "2024-10-11",
    "date_dexpiration": "2028-11-11",
    "prix_achat": 10000,
    "prix_vente": 15000,
    "marque": "FL"
  },
  {
    "nom": "SILK N°2/0 PC",
    "date_entree": "2024-10-11",
    "date_dexpiration": "2028-11-12",
    "prix_achat": 700,
    "prix_vente": 1250,
    "marque": "PC"
  },
  {
    "nom": "KETAZOL PL 10CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1411,
    "prix_vente": 1981,
    "marque": "PL"
  },
  {
    "nom": "TROUSSE TRANSF PC",
    "date_entree": "2024-10-14",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 711,
    "prix_vente": 899,
    "marque": "PC"
  },
  {
    "nom": "TRAMADOL PL 10 CAPS",
    "date_entree": "2024-09-26",
    "date_dexpiration": "2027-10-12",
    "prix_achat": 1411,
    "prix_vente": 1688,
    "marque": "PL"
  },
  {
    "nom": "BANDE CAMBRIC",
    "date_entree": "2024-10-14",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1200,
    "prix_vente": 2988,
    "marque": "PC"
  },
  {
    "nom": "PATOUX PL 8CS",
    "date_entree": "2024-10-11",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 576,
    "prix_vente": 687,
    "marque": "PL"
  },
  {
    "nom": "AMIDOL BT 10X25",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 4500,
    "prix_vente": 5200,
    "marque": "BT"
  },
  {
    "nom": "METRONIDAZOLE SUROP",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1451,
    "prix_vente": 1698,
    "marque": "PC"
  },
  {
    "nom": "DEXTRSE G50 PC",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1300,
    "prix_vente": 1871,
    "marque": "PC"
  },
  {
    "nom": "METOCLOPRAMIDE PL 10AMP",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1888,
    "prix_vente": 2211,
    "marque": "PL"
  },
  {
    "nom": "GASTROMEX SUROP",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1888,
    "prix_vente": 3897,
    "marque": "FL"
  },
  {
    "nom": "VICRIL N 2/0",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1699,
    "prix_vente": 2431,
    "marque": "PC"
  },
  {
    "nom": "PENIKAL PL 10CAPS",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 764,
    "prix_vente": 899,
    "marque": "PL"
  },
  {
    "nom": "DEXAMETAZONE 10X10",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 500,
    "prix_vente": 850,
    "marque": "BT"
  },
  {
    "nom": "PRODNIZOLONE 10X10",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 500,
    "prix_vente": 1800,
    "marque": "BT"
  },
  {
    "nom": "BUSCOPAN INJ PL 10AMP",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2211,
    "prix_vente": 2711,
    "marque": "PL"
  },
  {
    "nom": "COTRIMOXAZOL 10X10",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3233,
    "prix_vente": 3899,
    "marque": "BT"
  },
  {
    "nom": "FUROSEMIDE INJ PL 10AMP",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 671,
    "prix_vente": 1232,
    "marque": "PL"
  },
  {
    "nom": "ATROPINE INJ PL 10AMP",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1300,
    "prix_vente": 1998,
    "marque": "PL"
  },
  {
    "nom": "DAVIDRA PL 2CES",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 521,
    "prix_vente": 698,
    "marque": "PL"
  },
  {
    "nom": "CITRATE 250 ML PC",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 2900,
    "prix_vente": 3488,
    "marque": "PC"
  },
  {
    "nom": "TEST GROSSE PC",
    "date_entree": "2024-10-06",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 171,
    "prix_vente": 229,
    "marque": "PC"
  },
  {
    "nom": "GANT STERILE 1PC",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 761,
    "prix_vente": 876,
    "marque": "PC"
  },
  {
    "nom": "BUSACODIL 10X10",
    "date_entree": "2024-10-14",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1888,
    "prix_vente": 2722,
    "marque": "BT"
  },
  {
    "nom": "HEMOGLOBINE SUROP",
    "date_entree": "2024-10-14",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1888,
    "prix_vente": 3888,
    "marque": "FL"
  },
  {
    "nom": "ALEZ PREV PL 1CES",
    "date_entree": "2024-10-14",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 500,
    "prix_vente": 899,
    "marque": "PL"
  },
  {
    "nom": "ANTI ACIDE 10X10",
    "date_entree": "2024-10-14",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1800,
    "prix_vente": 3899,
    "marque": "BT"
  },
  {
    "nom": "SHALDEX GOUTTE FL",
    "date_entree": "2024-10-14",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 2800,
    "prix_vente": 3388,
    "marque": "FL"
  },
  {
    "nom": "MALADOX PL 3CES",
    "date_entree": "2024-10-14",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 500,
    "prix_vente": 789,
    "marque": "PL"
  },
  {
    "nom": "CANDATE PL 10CES",
    "date_entree": "2024-10-15",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2000,
    "prix_vente": 4211,
    "marque": "PL"
  },
  {
    "nom": "CALME PL 10CES",
    "date_entree": "2024-10-15",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2000,
    "prix_vente": 3870,
    "marque": "PL"
  },
  {
    "nom": "LAROXYL PL 10CES",
    "date_entree": "2024-10-15",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2000,
    "prix_vente": 3799,
    "marque": "PL"
  },
  {
    "nom": "DEPAMAG 200MG PL 10CES",
    "date_entree": "2024-10-15",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2000,
    "prix_vente": 3980,
    "marque": "PL"
  },
  {
    "nom": "HELERIDOL ALDOL PL 10CES",
    "date_entree": "2024-10-15",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2000,
    "prix_vente": 3877,
    "marque": "PL"
  },
  {
    "nom": "CHLORPROMAZINE PL 10CES",
    "date_entree": "2024-10-15",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3000,
    "prix_vente": 5233,
    "marque": "PL"
  },
  {
    "nom": "TEGRETOL PL 10CES",
    "date_entree": "2024-10-15",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3000,
    "prix_vente": 3689,
    "marque": "PL"
  },
  {
    "nom": "RISPERIDAL 2MG PL 10CES",
    "date_entree": "2024-10-15",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3000,
    "prix_vente": 3897,
    "marque": "PL"
  },
  {
    "nom": "S.A.T 1AMP",
    "date_entree": "2024-10-12",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 899,
    "prix_vente": 1871,
    "marque": "AMP"
  },
  {
    "nom": "PROMETAZINE 10X10",
    "date_entree": "2024-10-15",
    "date_dexpiration": "2028-12-11",
    "prix_achat": 1300,
    "prix_vente": 2211,
    "marque": "BT"
  },
  {
    "nom": "POMADE CAMPHRE PC",
    "date_entree": "2024-10-16",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 899,
    "prix_vente": 1299,
    "marque": "PC"
  },
  {
    "nom": "LOPRADE BT 25X6",
    "date_entree": "2024-10-16",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2500,
    "prix_vente": 3299,
    "marque": "BT"
  },
  {
    "nom": "CO ARTHEM PL 12CS",
    "date_entree": "2024-10-17",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1000,
    "prix_vente": 1489,
    "marque": "PL"
  },
  {
    "nom": "SPARDRA 2.5 CM PC",
    "date_entree": "2024-10-17",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 987,
    "prix_vente": 1188,
    "marque": "PL"
  },
  {
    "nom": "FUROSEMIDE 10X10",
    "date_entree": "2024-10-17",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1400,
    "prix_vente": 2788,
    "marque": "BT"
  },
  {
    "nom": "PRODNIZOLONE. 10X10",
    "date_entree": "2024-10-17",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1453,
    "prix_vente": 1877,
    "marque": "BT"
  },
  {
    "nom": "PREDNIZOLONE 10X10",
    "date_entree": "2024-10-17",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1453,
    "prix_vente": 1877,
    "marque": "BT"
  },
  {
    "nom": "ASPIRINE 10X10",
    "date_entree": "2024-10-17",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1988,
    "prix_vente": 2271,
    "marque": "BT"
  },
  {
    "nom": "ERYTROMICINE 250MG PL 10CS",
    "date_entree": "2024-10-17",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 671,
    "prix_vente": 862,
    "marque": "PL"
  },
  {
    "nom": "VITAMINE B6 INJ PL 10AMP",
    "date_entree": "2024-10-18",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 789,
    "prix_vente": 1221,
    "marque": "PL"
  },
  {
    "nom": "POLYGEL SUROP FL",
    "date_entree": "2024-10-18",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 2400,
    "prix_vente": 3899,
    "marque": "FL"
  },
  {
    "nom": "EPICRANIER G 21",
    "date_entree": "2024-10-20",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 151,
    "prix_vente": 221,
    "marque": "PC"
  },
  {
    "nom": "C 4 BT 2X10",
    "date_entree": "2024-10-20",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 476,
    "prix_vente": 577,
    "marque": "BT"
  },
  {
    "nom": "GOGYNAX OVULE PL 6CES",
    "date_entree": "2024-10-21",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2000,
    "prix_vente": 2798,
    "marque": "PL"
  },
  {
    "nom": "PREVENT BT 200CES",
    "date_entree": "2024-10-21",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 40000,
    "prix_vente": 80000,
    "marque": "BT"
  },
  {
    "nom": "MISO SURE",
    "date_entree": "2024-10-21",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 40000,
    "prix_vente": 48000,
    "marque": "BT"
  },
  {
    "nom": "KETAMINE FL",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2400,
    "prix_vente": 3888,
    "marque": "FL"
  },
  {
    "nom": "SILK N°1 PC",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 600,
    "prix_vente": 1241,
    "marque": "PC"
  },
  {
    "nom": "SILK N°2 PC",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 600,
    "prix_vente": 1241,
    "marque": "PC"
  },
  {
    "nom": "BANDE LASTIC 10CM PC",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 650,
    "prix_vente": 891,
    "marque": "PC"
  },
  {
    "nom": "DEPO PROVERA FL",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1200,
    "prix_vente": 2499,
    "marque": "FL"
  },
  {
    "nom": "GOLD GRIP PL 4CES",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 245,
    "prix_vente": 348,
    "marque": "PL"
  },
  {
    "nom": "CITOTEC PL 4CES",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 500,
    "prix_vente": 1621,
    "marque": "PL"
  },
  {
    "nom": "VITAMINE BCX SUROP FL",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1459,
    "prix_vente": 1689,
    "marque": "FL"
  },
  {
    "nom": "VICRIL N 3/0 PC",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1459,
    "prix_vente": 2399,
    "marque": "PC"
  },
  {
    "nom": "VICRIL N 1 PC",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1459,
    "prix_vente": 2389,
    "marque": "PC"
  },
  {
    "nom": "VICRIL N 2 PC",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1459,
    "prix_vente": 2388,
    "marque": "PC"
  },
  {
    "nom": "SILK N°3/0 PC",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 891,
    "prix_vente": 1245,
    "marque": "PC"
  },
  {
    "nom": "SPASFON CES PL 10CES",
    "date_entree": "2024-10-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3888,
    "prix_vente": 5411,
    "marque": "PL"
  },
  {
    "nom": "VIX LEOPARD",
    "date_entree": "2024-10-26",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 877,
    "prix_vente": 1299,
    "marque": "PC"
  },
  {
    "nom": "MULTIVITAMINE SUROP",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1451,
    "prix_vente": 1691,
    "marque": "FL"
  },
  {
    "nom": "PAIN RELIEF TUBE 1PC",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2028-10-11",
    "prix_achat": 1200,
    "prix_vente": 1200,
    "marque": "PC"
  },
  {
    "nom": "CIMETEDINE PL 10CS",
    "date_entree": "2024-10-02",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 1011,
    "prix_vente": 1299,
    "marque": "PL"
  },
  {
    "nom": "VITR0N Z CS PL 10CS",
    "date_entree": "2024-09-27",
    "date_dexpiration": "2027-10-10",
    "prix_achat": 2411,
    "prix_vente": 4711,
    "marque": "PL"
  },
  {
    "nom": "CO ARTHEM PL 6 CES ENFANT",
    "date_entree": "2024-10-26",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1000,
    "prix_vente": 1499,
    "marque": "PL"
  },
  {
    "nom": "CO ARTHEM PL 18CS",
    "date_entree": "2024-10-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1399,
    "prix_vente": 1899,
    "marque": "PL"
  },
  {
    "nom": "BANDE PLATRE 10CM",
    "date_entree": "2024-10-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1500,
    "prix_vente": 4500,
    "marque": "PC"
  },
  {
    "nom": "BANDE PLATRE 15CM",
    "date_entree": "2024-10-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1500,
    "prix_vente": 6000,
    "marque": "PC"
  },
  {
    "nom": "BANDE PLATRE 20CM",
    "date_entree": "2024-10-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1500,
    "prix_vente": 6500,
    "marque": "PC"
  },
  {
    "nom": "PARA SUROP",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1450,
    "prix_vente": 1611,
    "marque": "FL"
  },
  {
    "nom": "BUSCOPAN PL 10CES",
    "date_entree": "2024-10-29",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 300,
    "prix_vente": 656,
    "marque": "PL"
  },
  {
    "nom": "CONCEF T 1.125 MG INJ",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7225,
    "prix_vente": 7225,
    "marque": "FL"
  },
  {
    "nom": "COTRIMOXAZOL SUROP",
    "date_entree": "2024-10-29",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1451,
    "prix_vente": 1598,
    "marque": "FL"
  },
  {
    "nom": "DIGESTE SACHET 1PC",
    "date_entree": "2024-10-30",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 500,
    "prix_vente": 831,
    "marque": "PC"
  },
  {
    "nom": "LC CLAV 281.5 SUSP",
    "date_entree": "2024-10-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7225,
    "prix_vente": 7225,
    "marque": "FL"
  },
  {
    "nom": "LEOPARD TUBE",
    "date_entree": "2024-10-26",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 1899,
    "prix_vente": 2988,
    "marque": "PC"
  },
  {
    "nom": "FER FOL 10X10",
    "date_entree": "2024-10-30",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1500,
    "prix_vente": 2588,
    "marque": "BT"
  },
  {
    "nom": "SHALCIP TM PL 10CES",
    "date_entree": "2024-10-30",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 851,
    "prix_vente": 1059,
    "marque": "PL"
  },
  {
    "nom": "SHALCIP TZ PL 10CES",
    "date_entree": "2024-10-30",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 1891,
    "prix_vente": 2189,
    "marque": "PL"
  },
  {
    "nom": "NORMEGYL PL 10CES",
    "date_entree": "2024-11-01",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2999,
    "prix_vente": 3871,
    "marque": "PL"
  },
  {
    "nom": "CO ARTHEM PL 24 CS",
    "date_entree": "2024-10-11",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2400,
    "prix_vente": 2211,
    "marque": "PL"
  },
  {
    "nom": "NORMEGYL PL SUROP",
    "date_entree": "2024-11-01",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2999,
    "prix_vente": 3871,
    "marque": "FL"
  },
  {
    "nom": "CALCIUM INJ PL 10 AMP",
    "date_entree": "2024-11-02",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2500,
    "prix_vente": 4877,
    "marque": "PL"
  },
  {
    "nom": "VITAGO POMADE",
    "date_entree": "2024-11-02",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 500,
    "prix_vente": 999,
    "marque": "PC"
  },
  {
    "nom": "CEFIXIM 400MG PL10CS",
    "date_entree": "2024-11-04",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 6700,
    "prix_vente": 9788,
    "marque": "PL"
  },
  {
    "nom": "NEGRAM PL 10CES",
    "date_entree": "2024-11-04",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2400,
    "prix_vente": 3211,
    "marque": "PL"
  },
  {
    "nom": "DIGESTE SUROP FL",
    "date_entree": "2024-11-04",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 5000,
    "prix_vente": 9891,
    "marque": "FL"
  },
  {
    "nom": "BUSTOURI PC",
    "date_entree": "2024-11-04",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 200,
    "prix_vente": 300,
    "marque": "PC"
  },
  {
    "nom": "GROUPEGE KIT",
    "date_entree": "2024-11-04",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 35000,
    "prix_vente": 60000,
    "marque": "PC"
  },
  {
    "nom": "CISEAU PC",
    "date_entree": "2024-11-06",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 8500,
    "prix_vente": 15000,
    "marque": "PC"
  },
  {
    "nom": "MICOFLEX SUROP FL",
    "date_entree": "2024-11-07",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1900,
    "prix_vente": 4500,
    "marque": "FL"
  },
  {
    "nom": "CLARINE GOUTTE",
    "date_entree": "2024-11-07",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 1200,
    "prix_vente": 2199,
    "marque": "FL"
  },
  {
    "nom": "CLARINE GOUTTE ADULT",
    "date_entree": "2024-11-07",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 1200,
    "prix_vente": 2211,
    "marque": "FL"
  },
  {
    "nom": "NYSTANTINE SUROP",
    "date_entree": "2024-11-09",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1400,
    "prix_vente": 2671,
    "marque": "FL"
  },
  {
    "nom": "NYSTANTINE OVULE",
    "date_entree": "2024-11-09",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 1400,
    "prix_vente": 2341,
    "marque": "PL"
  },
  {
    "nom": "AMOXYCICLINE 1GM",
    "date_entree": "2024-11-11",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 490,
    "prix_vente": 771,
    "marque": "FL"
  },
  {
    "nom": "INALE PC",
    "date_entree": "2024-11-11",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 761,
    "prix_vente": 899,
    "marque": "PC"
  },
  {
    "nom": "KANDTE PL 10CES",
    "date_entree": "2024-11-13",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2000,
    "prix_vente": 3671,
    "marque": "PL"
  },
  {
    "nom": "POMADE GRISEO",
    "date_entree": "2024-11-16",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 788,
    "prix_vente": 1298,
    "marque": "PC"
  },
  {
    "nom": "NAOMI TUBE",
    "date_entree": "2024-11-17",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2300,
    "prix_vente": 2899,
    "marque": "PC"
  },
  {
    "nom": "KAOLIN SUROP",
    "date_entree": "2024-11-18",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1500,
    "prix_vente": 2455,
    "marque": "PC"
  },
  {
    "nom": "GASTROMEX 10X10",
    "date_entree": "2024-11-18",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2500,
    "prix_vente": 3899,
    "marque": "BT"
  },
  {
    "nom": "DES EFFECTAN",
    "date_entree": "2024-11-18",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 4000,
    "prix_vente": 9000,
    "marque": "PC"
  },
  {
    "nom": "ANAFLAM SUROP",
    "date_entree": "2024-11-18",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1611,
    "prix_vente": 2459,
    "marque": "FL"
  },
  {
    "nom": "PHENOBARITAL CES PL 10CS",
    "date_entree": "2024-11-20",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 650,
    "prix_vente": 1299,
    "marque": "PL"
  },
  {
    "nom": "RELAX SACHET",
    "date_entree": "2024-11-22",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 341,
    "prix_vente": 721,
    "marque": "PC"
  },
  {
    "nom": "CYPOMEX BT/ 20CES",
    "date_entree": "2024-11-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 450,
    "prix_vente": 587,
    "marque": "BT"
  },
  {
    "nom": "CYPOMEX 10X10",
    "date_entree": "2024-11-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2000,
    "prix_vente": 2811,
    "marque": "BT"
  },
  {
    "nom": "CYPOMEX SUROP",
    "date_entree": "2024-11-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2300,
    "prix_vente": 3988,
    "marque": "FL"
  },
  {
    "nom": "TESTE MALARIA",
    "date_entree": "2024-11-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2300,
    "prix_vente": 5500,
    "marque": "BT"
  },
  {
    "nom": "BUTRICIDE 100CE",
    "date_entree": "2024-11-25",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3000,
    "prix_vente": 6500,
    "marque": "BT"
  },
  {
    "nom": "MAPINOR 10X10",
    "date_entree": "2024-11-26",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 30000,
    "prix_vente": 30000,
    "marque": "BT"
  },
  {
    "nom": "SOCOMOL SPAY",
    "date_entree": "2024-11-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 6200,
    "prix_vente": 7310,
    "marque": "FL"
  },
  {
    "nom": "RELIEF SPAY",
    "date_entree": "2024-11-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7800,
    "prix_vente": 8859,
    "marque": "FL"
  },
  {
    "nom": "GERMOL LIQUID",
    "date_entree": "2024-11-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2900,
    "prix_vente": 3900,
    "marque": "FL"
  },
  {
    "nom": "GERMOL SAVON",
    "date_entree": "2024-11-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1900,
    "prix_vente": 2788,
    "marque": "PC"
  },
  {
    "nom": "GERMOL 50ML",
    "date_entree": "2024-11-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1900,
    "prix_vente": 2911,
    "marque": "FL"
  },
  {
    "nom": "PROMETAZINE INJ PL 10AMP",
    "date_entree": "2024-11-29",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1500,
    "prix_vente": 3500,
    "marque": "PL"
  },
  {
    "nom": "PARA C SUROP",
    "date_entree": "2024-11-29",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1700,
    "prix_vente": 2798,
    "marque": "FL"
  },
  {
    "nom": "HEMAMEX SUROP",
    "date_entree": "2024-11-29",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1700,
    "prix_vente": 3500,
    "marque": "FL"
  },
  {
    "nom": "PARA C 1X4 CES",
    "date_entree": "2024-11-29",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1200,
    "prix_vente": 1500,
    "marque": "PL"
  },
  {
    "nom": "SHALTOUX SUROP",
    "date_entree": "2024-11-29",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2300,
    "prix_vente": 3899,
    "marque": "FL"
  },
  {
    "nom": "GLYCERINE SOUSANA",
    "date_entree": "2024-12-03",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 2000,
    "prix_vente": 2500,
    "marque": "PL"
  },
  {
    "nom": "PARA 25X10",
    "date_entree": "2024-12-03",
    "date_dexpiration": "2027-12-12",
    "prix_achat": 2500,
    "prix_vente": 5000,
    "marque": "BT"
  },
  {
    "nom": "FURADANTINE 10X10",
    "date_entree": "2024-12-07",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2500,
    "prix_vente": 3500,
    "marque": "BT"
  },
  {
    "nom": "BENZILE LIQUIDE",
    "date_entree": "2024-12-07",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 100,
    "prix_vente": 1987,
    "marque": "FL"
  },
  {
    "nom": "DIPI INJ PL 10",
    "date_entree": "2024-12-08",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 6500,
    "prix_vente": 7500,
    "marque": "PL"
  },
  {
    "nom": "SALBUTAMOL INJ PL 10",
    "date_entree": "2024-12-09",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2030,
    "prix_vente": 3500,
    "marque": "PL"
  },
  {
    "nom": "TINIZOL PL 4CES",
    "date_entree": "2024-12-09",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 299,
    "prix_vente": 398,
    "marque": "PL"
  },
  {
    "nom": "LEVAMISOLE 150 PL10CES",
    "date_entree": "2024-12-10",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 590,
    "prix_vente": 698,
    "marque": "PL"
  },
  {
    "nom": "LEVAMISOLE 50 PL10CES",
    "date_entree": "2024-12-10",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 250,
    "prix_vente": 398,
    "marque": "PL"
  },
  {
    "nom": "POMADE ITIOLE",
    "date_entree": "2024-12-10",
    "date_dexpiration": "2027-02-21",
    "prix_achat": 899,
    "prix_vente": 1199,
    "marque": "PC"
  },
  {
    "nom": "MICONAZOL TUBE",
    "date_entree": "2024-12-14",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1200,
    "prix_vente": 2988,
    "marque": "PC"
  },
  {
    "nom": "ANSET INJ 1AMP",
    "date_entree": "2024-12-14",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1899,
    "prix_vente": 2991,
    "marque": "AMP"
  },
  {
    "nom": "ANSET SUROP",
    "date_entree": "2024-12-14",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1899,
    "prix_vente": 3500,
    "marque": "FL"
  },
  {
    "nom": "INFERON PL 10AMP",
    "date_entree": "2024-12-14",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 12000,
    "prix_vente": 14211,
    "marque": "PL"
  },
  {
    "nom": "PENI G",
    "date_entree": "2024-12-14",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 988,
    "prix_vente": 1051,
    "marque": "FL"
  },
  {
    "nom": "SPASTA INJ 1AMP",
    "date_entree": "2024-12-14",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 988,
    "prix_vente": 1988,
    "marque": "AMP"
  },
  {
    "nom": "ARGIROL GOUTT",
    "date_entree": "2024-12-14",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 988,
    "prix_vente": 1500,
    "marque": "FL"
  },
  {
    "nom": "POUDRE CANDESTIN",
    "date_entree": "2024-12-14",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3800,
    "prix_vente": 4500,
    "marque": "PC"
  },
  {
    "nom": "POUDRE 22",
    "date_entree": "2024-12-14",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3200,
    "prix_vente": 3700,
    "marque": "PC"
  },
  {
    "nom": "CONTAX 1G",
    "date_entree": "2024-12-16",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 2601,
    "prix_vente": 2601,
    "marque": "FL"
  },
  {
    "nom": "CESACKROL FL",
    "date_entree": "2024-12-17",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 9888,
    "prix_vente": 12211,
    "marque": "FL"
  },
  {
    "nom": "TEMPAR INJ PL 5AMP",
    "date_entree": "2024-12-19",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 1600,
    "prix_vente": 2199,
    "marque": "PL"
  },
  {
    "nom": "PERFAC 1000",
    "date_entree": "2024-10-01",
    "date_dexpiration": "2029-12-12",
    "prix_achat": 0,
    "prix_vente": 0,
    "marque": "BT"
  },
  {
    "nom": "TOTEMA 1AMP",
    "date_entree": "2024-12-24",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1199,
    "prix_vente": 1321,
    "marque": "AMP"
  },
  {
    "nom": "POLYGEL 10X10",
    "date_entree": "2024-12-26",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 3200,
    "prix_vente": 3987,
    "marque": "BT"
  },
  {
    "nom": "DOLARIN PLUS SPAY",
    "date_entree": "2024-12-26",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 6500,
    "prix_vente": 8999,
    "marque": "FL"
  },
  {
    "nom": "PREVENT + BOIT 56CES",
    "date_entree": "2024-12-26",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 42000,
    "prix_vente": 42000,
    "marque": "BOIT"
  },
  {
    "nom": "TOP 200 B/25PL",
    "date_entree": "2024-12-26",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 35000,
    "prix_vente": 35000,
    "marque": "BT"
  },
  {
    "nom": "CAF 1GR",
    "date_entree": "2024-12-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1500,
    "prix_vente": 1999,
    "marque": "FL"
  },
  {
    "nom": "L ARTEM FORT",
    "date_entree": "2024-12-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7811,
    "prix_vente": 9871,
    "marque": "PL"
  },
  {
    "nom": "ULTRADOZENE PL10CES",
    "date_entree": "2024-12-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7811,
    "prix_vente": 9871,
    "marque": "PL"
  },
  {
    "nom": "BENERVA PL 10CES",
    "date_entree": "2024-12-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7811,
    "prix_vente": 9731,
    "marque": "PL"
  },
  {
    "nom": "OXYDE DE ZINC TUBE",
    "date_entree": "2024-12-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1500,
    "prix_vente": 2500,
    "marque": "PC"
  },
  {
    "nom": "ADRENALINE PL 10 AMP",
    "date_entree": "2024-12-28",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 4500,
    "prix_vente": 7500,
    "marque": "PL"
  },
  {
    "nom": "SOCOMOL TUBE",
    "date_entree": "2024-12-30",
    "date_dexpiration": "2028-11-12",
    "prix_achat": 2100,
    "prix_vente": 2897,
    "marque": "PC"
  },
  {
    "nom": "EPIDERME TUBE",
    "date_entree": "2024-12-23",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 876,
    "prix_vente": 1099,
    "marque": "PC"
  },
  {
    "nom": "ALDOMET PL 10CES",
    "date_entree": "2025-01-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1000,
    "prix_vente": 1811,
    "marque": "PL"
  },
  {
    "nom": "TESTOTERONE PL 10AMP",
    "date_entree": "2025-01-03",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7500,
    "prix_vente": 10500,
    "marque": "PL"
  },
  {
    "nom": "TERPINE PL 10CS",
    "date_entree": "2025-01-26",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 1500,
    "prix_vente": 1899,
    "marque": "PL"
  },
  {
    "nom": "FIL CORDON OMBINUCAL",
    "date_entree": "2025-01-27",
    "date_dexpiration": "2028-12-12",
    "prix_achat": 7000,
    "prix_vente": 20000,
    "marque": "PC"
  }
];

async function importAllMedicines() {
    if (localStorage.getItem('upharma_imported_v2')) {
        console.log("Importation déjà effectuée.");
        return 0;
    }

    console.log("Démarrage de l'importation de " + MEDICINES_DATA.length + " produits...");
    let count = 0;
    for (const item of MEDICINES_DATA) {
        const normalized = Database._normalizeName(item.nom);
        const products = await Database.products.getAll();
        const exists = products.find(p => Database._normalizeName(p.nom || p.name) === normalized);
        
        if (!exists) {
            await Database.products.add({
                nom: item.nom,
                marque: item.marque,
                date_entree: item.date_entree,
                date_dexpiration: item.date_dexpiration,
                prix_achat: item.prix_achat,
                prix_vente: item.prix_vente,
                quantite: 100
            });
            count++;
        }
    }
    console.log("Importation terminée : " + count + " produits ajoutés.");
    localStorage.setItem('upharma_imported_v2', 'true');
    if (count > 0) {
        alert(count + " produits ont été importés avec succès ! La page va s'actualiser.");
        window.location.reload();
    }
    return count;
}

// Lancer l'importation après un court délai pour s'assurer que Database est chargé
setTimeout(() => {
    if (!localStorage.getItem('upharma_imported_v2')) {
        if (confirm("Voulez-vous importer les " + MEDICINES_DATA.length + " produits depuis l'ancienne base ?")) {
            importAllMedicines();
        } else {
            localStorage.setItem('upharma_imported_v2', 'skipped');
        }
    }
}, 2000);
