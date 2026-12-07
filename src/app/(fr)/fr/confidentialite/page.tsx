import {frenchTractionShareImage} from '@/lib/share-metadata';
import {pageMetadata} from '@/lib/site-metadata';
import {ToComplete} from './to-complete';

const base = pageMetadata('Confidentialité','Données utilisées par Hyperdrift pour son site, les invitations à découvrir Traction, les essais et les demandes de contact.','/fr/confidentialite');

export const metadata = {
  ...base,
  alternates:{canonical:'/fr/confidentialite',languages:{en:'/privacy',fr:'/fr/confidentialite'}},
  openGraph: {...base.openGraph, locale: 'fr_FR', images: [frenchTractionShareImage]},
  twitter: {...base.twitter, images: [frenchTractionShareImage]},
};

export default function Page() {
  return <main className="pilot-fr pilot-privacy">
    <h1>Confidentialité</h1>
    <h2>Une invitation à découvrir Traction</h2>
    <p>Pour ce pilote, nous écrivons à l’adresse de contact générale publiée sur le site de chaque entreprise. Le message nomme la personne à qui il est destiné. Nous utilisons des informations publiques sur son rôle et son produit pour déterminer si Traction pourrait lui être utile. Notre prospection repose sur cet intérêt légitime.</p>
    <p>Hyperdrift garde dans Traction les noms, les fonctions, les adresses de contact, leurs sources et le suivi des échanges. Traction est hébergé par Hostinger à Manchester, au Royaume-Uni. La Commission européenne a reconnu l’adéquation de la protection des données au Royaume-Uni.</p>
    <p>Nous utilisons OpenAI pour nous aider à préparer les invitations. Les informations utilisées pour une invitation sont alors traitées aux États-Unis. Ce transfert est encadré par <ToComplete>la garantie du transfert vers OpenAI, selon les conditions de traitement des données retenues (accord de traitement, clauses contractuelles types ou projet hébergé dans l’Union européenne, conservation zéro ou non)</ToComplete>. Notre messagerie professionnelle passe par Hostinger Mail, qui indique héberger les boîtes et leurs sauvegardes en France et en Allemagne. <a href="https://www.hostinger.com/support/hostinger-mail-data-location-backups-and-subprocessors/">Hébergement et sous-traitants de la messagerie</a>.</p>
    <p>Chaque destinataire reçoit le même lien vers Traction. Ce lien ne contient aucun identifiant personnel. Les e-mails du pilote ne contiennent pas de pixel de suivi.</p>
    <p>Une réponse à l’e-mail suffit pour refuser tout nouveau message. Nous conservons cette opposition pour la respecter. Pour connaître la source de vos coordonnées, exercer vos droits d’accès, de rectification, de limitation ou d’effacement, ou vous opposer à leur utilisation, écrivez à <a href="mailto:privacy@hyperdrift.io">privacy@hyperdrift.io</a>. Vous pouvez aussi <a href="https://www.cnil.fr/fr/plaintes">adresser une réclamation à la CNIL</a>.</p>
    <h2>Sur ce site</h2>
    <p>L’adresse du site saisie sur la page Traction sert à lire ses pages publiques et à préparer le premier avis demandé. Cette lecture répond à votre demande, avant tout contrat. L’événement qui comptabilise cette demande ne contient pas cette adresse.</p>
    <p>Ce site fonctionne sans cookies. Les pages vues sont comptées avec PostHog, hébergé dans l’Union européenne. Les sessions ne sont pas enregistrées en vidéo. Ce comptage repose sur notre intérêt légitime à mesurer la fréquentation du site.</p>
    <p>Pendant la visite, l’onglet conserve un identifiant aléatoire et l’origine de la visite pour regrouper les pages consultées et retrouver l’origine d’une demande. Ces données sont effacées à la fermeture de l’onglet.</p>
    <p>Un lien vers ce site depuis un tableau Traction peut contenir le nom de l’application pour rattacher la demande au bon tableau. Lorsqu’une personne nous écrit via le formulaire, son nom, son adresse et son message arrivent dans la boîte de Yann. Une copie reste sur notre serveur pour le suivi. La réception d’un message est enregistrée dans les événements du site. Ces données servent à répondre et à suivre la demande, sur la base de notre intérêt légitime à répondre aux messages reçus, ou des mesures précontractuelles demandées, comme un devis.</p>
    <h2>Un essai Traction</h2>
    <p>Un essai ouvre un compte sur traction.hyperdrift.io. Nous y gardons le nom, l’adresse e-mail, la clé publique de la clé d’accès ou l’empreinte du mot de passe, l’adresse de l’application et le contenu du tableau : premier avis, prospects trouvés avec leurs sources, brouillons et plan. Ces données servent à fournir l’essai demandé.</p>
    <p>Le tableau est hébergé par Hostinger à Manchester, au Royaume-Uni. Le premier avis, la recherche de prospects et les brouillons sont préparés avec un modèle d’IA d’OpenAI ou d’Anthropic, qui traitent ces données aux États-Unis. Ce transfert est encadré par <ToComplete>la garantie du transfert vers OpenAI et Anthropic pour les tableaux d’essai</ToComplete>. Les e-mails de Traction partent de notre messagerie Hostinger. L’usage du tableau est compté avec PostHog sous un identifiant haché, sans adresse IP ni coordonnées.</p>
    <h2>Durées de conservation</h2>
    <ul>
      <li>Fiches de prospects et leurs sources : <ToComplete>durée</ToComplete></li>
      <li>Échanges avec les prospects : <ToComplete>durée</ToComplete></li>
      <li>Oppositions : <ToComplete>durée</ToComplete></li>
      <li>Demandes de contact : <ToComplete>durée</ToComplete></li>
      <li>Comptes et tableaux d’essai : <ToComplete>durée</ToComplete></li>
    </ul>
    <h2>Responsable du traitement</h2>
    <p>Hyperdrift Limited, société n° 16638188, 4 Rope Street, Londres SE16 7TE, Royaume-Uni. Pour toute question sur vos données, écrivez à <a href="mailto:privacy@hyperdrift.io">privacy@hyperdrift.io</a>.</p>
    <p>Un problème de sécurité ? Écrivez à <a href="mailto:security@hyperdrift.io">security@hyperdrift.io</a>. Les informations attendues par les chercheurs figurent dans <a href="/.well-known/security.txt">/.well-known/security.txt</a>.</p>
  </main>;
}
