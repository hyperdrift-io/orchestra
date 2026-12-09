import {frenchTractionShareImage} from '@/lib/share-metadata';
import {pageMetadata} from '@/lib/site-metadata';

const base = pageMetadata('Confidentialité','Ce site fonctionne sans cookies. Les pages vues sont comptées à chaque chargement avec PostHog, hébergé dans l’Union européenne. Aucune session n’est enregistrée.','/fr/confidentialite');

export const metadata = {
  ...base,
  alternates:{canonical:'/fr/confidentialite',languages:{en:'/privacy',fr:'/fr/confidentialite'}},
  openGraph: {...base.openGraph, locale: 'fr_FR', images: [frenchTractionShareImage]},
  twitter: {...base.twitter, images: [frenchTractionShareImage]},
};

/** A straight translation of /privacy: each sentence states the same verified flow, nothing added or removed. */
export default function Page() {
  return <main className="pilot-fr pilot-privacy">
    <h1>Confidentialité</h1>
    <p>Ce site fonctionne sans cookies. Les pages vues sont comptées à chaque chargement avec PostHog, hébergé dans l’Union européenne. Aucune session n’est enregistrée.</p>
    <p>Tant que l’onglet reste ouvert, le site conserve un jeton aléatoire et mémorise le lien de campagne ou la page Hyperdrift à l’origine de la visite, pour que les pages lues comptent comme une seule visite et qu’une demande puisse indiquer d’où elle vient. Les deux sont conservés dans le stockage de session et disparaissent à la fermeture de l’onglet ; rien ne relie une visite à la suivante.</p>
    <p>Une invitation personnelle que nous envoyons par e-mail porte une référence qui ne contient aucun nom. La visite, et le lancement de Traction depuis la page de l’invitation, sont rattachés à cette référence pour que nous sachions si l’invitation a été utile.</p>
    <p>Un lien depuis un tableau Traction vers ce site transmet le nom de l’application sur Traction et rien d’autre, pour que nous sachions de quel tableau vient la demande. Ce nom accompagne la visite et tout message envoyé depuis celle-ci.</p>
    <p>Quand une personne nous écrit, son nom, son adresse e-mail et son message arrivent dans la boîte mail de Yann pour que nous puissions répondre. Une copie de sa demande reste sur notre serveur pour en assurer le suivi, et la réception d’un message est enregistrée avec les autres événements du site.</p>
    <p>Hyperdrift Limited, société n° 16638188, 4 Rope Street, London SE16 7TE, est le responsable du traitement. Les questions sur les données personnelles s’adressent à <a href="mailto:privacy@hyperdrift.io">privacy@hyperdrift.io</a>.</p>
    <p>Un problème de sécurité à signaler ? L’adresse est <a href="mailto:security@hyperdrift.io">security@hyperdrift.io</a>. Les informations qu’attendent les chercheurs se trouvent dans <a href="/.well-known/security.txt">/.well-known/security.txt</a>.</p>
  </main>;
}
