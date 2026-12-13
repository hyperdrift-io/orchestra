import {metadata as siteMetadata} from '@/site/metadata';
import {SystemGraph} from '@/home/components/SystemGraph';
import '@/../public/assets/home.css';
import {TeamExperience} from '@/site/TeamExperience';
export const metadata={
  title:{absolute:'Hyperdrift | Traction for early-stage companies'},
  description:'Traction helps early-stage companies find potential customers and decide how to approach them. Explore the seven-day trial.',
  openGraph:{...siteMetadata.openGraph,url:'https://hyperdrift.io/'},alternates:{canonical:'/'}};
export default function Page(){return <main><section className="home-experience"><div id="home-root"><SystemGraph/></div></section><TeamExperience/></main>}
