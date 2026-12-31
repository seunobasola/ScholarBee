import OpportunityExplorer from '../components/OpportunityExplorer.jsx';
import SubscribeForm from '../components/SubscribeForm.jsx';
import { OPPORTUNITIES } from '../data/opportunities.js';

export default function HomePage() {
  return (
    <>
      <OpportunityExplorer seed={OPPORTUNITIES} />
      <SubscribeForm />
    </>
  );
}
