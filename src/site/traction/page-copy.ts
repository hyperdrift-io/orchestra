import type {Language,Panel} from './routes';

// Title and description of each Traction page: its metadata, its WebPage JSON-LD and its llms.txt line.
export const metadataCopy: Record<Panel,Record<Language,[string,string]>> = {
  traction:{en:['Traction','An AI growth team for early-stage companies. A seven-day trial includes your website review, one customer search and email drafts.'],fr:['Traction','Une équipe commerciale pour les jeunes entreprises. L’essai de sept jours comprend un premier avis sur votre site, une recherche de clients potentiels et un brouillon d’e-mail pour chacun.']},
  'how-it-works':{en:['How Traction works','Explore how Traction connects customer research, conversations, growth plans, market evidence and delivery.'],fr:['Comment fonctionne Traction','Découvrez comment Traction recherche des clients, prépare les e-mails et suit votre marché.']},
  partnership:{en:['Traction Partnership','Work with Hyperdrift on your app’s growth. Agree the customer work, scope and decisions together.'],fr:['Le partenariat Traction','Travaillez avec Hyperdrift sur la croissance de votre application. Ensemble, convenons des clients à approcher, du travail à mener et du rôle de chacun.']},
  'hd-os-example':{en:['HD OS','Connect engineering, hosting, security and support around your app, with growth coordinated through Traction.'],fr:['HD OS','Découvrez comment Traction utilise HD OS pour relier la relation client, le développement et les opérations.']},
};
