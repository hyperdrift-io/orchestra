import {type CSSProperties} from 'react';
import {organisations} from './organisations';
import './styles/team-experience.css';

export function TeamExperience() {
  return <section className="team-experience" aria-labelledby="experience-heading">
    <h2 id="experience-heading">Experience our team brings</h2>
    <ul>
      {organisations.map(([file,name]) => <li key={file}>
        <span role="img" aria-label={name} style={{'--logo': `url(/assets/about-logos/${file}.png)`} as CSSProperties}/>
        {file==='vodafonethree' && <small aria-hidden="true">via Tecknuovo</small>}
      </li>)}
    </ul>
  </section>;
}
