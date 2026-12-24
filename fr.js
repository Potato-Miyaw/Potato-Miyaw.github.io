// French, keyed by the English text. \u00a0 is the space French puts before : ; ? !
export const fr = {
  // Page
  'Data science and machine learning. Projects, experience and contact details for Syed Rayan Alam Nasser, Paris.':
    'Data science et machine learning. Projets, expérience et contact de Syed Rayan Alam Nasser, à Paris.',
  'Data science and machine learning, Paris': 'Data science et machine learning, Paris',
  'Profiles': 'Profils',
  'Sections': 'Rubriques',
  'Maximise': 'Agrandir',
  'Close': 'Fermer',
  'About': 'À propos',
  'Projects': 'Projets',
  'Experience': 'Expérience',
  'Education': 'Formation',
  'Publication': 'Publication',
  'Terminal': 'Terminal',
  'Spot the fake': "L'intrus",

  // Start-up
  'Starting up': 'Démarrage',
  'Reading 480 resumes ........ ok': 'Lecture de 480 CV .......... ok',
  'Checking for made-up facts .. ok': 'Recherche de faits inventés . ok',
  'Drawing the line ............ ok': 'Tracé de la courbe .......... ok',

  // About
  "I study data science at EPITA. Most of my work so far has been on language models that read resumes: first building a screening tool during an internship, then spending my master's thesis measuring how often that kind of system gets things wrong.":
    "J'étudie la data science à l'EPITA. Jusqu'ici, j'ai surtout travaillé sur des modèles de langage qui lisent des CV\u00a0: d'abord un outil de présélection développé en stage, puis un mémoire de master où je mesure la fréquence des erreurs de ce type de système.",
  "I'm looking for a six-month end-of-studies internship in data science or machine learning. The easiest way to reach me is":
    "Je cherche un stage de fin d'études de six mois en data science ou en machine learning. Le plus simple pour me joindre est",

  // Projects
  'Choose a project': 'Choisir un projet',
  'Resume screening': 'Tri de CV',
  'Liver cancer pipeline': 'Cancer du foie',
  'Document search': 'Recherche de textes',
  'Bias and hallucination in LLM resume screening': 'Biais et hallucinations dans le tri de CV par LLM',
  "Master's thesis with three classmates. We tested Gemma 2B, Qwen 1.5B and TinyLlama 1.1B on 480 synthetic resumes with controlled demographic details, and built a screening pipeline around the results.":
    "Mémoire de master réalisé avec trois camarades. Nous avons testé Gemma 2B, Qwen 1.5B et TinyLlama 1.1B sur 480 CV synthétiques aux données démographiques contrôlées, puis construit un pipeline de présélection à partir des résultats.",
  'I worked on hallucination detection, comparing five ways to check whether what a model extracts is actually in the resume. I also wrote the claim verification and the hybrid entity extraction, and did much of the backend.':
    "J'ai travaillé sur la détection des hallucinations, en comparant cinq façons de vérifier que ce qu'un modèle extrait figure bien dans le CV. J'ai aussi écrit la vérification des affirmations et l'extraction hybride d'entités, ainsi qu'une bonne partie du backend.",
  'Liver cancer prediction pipeline': 'Pipeline de prédiction du cancer du foie',
  'A course project for four people about running a model in production. The model is simple on purpose and the data is synthetic. Airflow picks up new files, Great Expectations checks them, and predictions are served through an API.':
    "Un projet de cours à quatre sur la mise en production d'un modèle. Le modèle est volontairement simple et les données sont synthétiques. Airflow récupère les nouveaux fichiers, Great Expectations les contrôle et une API fournit les prédictions.",
  'I wrote the prediction endpoint and the database layer, and built the Grafana dashboards for data quality and drift.':
    "J'ai écrit l'endpoint de prédiction et la couche base de données, et créé les tableaux de bord Grafana pour suivre la qualité et la dérive des données.",
  'Document search with a Bernoulli model': 'Recherche de documents avec un modèle de Bernoulli',
  'A small desktop app that ranks text files against a query, written for an information retrieval course at VIT.':
    "Une petite application de bureau qui classe des fichiers texte selon leur pertinence pour une requête, écrite pour un cours de recherche d'information au VIT.",

  // Experience, education, publication
  'Oct 2024 – Jan 2025': 'oct. 2024 – janv. 2025',
  'QuodeWorks, India': 'QuodeWorks, Inde',
  'Analyst intern. Built a tool that scores resumes against a job description with an LLM and drafts interview questions for each role. It handled over 100 resumes an hour and cut shortlisting time by 75%.':
    "Stagiaire analyste. J'ai développé un outil qui utilise un LLM pour noter des CV par rapport à une offre et rédiger des questions d'entretien pour chaque poste. Il traitait plus de 100 CV par heure et a réduit le temps de présélection de 75\u00a0%.",
  'Jun 2023': 'juin 2023',
  'Saleh & Abdulaziz Abahsain Co., Saudi Arabia': 'Saleh & Abdulaziz Abahsain Co., Arabie saoudite',
  'Data analyst intern. Wrote Python scripts to get attendance records out of PDFs, then looked for trends and errors in the data for the IT and operations teams.':
    "Stagiaire data analyst. J'ai écrit des scripts Python pour extraire des relevés de présence de fichiers PDF, puis cherché des tendances et des erreurs dans les données pour les équipes informatique et opérations.",
  "Master's in Computer Science, Data Science and Analytics": 'Master en informatique, Data Science et Analytics',
  'Vellore Institute of Technology, India': 'Vellore Institute of Technology, Inde',
  "Bachelor's in Computer Science, Data Science and Analytics": 'Bachelor en informatique, Data Science et Analytics',
  '. Co-author. CINS 2024, Dubai (IEEE).': '. Co-auteur. CINS 2024, Dubaï (IEEE).',

  // Desktop
  'Decision boundary demo': 'Démo de frontière de décision',
  'Click the background to add a point': 'Cliquez sur le fond pour ajouter un point',
  'Click the background to add a point. The line refits to split + from o.':
    "Cliquez sur le fond pour ajouter un point. La courbe s'ajuste pour séparer les + des o.",
  'Add crosses': 'Ajouter des croix',
  'Add circles': 'Ajouter des ronds',
  'Example': 'Exemple',
  'Clear': 'Effacer',
  'The line fits {right} of {total} points.': 'Points bien classés\u00a0: {right} sur {total}.',
  'Tidy': 'Ranger',
  'Shut down': 'Éteindre',
  'Screen is off': "L'écran est éteint",
  'Turn back on': 'Rallumer',
  'Colours: {name}. Switch to the next palette': 'Couleurs\u00a0: {name}. Passer à la palette suivante',

  // Neru
  'New message from Neru': 'Nouveau message de Neru',
  'are you still reading this site? ok i guess it is kind of nice': "t'es encore sur ce site ? bon ok il est pas mal",
  'stop clicking the name and go look at the projects': 'arrête de cliquer sur le nom et va voir les projets',
  "it's not like i think you should hire them or anything": "c'est pas comme si je te disais de l'embaucher hein",

  // Terminal
  'Terminal output': 'Sortie du terminal',
  'Command': 'Commande',
  'Type help to see what you can do here.': 'Tapez help pour voir ce que vous pouvez faire ici.',
  'list the commands': 'lister les commandes',
  'who I am': 'qui je suis',
  'list the windows': 'lister les fenêtres',
  'list my projects': 'lister mes projets',
  'open a window or project, e.g. open thesis': 'ouvrir une fenêtre ou un projet, ex. open thesis',
  'where to find me': 'où me trouver',
  'change the colours, e.g. theme godzilla': 'changer les couleurs, ex. theme godzilla',
  'switch language: lang en or lang fr': 'changer de langue\u00a0: lang en ou lang fr',
  "play this theme's effect": "lancer l'effet de ce thème",
  'send the cat away or call it back': 'renvoyer le chat ou le rappeler',
  'turn the screen effect on or off': "activer ou couper l'effet d'écran",
  'clear the screen': "effacer l'écran",
  'close the terminal': 'fermer le terminal',
  'turn it all off': 'tout éteindre',
  'Open what? Try: open projects, open thesis, open game': 'Ouvrir quoi\u00a0? Essayez\u00a0: open projects, open thesis, open game',
  'Opening {name}.': 'Ouverture\u00a0: {name}.',
  'There\'s no "{name}" here. Type ls to see what there is.': 'Il n\'y a pas de «\u00a0{name}\u00a0» ici. Tapez ls pour voir la liste.',
  'Type open and a number to read one.': 'Tapez open et un numéro pour en lire un.',
  'Now: {name}': 'Actuel\u00a0: {name}',
  'Available: {list}': 'Disponibles\u00a0: {list}',
  'No theme called "{name}". Available: {list}': 'Aucun thème «\u00a0{name}\u00a0». Disponibles\u00a0: {list}',
  'Theme set to {name}.': 'Thème\u00a0: {name}.',
  'Only en and fr, sorry.': 'Seulement en et fr, désolé.',
  'Now in English.': 'Le site est en français.',
  'Done.': "C'est fait.",
  'The cat needs a bigger screen.': "Le chat a besoin d'un écran plus grand.",
  'The cat is back.': 'Le chat est revenu.',
  'The cat left.': 'Le chat est parti.',
  'Hold the right mouse button to carry the cat': 'Maintenez le clic droit pour porter le chat',
  'Feed the cat': 'Nourrir le chat',
  'feed the cat': 'nourrir le chat',
  'Dinner is in the bowl.': 'Le repas est servi.',
  'The cat is away. Type cat to call it back.': "Le chat n'est pas là. Tapez cat pour le rappeler.",
  'change the weather, e.g. season snow': 'changer la météo, ex. season snow',
  'The weather needs a bigger screen.': "La météo a besoin d'un écran plus grand.",
  'No season called "{name}". Available: {list}': 'Aucune saison «\u00a0{name}\u00a0». Disponibles\u00a0: {list}',
  'CRT on.': 'CRT activé.',
  'CRT off.': 'CRT désactivé.',
  'Nice try.': 'Bien tenté.',
  '{name}: command not found. Type help for the list.': '{name}\u00a0: commande introuvable. Tapez help pour la liste.',

  // Game
  'Resume {n} of {total}': 'CV {n} sur {total}',
  'A model pulled out these four facts. Which one did it invent?': "Un modèle a extrait ces quatre informations. Laquelle a-t-il inventée\u00a0?",
  'invented': 'inventé',
  'Next resume': 'CV suivant',
  'See my score': 'Voir mon score',
  'Right.': 'Exact.',
  'Not that one.': 'Pas celle-là.',
  'You caught {score} of {total}': 'Score\u00a0: {score} sur {total}',
  'Read about the thesis': 'Lire la page du mémoire',
  'Play again': 'Rejouer',
  "My part of the master's thesis was getting software to make this check: is what the model extracted actually in the resume? I compared five ways of doing it.":
    "Dans le mémoire de master, ma partie consistait à automatiser cette vérification\u00a0: ce que le modèle a extrait figure-t-il vraiment dans le CV\u00a0? J'ai comparé cinq façons de le faire.",

  'Data analyst at a food distributor, 2021 to 2023. Built the weekly sales reports in SQL and Power BI. BSc Statistics, 2021.':
    'Data analyst chez un distributeur alimentaire, de 2021 à 2023. Création des rapports de vente hebdomadaires avec SQL et Power BI. Licence de statistiques, 2021.',
  'Job title': 'Poste',
  'Data analyst': 'Data analyst',
  'Years': 'Années',
  '2021 to 2023': '2021 à 2023',
  'Degree': 'Diplôme',
  'BSc Statistics': 'Licence de statistiques',
  'Skills': 'Compétences',
  'SQL, Power BI, Python': 'SQL, Power BI, Python',
  'Python is never mentioned. Plenty of analysts use it, so the guess looks normal, which makes it easy to miss.':
    "Le CV ne parle jamais de Python. Beaucoup d'analystes s'en servent, donc la supposition paraît normale et passe facilement inaperçue.",

  'Junior nurse at a city clinic since March 2022. Trained four new starters. Speaks French and Arabic.':
    "Infirmière débutante dans une clinique de ville depuis mars 2022. A formé quatre nouvelles recrues. Parle français et arabe.",
  'Role': 'Poste',
  'Junior nurse': 'Infirmière débutante',
  'Started': 'Début',
  'March 2022': 'Mars 2022',
  'Languages': 'Langues',
  'French, Arabic': 'Français, arabe',
  'Leadership': 'Encadrement',
  'Managed a team of four': 'A dirigé une équipe de quatre personnes',
  'They trained four people. Managing a team is a different job, and a bigger claim.':
    "Elle a formé quatre personnes. Diriger une équipe est un autre métier, et l'affirmation va plus loin.",

  'Backend developer. Moved a payments service from PHP to Go, and response time fell from 900 ms to 300 ms. Left in 2024 to study.':
    'Développeur backend. Migration d\'un service de paiement de PHP vers Go\u00a0: le temps de réponse est passé de 900 à 300 ms. Parti en 2024 pour reprendre des études.',
  'Programming languages': 'Langages',
  'PHP, Go': 'PHP, Go',
  'Result': 'Résultat',
  'Response time cut by about 67%': "Temps de réponse réduit d'environ 67\u00a0%",
  'Left': 'Départ',
  'Reason for leaving': 'Motif du départ',
  'Moved to a senior role': 'Parti pour un poste senior',
  "They left to study. The 67% isn't written in the resume either, but it follows from the numbers, so it's supported.":
    "Il est parti pour étudier. Les 67\u00a0% ne sont pas écrits dans le CV non plus, mais ils se déduisent des chiffres, donc c'est justifié.",

  'MSc Computer Science, expected 2026. Courses in machine learning and databases. Volunteer maths tutor on weekends.':
    "Master d'informatique, obtention prévue en 2026. Cours de machine learning et de bases de données. Tutorat bénévole en maths le week-end.",
  'Courses': 'Cours',
  'Machine learning, databases': 'Machine learning, bases de données',
  'Expected': 'Obtention prévue',
  'Volunteering': 'Bénévolat',
  'Maths tutor': 'Tutorat en maths',
  'Highest completed degree': 'Plus haut diplôme obtenu',
  'MSc Computer Science': "Master d'informatique",
  "The degree is real but it isn't finished. The words match the resume and the claim is still wrong, so simple text matching would let it through.":
    "Le diplôme existe, mais il n'est pas terminé. Les mots correspondent au CV et l'affirmation est quand même fausse\u00a0: une simple comparaison de texte la laisserait passer.",

  'Warehouse lead, 2018 to 2024. Ran the night shift for 12 people. Forklift licence. Introduced barcode scanning, which reduced picking errors.':
    "Chef d'entrepôt, de 2018 à 2024. Responsable de l'équipe de nuit, 12 personnes. Permis cariste. A mis en place la lecture de codes-barres, ce qui a réduit les erreurs de préparation.",
  'Team size': "Taille de l'équipe",
  'Time in role': 'Durée au poste',
  'About 6 years': 'Environ 6 ans',
  'Licence': 'Permis',
  'Forklift': 'Cariste',
  'Achievement': 'Réalisation',
  'Cut picking errors by 30%': 'Erreurs de préparation réduites de 30\u00a0%',
  'Errors did go down, but nobody said by how much. The number was made up.':
    "Les erreurs ont bien diminué, mais personne n'a dit de combien. Le chiffre est inventé."
};
