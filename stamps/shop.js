// Everything the shop owner changes lives here: contacts, stamp types, sizes, inks.
// Edit a line, save the file, and the whole site follows.
const SHOP = {
  name: 'Marlow Stamps',
  phone: '+1 555 010 0142',
  whatsapp: '15550100142',            // digits only, with the country code
  email: 'orders@marlowstamps.example',
  hours: 'Monday to Saturday, 10:00 to 19:00',
  demo: true,                         // true: only shows the message. false: opens WhatsApp or email
  smallestLetter: 1.5,                // mm. Smaller letters get a warning

  // Sizes in millimetres. "round" is the diameter. "lines" is the most lines of text that fit.
  types: [
    { id: 'self', name: 'Self-inking', art: 'self',
      text: 'The ink pad is inside and refills itself after every print. Good for an office that stamps all day.',
      sizes: [{ w: 38, h: 14, lines: 3 }, { w: 47, h: 18, lines: 4 }, { w: 58, h: 22, lines: 5 }, { w: 60, h: 40, lines: 7 }, { round: 30, lines: 4 }, { round: 42, lines: 5 }] },
    { id: 'pre', name: 'Pre-inked', art: 'pre',
      text: 'The ink is already in the stamp. It prints quietly, with the finest detail, so it suits signatures.',
      sizes: [{ w: 40, h: 12, lines: 2 }, { w: 50, h: 20, lines: 4 }, { w: 60, h: 30, lines: 6 }, { round: 25, lines: 3 }] },
    { id: 'rubber', name: 'Rubber', art: 'rubber',
      text: 'A wooden handle and a separate ink pad. The simplest stamp, and it comes in the biggest sizes.',
      sizes: [{ w: 50, h: 20, lines: 4 }, { w: 70, h: 30, lines: 6 }, { w: 90, h: 50, lines: 8 }, { round: 40, lines: 5 }, { round: 50, lines: 6 }] },
  ],
  inks: [['Violet', '#4b2a9b'], ['Blue', '#1546b0'], ['Red', '#c01a2b'], ['Green', '#0b6b3f'], ['Black', '#1c1c20']],
};
