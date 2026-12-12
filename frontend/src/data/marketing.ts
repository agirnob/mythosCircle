/** Edit copy and genuine proof here; no experiment platform or invented evidence. */
export const marketing = {
  demoCta: 'Explore a Demo World',
  subhead:
    'Keep your characters, factions, locations, and campaign history connected. Spend less of your preparation finding the story, and more of it deciding what happens next.',
  video: { src: '', poster: '', captions: '' },
  testimonials: [] as { quote: string; name: string; context: string }[],
}
export const faqs = [
  [
    'What is Mythos Circle, and who is it for?',
    'A campaign management platform for living, interconnected worlds. It is built for GMs and worldbuilders keeping track of recurring characters, factions, places and a continuing story.',
  ],
  [
    'Is it only for Dungeons & Dragons?',
    'No. World records and relationships are not tied to a rules system. Some character generation and stat block features use D&D 5E conventions.',
  ],
  [
    'Can I bring an existing campaign?',
    'Yes, gradually: create a world, add characters manually and connect existing records. General campaign import from Markdown, CSV, Obsidian or Notion is not available. There is no need to migrate everything before trying one session.',
  ],
  [
    'Do I need to use AI?',
    'Browsing, journals, editing profiles, manual character creation and relationship editing do not require generation. Guided world building and drafting new factions or places use AI.',
  ],
  [
    'How does Ask the World work with canon?',
    'It uses available world context to draft characters, factions or places as proposals. You can review, edit, accept or reject them. It is not currently a lore question-answering service. AI may make mistakes; review what it produces.',
  ],
  [
    'Can generated content become canon automatically?',
    'Ask the World proposals wait for acceptance. Guided world generation and character creation can commit results directly. Review the workflow you choose; not every generation path has a proposal queue.',
  ],
  [
    'Can I export my world?',
    'Worlds can be exported as JSON, Markdown or HTML. Individual character exports include additional VTT formats. Export from the authenticated world or profile; the public demo does not contain your campaign.',
  ],
  [
    'Who owns my campaign information?',
    'The product does not require you to publish your campaign. Formal content rights and service terms have not yet been published; please review the data practices page before entrusting sensitive or irreplaceable material.',
  ],
  [
    'Is my campaign private? Can my players join?',
    'Campaign APIs restrict access to their owner’s authenticated account. Shared player accounts, invitations and public campaign sharing are not available. Keep GM secrets in your private workspace.',
  ],
  [
    'Is Mythos Circle free?',
    'There is currently no checkout or payment system in the application. Long-term pricing and service limits have not been published; permanent unlimited free access is not promised.',
  ],
  [
    'Can I choose an AI model or use my own API key?',
    'Model endpoints and provider credentials are configured by the instance operator. Hosted users do not have a personal API-key settings screen. Self-operated deployments can configure supported providers.',
  ],
  [
    'Is self-hosting available?',
    'The repository includes Docker deployment and backup instructions. No open-source license file was found in the current repository; source availability should not be interpreted as a license grant.',
  ],
  [
    'Does this replace Foundry VTT or Roll20?',
    'No. Mythos Circle organizes campaign knowledge and preparation. It does not provide their shared tabletop, maps, player sessions or game automation.',
  ],
  [
    'How do deletion and AI processing work?',
    'You can delete a campaign after confirming its title. There is no self-service account deletion screen. AI requests send relevant content to the instance’s configured provider; provider retention and training practices depend on that provider. See data practices for the limits.',
  ],
  [
    'How can I give feedback?',
    'Explore the demo, then use the optional feedback form below. You can also open an issue in the repository. Please keep campaign secrets out of public issues.',
  ],
]
