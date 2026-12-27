// Prefetch the destination of a portal link on hover (spec 00 §4.3).
const RULES = JSON.stringify({
  prefetch: [{ where: { selector_matches: 'a[data-portal]' }, eagerness: 'moderate' }],
});

export function SpeculationRules() {
  return <script type="speculationrules" dangerouslySetInnerHTML={{ __html: RULES }} />;
}
