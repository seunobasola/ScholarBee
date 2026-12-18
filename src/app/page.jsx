import OpportunityExplorer from '../components/OpportunityExplorer.jsx';
import { OPPORTUNITIES } from '../data/opportunities.js';

export default function HomePage() {
  return <OpportunityExplorer seed={OPPORTUNITIES} />;
}
