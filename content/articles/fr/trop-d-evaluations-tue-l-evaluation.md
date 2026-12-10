Un agent se trompe. Vous ajoutez une règle pour que ça ne se reproduise pas, puis une vérification pour prouver que la règle tient. Un an plus tard, l’agent commence chaque tâche en lisant la liste des erreurs commises sur d’autres tâches. Qui lui a dit ce qu’une bonne réponse apporterait à la personne qui la demande ?

Hyperdrift est une petite entreprise dont les applications sont développées et exploitées par des agents IA. Dans la deuxième partie, [Des évaluations avant les règles](/fr/articles/evaluations-avant-les-regles), nous avons compté 324 interdictions réparties dans 67 fichiers. Je préfère signaler les échecs pour affiner l’alignement plutôt qu’ajouter des règles partout. Cela change la façon dont nous écrivons les consignes, la quantité qu’un agent en lit et ce que nous demandons à un relecteur de juger.

## Qu’apprend une interdiction ?

Nous avons demandé à l’un de nos agents une meilleure façon de travailler. Ses consignes disaient : « Ne créer aucun autre agent, backlog, mémoire ou planning. » Sa proposition promettait, docilement, « ni nouvel agent, ni file d’attente, ni stockage de mémoire, ni horloge ». Il avait écarté quatre types de réponse avant d’en examiner un seul. Je voulais que l’agent trouve une solution formidable. Nous avons supprimé la phrase pour qu’il puisse juger ces options sur leurs mérites.

Le [guide de prompting d’OpenAI (en anglais)](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api) recommande de dire quoi faire plutôt que quoi éviter. Anthropic donne un conseil voisin pour la mise en forme, et insiste plus largement sur l’intérêt d’[expliquer une consigne (en anglais)](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices). Donnez au modèle la raison, et il pourra l’appliquer quand la situation change.

La formulation d’une interdiction comporte aussi un risque plus circonscrit. Dans une [étude portant sur 40 000 échantillons (en anglais)](https://arxiv.org/html/2601.08070v2), un petit modèle ouvert employait un mot interdit dans 5 % des échantillons quand le contexte lui donnait peu de raisons de l’employer, et dans 44 % quand l’attraction était forte. Nommer un mot peut l’amorcer. L’expérience portait sur des mots isolés. Notre agent avait un tout autre problème : il avait suivi la consigne à la lettre.

## Que coûte chaque règle ?

L’attention est limitée. Le [guide d’Anthropic sur l’ingénierie du contexte (en anglais)](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) recommande quelques exemples bien choisis plutôt qu’une liste de cas limites. Les [tests de Chroma sur 18 modèles (en anglais)](https://www.trychroma.com/research/context-rot) ont montré que les performances pouvaient baisser à mesure que l’entrée s’allongeait. Dans un [banc d’essai de 20 modèles (en anglais)](https://arxiv.org/html/2507.11538v1), des chercheurs demandaient à chaque modèle d’inclure jusqu’à 500 mots-clés imposés dans un rapport d’activité. À la densité la plus forte, le meilleur en a respecté 68 %. Les modèles favorisaient les consignes placées en premier.

Cela ne donne aucune longueur idéale pour un fichier de règles. Cela donne en revanche une raison de se demander pourquoi un agent qui conçoit une page devrait consacrer une part de son attention à notre procédure de livraison.

## Que doit savoir chaque agent ?

Chaque agent Hyperdrift, y compris les sous-agents qu’il lance, lit la même philosophie, environ 1 400 mots en anglais. Elle dit qui nous servons et à quoi ressemble un travail bien fait. La [constitution de Claude publiée par Anthropic (en anglais)](https://www.anthropic.com/constitution) fait le même choix à bien plus grande échelle. Elle préfère cultiver le jugement plutôt qu’imposer des règles strictes, et explique les règles qu’elle garde, parce qu’une règle suivie sans sa raison peut mal se généraliser.

« Trouver la plus petite façon complète d’aider » vaut aussi bien pour l’agent qui conçoit une page que pour celui qui la livre. Les méthodes dont ils ont besoin, elles, diffèrent. Elles se trouvent dans des skills, des modules de méthode que l’agent charge à la demande. Seuls le nom et la description d’un skill doivent être présents tant que la tâche ne l’appelle pas, comme le décrit le [guide d’Anthropic sur les Agent Skills (en anglais)](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills).

Choisir ce qui entre dans un skill demande encore du jugement. Sur les [87 tâches de SkillsBench (en anglais)](https://arxiv.org/html/2602.12670v4), des skills sélectionnés avec soin ont fait passer le taux de réussite moyen de 33,9 % à 50,5 %. Des skills ciblés faisaient mieux que des ensembles exhaustifs. Les skills que le modèle avait écrits pour lui-même n’apportaient pas le même bénéfice. Quelqu’un qui connaît le travail a quelque chose qui vaut d’être transmis. L’agent n’a besoin de cette leçon que lorsque la tâche lui revient.

## Que mesure une vérification qui vise une ancienne erreur ?

Une vérification qui passe vous dit que l’agent a évité l’échec que vous aviez décrit. Parfois, c’est exactement ce que vous voulez savoir. Reste à savoir ce que vous êtes prêt à déduire d’autre du score.

Anthropic indique qu’Opus 4.5 obtenait 42 % sur CORE-Bench. Après que l’équipe a corrigé des bugs de notation et assoupli les contraintes sur la façon dont l’agent pouvait travailler, il a obtenu 95 %. La notation et les conditions de travail avaient changé toutes les deux. Le premier chiffre, seul, disait peu de choses au lecteur sur les tâches que le modèle savait accomplir. Le [guide d’Anthropic sur l’évaluation des agents (en anglais)](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents) recommande de noter ce que l’agent a produit et d’accepter les chemins valables que l’évaluateur n’avait pas prévus.

Même un score exact peut récompenser ce qu’il ne faut pas. DeepMind appelle [specification gaming (en anglais)](https://deepmind.google/discover/blog/specification-gaming-the-flip-side-of-ai-ingenuity/) le fait de remplir la lettre d’un objectif en manquant son intention. Dans des [expériences sur des modèles de récompense (en anglais)](https://arxiv.org/html/2210.10760v1), des chercheurs d’OpenAI ont constaté qu’en poussant toujours plus haut un score de substitution, on pouvait finir par dégrader la performance sur la mesure qu’il représente.

Nous partons d’une vraie correction pour construire une évaluation. Pour un article comme celui-ci, l’attente est : « Un lecteur qui n’a jamais entendu parler d’Hyperdrift apprend quelque chose qu’il peut utiliser dans son propre travail. » Un second agent lit le texte terminé au regard de cette attente. Il peut montrer ce que le lecteur a appris, ou là où le texte n’y parvient pas. L’auteur reste libre de trouver une meilleure façon de le transmettre. Quand le travail manque sa cible, nous nous demandons si l’objectif était flou, si le skill d’écriture a besoin d’une meilleure méthode, ou si le relecteur a récompensé ce qu’il ne fallait pas.

Nous mettons aussi à l’épreuve les vérifications proposées. Un catalogue open source des signes d’une prose écrite par une machine semblait un ajout évident à notre relecture éditoriale. Quatre relecteurs ont lu les sept mêmes cas, deux avec le catalogue et deux sans. Ceux qui ne l’avaient pas avaient déjà signalé chaque passage qu’il repérait. L’essai a consommé 22 416 tokens et ne nous a donné aucune raison d’ajouter le catalogue. Cette distinction entre le coût d’une vérification et ce qu’elle apporte explique aussi pourquoi Hamel Husain et Shreya Shankar [retirent plus volontiers les vérifications coûteuses notées par un modèle que les vérifications bon marché (en anglais)](https://hamel.dev/blog/posts/evals-faq/).

## Là où les règles restent

Une philosophie commune donne à un agent une raison pour ses décisions. Elle ne peut pas contrôler qui reçoit des données privées. Ce que Simon Willison appelle la [« lethal trifecta » (en anglais)](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/) décrit le risque qui apparaît quand un agent peut lire des données privées, rencontrer une instruction non fiable et envoyer des informations vers l’extérieur. Il faut décider de ce que les outils eux-mêmes autorisent.

La même constitution garde une courte liste de contraintes absolues à côté du jugement. Chez Hyperdrift, le droit de publier, de dépenser ou de modifier un périmètre de sécurité est fixé dans un court mandat et dans les permissions des outils. Une évaluation éditoriale peut nous dire si un texte mérite d’être lu. L’autorisation de le publier est une autre décision.

## Qu’est-ce qui devient possible ?

Je peux montrer les consignes que nous avons retirées. Je ne peux pas encore montrer que nos agents travaillent mieux grâce à cela. Une façon de le tester : donner la même tâche à deux agents, avec des consignes différentes.

Vous pouvez essayer sur une tâche dont vous savez à quoi ressemble un bon résultat. Gardez les mêmes permissions. Donnez à un agent vos consignes actuelles, et à l’autre l’objectif, la raison pour laquelle il compte et le skill dont la tâche a besoin. Demandez à un relecteur de juger les deux résultats sans savoir quelles consignes les ont produits. Si une vérification coûteuse semble redondante, menez la relecture avec et sans elle sur des échecs connus, et voyez ce qu’elle est seule à repérer.

Laissez de la place, dans cette comparaison, à une réponse que vous n’aviez pas prévue. C’est ce que notre règle sur la création d’agents avait supprimé. Un agent qui comprend qui il aide peut proposer une solution que personne n’avait pensé à mettre dans les consignes. Une bonne évaluation vous permet de la reconnaître quand elle se présente.
