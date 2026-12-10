Non. Une application en production a besoin d’un circuit de réparation indépendant du backlog des fonctionnalités. Vérifiez chaque jour ce qui tourne réellement, corrigez à partir de la version en production, réintégrez le correctif en développement, et refusez toute version ultérieure qui l’annulerait. Nous appelons cela la maintenance de sécurité pilotée par la production. La plupart de ses pièces existent déjà ; ce qui manque en général, c’est l’accord qui les relie.

Prenons un service de réservation fictif, mis en ligne au printemps. Les clients réservent des tables, il fait son travail, et l’équipe est passée à un nouveau parcours de paiement sur la branche de développement. Un mardi, un avis de sécurité tombe pour le parseur HTTP embarqué dans l’API de réservation. Dans cet exemple, le correctif est une mise à jour de dépendance dans un lockfile.

Ce lockfile se trouve sur une branche où une fonctionnalité est à moitié faite, et personne ne veut encore la livrer. L’équipe doit choisir : attendre la fonctionnalité, ou réparer la version en production et s’assurer que le correctif arrive aussi en développement.

> Un correctif de sécurité est terminé quand il survit à la version suivante.

## Pourquoi ni l’attente ni le correctif à chaud ne fonctionnent

Attendre lie la réparation au développement des fonctionnalités, et une application terminée n’a parfois aucune nouvelle fonctionnalité prévue. La relecture, la validation en préproduction et une approbation de changement séparée peuvent encore ajouter du délai. [Les recherches du programme DORA (DevOps Research and Assessment, en anglais)](https://dora.dev/capabilities/streamlining-change-approval/) ont montré qu’une approbation externe lourde ralentit la livraison, sans trouver de preuve qu’elle réduise le taux de changements en échec.

Corriger le serveur en production à la main peut être rapide, et fragile. Une version reconstruite à partir du code versionné peut écraser un correctif qui n’existe que sur la machine en service. Si la livraison ne vérifie pas la présence de ce correctif, la régression peut passer inaperçue.

La bonne réponse garde la rapidité du correctif à chaud et la traçabilité d’une livraison normale.

## La production mène, le développement suit

La **maintenance de sécurité pilotée par la production** est un modèle d’exploitation où ce qui est réellement déployé pilote sa propre boucle de réparation, dans des limites définies. Chaque réparation est vérifiée en service, réintégrée en développement et imposée à chaque déploiement ultérieur. Trois règles la portent.

**Réparer à partir de ce qui tourne.** Partez de la version en production, pas de la branche de développement. Notez exactement ce qui est en service : révision du code source, digest de l’image, version du runtime. Faites le plus petit changement autorisé et faites-en un commit avant le déploiement. Rien n’est modifié en direct puis oublié.

**Traiter la réintégration comme une obligation.** « La production est en avance » signifie qu’un correctif précis est en ligne et reste dû au développement. C’est une dette suivie, avec un responsable, jamais un écart non suivi. Si la branche de développement a modifié la même dépendance, le conflit reste visible jusqu’à ce que quelqu’un le résolve.

**Refuser la régression.** Chaque version candidate passe par le même contrôle avant la production : versions de fonctionnalités, réparations de maintenance et retours arrière compris. Le contrôle vérifie les correctifs exigés aujourd’hui, pas les dates de commit. Les numéros de version peuvent aussi tromper : [Red Hat rétroporte des correctifs de sécurité (en anglais)](https://access.redhat.com/security/updates/backporting) sans changer la version amont.

La troisième règle est la clé. Dans notre histoire de réservation, un build de fonctionnalité issu de la branche de développement se termine le lendemain de la réparation. Son commit est plus récent et ses tests passent. Il embarque toujours l’ancien parseur. Un contrôle qui vérifie seulement quel build est le plus récent le laisse passer, et la production est de nouveau exposée sans que personne ait touché au serveur. [Les contrôles de sécurité des déploiements de GitLab (en anglais)](https://docs.gitlab.com/ci/environments/deployment_safety/) empêchent un job plus ancien d’écraser un déploiement plus récent. Ils disent quel build est le plus récent, pas s’il contient le correctif.

## Une fois par jour, au minimum

Un passage quotidien établit ce qui tourne, ce qui peut redémarrer, ce qui a changé dans les données de vulnérabilités et quels correctifs restent à réintégrer. Les jobs dormants, les tâches planifiées et les images de retour arrière font partie de cet inventaire : le jour où ils se réveillent, ils servent des clients. Un avis urgent, une [alerte du CERT-FR](https://www.cert.ssi.gouv.fr/alerte/) ou une entrée dans [le catalogue des vulnérabilités exploitées de l’agence américaine CISA (en anglais)](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) déclenche immédiatement la même boucle.

Chaque couche a son propre circuit de réparation. Les paquets de l’hôte suivent le canal de mise à jour du système d’exploitation. Une bibliothèque embarquée dans un conteneur demande une nouvelle image : corriger l’hôte ne la réécrit pas. Une dépendance applicative demande une modification du lockfile et un nouveau build. Un seul outil de mise à jour ne peut pas couvrir les trois ; le modèle désigne donc un responsable pour chacune.

## Concentrer l’analyse là où sont les clients

Une chaîne CI/CD peut analyser la même image en développement, en prévisualisation, en préproduction et en production. Si chaque analyse lève une alerte distincte pour la même vulnérabilité, l’équipe doit trier des doublons avant de pouvoir réparer chaque déploiement concerné.

Donnez la priorité à la surveillance à l’exécution là où l’exposition et l’impact sont les plus forts, services en production compris. Les vérifications du code source, des secrets et des dépendances restent avant la livraison, car un runner de build qui détient des identifiants de production est une cible à part entière. Quand la même image tourne à plusieurs endroits, réutilisez son évaluation tant que l’image, les règles du scanner et les données de vulnérabilités n’ont pas changé ; évaluez séparément la configuration et l’exposition de chaque déploiement. [Amazon Inspector réanalyse les images en continu (en anglais)](https://docs.aws.amazon.com/inspector/latest/user/scanning-ecr.html) quand de nouvelles vulnérabilités apparaissent, dans la couverture configurée, et relie les images aux charges de travail en service.

{{visual:effort}}

Des analyses répétées en lecture seule ne créent pas d’écart entre les environnements. Plusieurs outils qui écrivent des correctifs en concurrence, si. Donnez à chaque vulnérabilité un seul responsable et gardez les preuves pour chaque endroit où l’image concernée tourne.

## Les pièces existent déjà

[AWS Lambda (en anglais)](https://docs.aws.amazon.com/lambda/latest/dg/runtimes-update.html) propose des mises à jour automatiques des runtimes gérés. [Cloud Run (en anglais)](https://docs.cloud.google.com/run/docs/configuring/services/automatic-base-image-updates) peut mettre à jour les images de base compatibles sans version de fonctionnalité, quand les mises à jour automatiques sont activées. [Les mises à jour automatiques d’Ubuntu (en anglais)](https://ubuntu.com/server/docs/how-to/software/automatic-updates/) s’exécutent chaque jour par défaut. [Le workflow de Git lui-même (en anglais)](https://git-scm.com/docs/gitworkflows#_merging_upwards) fait remonter les correctifs depuis la plus ancienne branche maintenue. [Flux (en anglais)](https://fluxcd.io/flux/components/image/imageupdateautomations/) enregistre les mises à jour d’image dans Git.

Ce qui manque en général, c’est l’accord entre eux : qui maintient le service en production, ce que l’automatisation a le droit de modifier, comment une réparation est prouvée, et ce qui empêche la version suivante de la défaire. Nous donnons un nom à cette combinaison ; ses pièces ne sont pas les nôtres.

## Où nous en sommes

Nous avons confronté notre plateforme à ces règles. Un bilan quotidien audite les dépendances de chaque application en service. Depuis le 5 décembre, un job horaire sur notre serveur analyse aussi les dépendances en production et applique lui-même une réparation compatible qui ne touche qu’au lockfile, pour les applications que nous y avons inscrites : ce périmètre est autorisé à l’avance. Une personne vérifie chaque réparation avant sa réintégration dans le code source. Chaque build refuse aussi une dépendance signalée comme malveillante. Un contrôle externe demande la page d’accueil de chaque application toutes les cinq minutes depuis le Mac du fondateur, donc seulement quand ce Mac n’est pas en veille. Nous n’avons pas encore montré la boucle complète en fonctionnement, contrôle anti-régression compris : elle reste un modèle d’exploitation proposé, qui s’inscrit dans notre travail sur [l’exploitation d’une application en production avec son fondateur](/fr/articles/exploitation-application-apres-lancement).

## Commencer par un service

Choisissez un service en production dont vous maîtrisez le déploiement et la reprise. Désignez son responsable de maintenance et définissez les réparations que l’automatisation peut faire seule. Puis rejouez l’histoire de la réservation dans un environnement sans risque : une réparation, une branche en conflit, un build de fonctionnalité qui la ferait régresser et un retour arrière vers une ancienne image concernée. Vérifiez que la réparation passe et que les régressions sont refusées avant d’élargir les droits.

Mesurez le délai entre l’exposition et une réparation vérifiée, les correctifs encore à réintégrer, et les régressions refusées face à celles qui ont échappé au contrôle. Le nombre d’analyses et de pull requests fusionnées décrit l’activité ; les réparations qui survivent aux livraisons décrivent le résultat.

Un correctif de sécurité doit-il attendre les prochaines fonctionnalités ? Pas quand des gens dépendent de l’application. Donnez à la production son propre circuit de réparation, à chaque correctif un chemin de retour vers le développement, et le dernier mot au contrôle de déploiement.

**Laquelle de vos applications perdrait son dernier correctif au prochain déploiement ?**

[Parler de votre maintenance de sécurité →](https://hyperdrift.io/fr/contact?article=production-led-security-maintenance)
