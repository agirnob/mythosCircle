/** Editorial fixture only. Never connected to a campaign or an inference endpoint. */
export type DemoEntity = {
  id: string
  kind: 'character' | 'faction' | 'place'
  name: string
  description: string
  detail: string
  secret: string
}
const id = (n: number) => `${'01J'.padEnd(22, '0')}${String(n).padStart(4, '0')}`
const groups = [
  {
    name: 'The Royal Guard',
    description: 'Keep the crown standing, even as trust in its ruler falls.',
    detail:
      'Sworn to protect King Aldren. The guard controls the palace gates and river checkpoints.',
    secret: 'Captain Vey has evidence that guild wagons carried weapons beneath grain sacks.',
    places: [
      [
        'Crownwatch Keep',
        'The royal seat above the river. The council meets here at dawn.',
        'A sealed stair connects the throne room to the old river road.',
      ],
      [
        'The Iron Gate',
        'Guard checkpoint on the eastern trade road.',
        'A confiscated shipment bears the Silver Compact seal.',
      ],
    ],
    people: [
      [
        'Captain Mara Vey',
        'Commander of the Royal Guard',
        'Protect the city without becoming the king’s instrument of repression.',
        'Keeps a copy of the guild shipping ledger hidden at the Iron Gate.',
      ],
      [
        'King Aldren',
        'A ruler facing an empty treasury',
        'Keep the crown intact until the spring harvest.',
        'Promised the Silver Compact exclusive river rights to finance the guard.',
      ],
      [
        'Ser Joren Ash',
        'Keeper of the palace gates',
        'Find the courier who disappeared during the flood.',
        'Let a Lantern courier leave the keep without recording her name.',
      ],
      [
        'Ilya Reed',
        'Young checkpoint officer',
        'Earn Mara’s trust by exposing the illicit cargo.',
        'Her brother works for the merchant guild.',
      ],
    ],
  },
  {
    name: 'The Silver Compact',
    description: 'The merchant guild that keeps the river trade moving.',
    detail:
      'Controls grain contracts, barges and city credit. Publicly loyal to the crown; privately funds the Lantern Assembly.',
    secret: 'Guildmaster Sella wants a council charter replacing the crown’s trade monopoly.',
    places: [
      [
        'The Counting House',
        'A marble ledger hall beside the docks.',
        'A false wall conceals payments to the Lantern Assembly.',
      ],
      [
        'Silver Quay',
        'Grain barges crowd this merchant harbour.',
        'Weapons arrived here under grain manifests.',
      ],
    ],
    people: [
      [
        'Sella Voss',
        'Guildmaster and creditor to the crown',
        'Win an elected trade council without stopping the river trade.',
        'Funds the Lantern Assembly through a charitable grain account.',
      ],
      [
        'Orrin Vale',
        'Guild quartermaster',
        'Keep the trade routes open through winter.',
        'Authorized the weapons shipment; Sella knows about the money, not the cargo.',
      ],
      [
        'Tamsin Reed',
        'Barge pilot and Ilya’s brother',
        'Pay off a family debt and leave the guild.',
        'Saw Orrin transfer crates to a Lantern boat.',
      ],
      [
        'Nera Flint',
        'Auditor of impossible accounts',
        'Find out where the charity fund really goes.',
        'Has copied three suspicious payments for Mara Vey.',
      ],
    ],
  },
  {
    name: 'The Lantern Assembly',
    description: 'A clandestine movement seeking a representative city council.',
    detail:
      'Organizes dock workers and distributes food. Its members disagree over whether rebellion must become violent.',
    secret: 'A quiet alliance with the Silver Compact funds its relief kitchens.',
    places: [
      [
        'The Lantern Cellar',
        'An old brewery now used for secret meetings.',
        'A cabinet holds a draft council charter signed by Sella and Fen.',
      ],
      [
        'Ashmarket',
        'A public square of food stalls and crowded tenements.',
        'Relief kitchens pass messages inside bread deliveries.',
      ],
    ],
    people: [
      [
        'Fen Darrow',
        'Speaker for the Lantern Assembly',
        'Force a charter vote without a civil war.',
        'Signed a private alliance with Sella Voss.',
      ],
      [
        'Rook Halden',
        'A restless organizer',
        'Arm the dock workers before the next guard raid.',
        'Received Orrin’s weapons without telling Fen.',
      ],
      [
        'Ada Wren',
        'Courier with a perfect memory',
        'Keep the Assembly’s routes safe.',
        'Knows Joren allowed her to escape the keep.',
      ],
      [
        'Brother Pell',
        'Keeper of the relief kitchens',
        'Feed families on both sides of the conflict.',
        'Would expose Rook’s weapons to prevent a massacre.',
      ],
    ],
  },
  {
    name: 'The River Wardens',
    description: 'Independent ferrymasters who protect the valley’s waterways.',
    detail:
      'Maintain ferries and flood markers. They refuse both royal toll collectors and guild monopolies.',
    secret: 'Will support the Lantern charter only if river access remains common.',
    places: [
      [
        'Reedwater Crossing',
        'The last free ferry upstream of the city.',
        'Warden scouts track guild barges from the abandoned mill.',
      ],
      [
        'The Broken Weir',
        'A damaged flood barrier outside the walls.',
        'Its deliberate sabotage has not been proven.',
      ],
    ],
    people: [
      [
        'Edda Marsh',
        'First ferrymaster',
        'Keep the river free for villages and traders alike.',
        'Met Fen to negotiate a public-access clause.',
      ],
      [
        'Bram Low',
        'Keeper of the flood markers',
        'Repair the weir before spring rain.',
        'Found fresh tool marks below the waterline.',
      ],
      [
        'Cora Silt',
        'Warden scout',
        'Identify the midnight cargo boats.',
        'Recognized Tamsin aboard a weapon-laden barge.',
      ],
      [
        'Dain Holt',
        'Mediator between riverside villages',
        'Prevent the city from taking the villages’ grain.',
        'Carries a petition signed by twelve ferrymasters.',
      ],
    ],
  },
  {
    name: 'The Archive of Embers',
    description: 'Historians preserving the treaties the powerful prefer to forget.',
    detail:
      'Maintains flood records, civic charters and royal succession documents. Offers evidence, not political endorsements.',
    secret: 'The founding charter already permits a council under an insolvent crown.',
    places: [
      [
        'Ember Archive',
        'A fireproof library beneath a former temple.',
        'The founding charter sits in a locked treaty cabinet.',
      ],
      [
        'Saint Orra’s Steps',
        'A public stair where scribes read city notices.',
        'A coded mark identifies safe correspondence for the Archive.',
      ],
    ],
    people: [
      [
        'Archivist Ysra',
        'Keeper of the founding charter',
        'Make the charter public before blood is spilled.',
        'Has verified the crown’s insolvency clause.',
      ],
      [
        'Lucan Mere',
        'Scholar of royal succession',
        'Find a lawful route through the crisis.',
        'There is no verified successor named in the current records.',
      ],
      [
        'Pip Alder',
        'Apprentice scribe',
        'Prove the copied grain ledgers are authentic.',
        'Recognized Nera’s handwriting on an anonymous ledger.',
      ],
      [
        'Orsa Bell',
        'Conservator of flood records',
        'Discover whether the weir failure was deliberate.',
        'Old reports describe the same tool marks; they do not name a culprit.',
      ],
    ],
  },
  {
    name: 'The Briar Court',
    description: 'Landed families whose orchards supply the city.',
    detail:
      'Controls the upland estates. Fears both guild monopoly and the Assembly’s demands for land reform.',
    secret: 'Lady Thorne hopes a succession crisis will restore the families’ tax privileges.',
    places: [
      [
        'Briar Hall',
        'A fortified manor among winter orchards.',
        'Private council notes discuss exploiting a royal succession crisis.',
      ],
      [
        'The Old Orchard Road',
        'An upland route beyond the guard checkpoints.',
        'Briar riders quietly escort grain past the royal tolls.',
      ],
    ],
    people: [
      [
        'Lady Elian Thorne',
        'Voice of the Briar Court',
        'Recover the families’ lost tax privileges.',
        'Would benefit politically from a succession crisis, but no murder plot is established.',
      ],
      [
        'Havel Thorn',
        'Steward of the winter stores',
        'Keep estate workers fed while prices rise.',
        'Sends unrecorded grain to Pell’s kitchens.',
      ],
      [
        'Mina Fenn',
        'Orchard envoy',
        'Negotiate an end to the river tolls.',
        'Has a draft trade agreement with Edda Marsh.',
      ],
      [
        'Ser Odo Grey',
        'Captain of the upland riders',
        'Protect villages from reprisals.',
        'Refused Lady Thorne’s request to watch the king’s carriage.',
      ],
    ],
  },
]
export const demoEntities: DemoEntity[] = []
export const demoEdges: { source: string; target: string; label: string }[] = []
for (const [g, group] of groups.entries()) {
  const faction = id(g * 7 + 1)
  demoEntities.push({
    id: faction,
    kind: 'faction',
    name: group.name,
    description: group.description,
    detail: group.detail,
    secret: group.secret,
  })
  group.places.forEach((p, i) => {
    const place = id(g * 7 + 2 + i)
    demoEntities.push({
      id: place,
      kind: 'place',
      name: p[0]!,
      description: p[1]!,
      detail: `${group.name} operates here. ${p[1]}`,
      secret: p[2]!,
    })
    demoEdges.push({ source: faction, target: place, label: 'operates at' })
  })
  group.people.forEach((p, i) => {
    const person = id(g * 7 + 4 + i)
    demoEntities.push({
      id: person,
      kind: 'character',
      name: p[0]!,
      description: p[1]!,
      detail: p[2]!,
      secret: p[3]!,
    })
    demoEdges.push(
      { source: person, target: faction, label: 'member of' },
      { source: person, target: id(g * 7 + 2 + (i % 2)), label: 'found at' },
    )
  })
}
export const findDemo = (name: string) => demoEntities.find((e) => e.name === name)!
for (const [a, b, label] of [
  ['The Royal Guard', 'The Silver Compact', 'distrusts: concealed weapons'],
  ['The Silver Compact', 'The Lantern Assembly', 'secretly funds'],
  ['Captain Mara Vey', 'Nera Flint', 'receives evidence from'],
  ['Sella Voss', 'Fen Darrow', 'signed a secret charter with'],
  ['Tamsin Reed', 'Ilya Reed', 'sibling of'],
  ['The River Wardens', 'The Lantern Assembly', 'negotiating with'],
  ['The Archive of Embers', 'The Royal Guard', 'holds founding charter for'],
  ['The Briar Court', 'The Silver Compact', 'opposes monopoly of'],
  ['Havel Thorn', 'Brother Pell', 'secretly supplies'],
])
  demoEdges.push({ source: findDemo(a!).id, target: findDemo(b!).id, label: label! })
export const demoHistory = [
  {
    title: 'The winter flood',
    date: 'Before play',
    text: 'The Broken Weir failed. Grain prices rose and the crown borrowed from the Silver Compact.',
    refs: ['The Broken Weir', 'King Aldren', 'The Silver Compact'],
  },
  {
    title: 'Session 1 · A ledger in the rain',
    date: 'First session',
    text: 'The party recovered Nera’s copied ledger at the Iron Gate and delivered it to Captain Mara Vey.',
    refs: ['Nera Flint', 'The Iron Gate', 'Captain Mara Vey'],
  },
  {
    title: 'Session 2 · Bread and lanterns',
    date: 'Second session',
    text: 'Brother Pell introduced the party to Fen. The party learned about the guild alliance but promised to protect the relief kitchens.',
    refs: ['Brother Pell', 'Fen Darrow', 'The Lantern Assembly'],
  },
  {
    title: 'Session 3 · The forgotten charter',
    date: 'Latest session',
    text: 'Ysra showed the party the insolvency clause. They agreed to seek a public hearing rather than release the weapons shipment to Rook.',
    refs: ['Archivist Ysra', 'Rook Halden', 'Ember Archive'],
  },
]
export const demoQuestions = [
  {
    question: 'Who would benefit from the king’s death?',
    answer:
      'Lady Thorne hopes a succession crisis would restore her families’ tax privileges. That is a motive to exploit instability, not evidence of a murder plot. No killer or lawful successor is established.',
    refs: ['Lady Elian Thorne', 'Lucan Mere'],
  },
  {
    question: 'Which factions are secretly allied?',
    answer:
      'The Silver Compact quietly funds the Lantern Assembly. Sella and Fen signed a draft council charter. The River Wardens are still negotiating; an alliance with them is not yet established.',
    refs: ['The Silver Compact', 'Sella Voss', 'Fen Darrow', 'The River Wardens'],
  },
  {
    question: 'Why does the guard distrust the merchant guild?',
    answer:
      'Mara has evidence of weapons hidden in guild grain wagons. Orrin authorized the cargo and Rook received it. Sella knows about the funding, but the fixture does not establish that she knew about the weapons.',
    refs: ['Captain Mara Vey', 'Orrin Vale', 'Rook Halden', 'Sella Voss'],
  },
  {
    question: 'What happened during the last session?',
    answer: demoHistory[3]!.text,
    refs: demoHistory[3]!.refs,
  },
  {
    question: 'What does Mara know about the rebellion?',
    answer:
      'Mara has the shipping ledger and has received evidence from Nera. Her profile does not establish that she knows about the secret charter or Sella’s funding agreement.',
    refs: ['Captain Mara Vey', 'Nera Flint', 'The Lantern Assembly'],
  },
  {
    question: 'Who is connected to the Iron Gate?',
    answer:
      'The Royal Guard operates the checkpoint. King Aldren and Ilya Reed are linked to it in the directory. Mara’s hidden ledger and the party’s first session also connect the gate to the weapons investigation.',
    refs: ['The Iron Gate', 'The Royal Guard', 'King Aldren', 'Ilya Reed', 'Captain Mara Vey'],
  },
]
