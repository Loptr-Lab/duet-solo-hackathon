/* PIXIE's bounded local opening guidance. It reads only the validated move. */
window.PIXIE_OPENING_COACHING = Object.freeze({
  e2e4: Object.freeze({
    id: 'kings-pawn',
    name: "King's Pawn",
    objective: 'central control',
    tip: 'In traditional chess, the King’s Pawn opening is associated with central control. In DUET, also consider how Rebirth’s Veil and Death’s Sanctuary influence your positioning.'
  }),
  d2d4: Object.freeze({
    id: 'queens-pawn',
    name: "Queen's Pawn",
    objective: 'positional control',
    tip: 'In traditional chess, the Queen’s Pawn opening is associated with positional control. In DUET, also consider how Rebirth’s Veil and Death’s Sanctuary influence your positioning.'
  }),
  g1f3: Object.freeze({
    id: 'reti',
    name: 'Réti',
    objective: 'knight development',
    tip: 'In traditional chess, the Réti opening develops the knight while keeping central choices open. In DUET, consider how Rebirth’s Veil and Death’s Sanctuary influence the position.'
  }),
  c2c4: Object.freeze({
    id: 'english',
    name: 'English',
    objective: 'flank control',
    tip: 'In traditional chess, the English opening is associated with flank control. In DUET, consider how Rebirth’s Veil and Death’s Sanctuary influence the position.'
  }),
  e7e5: Object.freeze({
    id: 'kings-pawn-response',
    name: "King's Pawn response",
    objective: 'central control',
    tip: 'In traditional chess, answering a King’s Pawn opening with this central pawn move contests the center. In DUET, also consider how Rebirth’s Veil and Death’s Sanctuary influence your positioning.'
  }),
  d7d5: Object.freeze({
    id: 'queens-pawn-response',
    name: "Queen's Pawn response",
    objective: 'central control',
    tip: 'In traditional chess, this Queen’s Pawn response contests central space. In DUET, also consider how Rebirth’s Veil and Death’s Sanctuary influence your positioning.'
  }),
  g8f6: Object.freeze({
    id: 'knight-response',
    name: 'Knight development',
    objective: 'knight development',
    tip: 'In traditional chess, developing the knight toward the center supports flexible defense. In DUET, consider how Rebirth’s Veil and Death’s Sanctuary influence the position.'
  }),
  c7c5: Object.freeze({
    id: 'sicilian-response',
    name: 'Sicilian response',
    objective: 'flank counterplay',
    tip: 'In traditional chess, the Sicilian response challenges central control from the flank. In DUET, consider how Rebirth’s Veil and Death’s Sanctuary influence your positioning.'
  })
});
