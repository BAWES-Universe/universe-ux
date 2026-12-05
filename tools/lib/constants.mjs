// One place for the words the platform uses. The record schemas in schema/ and the viewer use the same words.
// Source: docs/decision-record (v3.1) sections 4, 6 and 8.

export const AREA_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

// Evidence ladder, lowest to highest. A record claims the highest one it can back with evidence.
export const STATUSES = ['Discovered', 'Observed', 'Interactive', 'Checked', 'Verified live'];

// Flags sit beside the status. "Unknown" is not a flag: it is a listed gap (see `unknowns`).
export const FLAGS = ['Missing', 'Stale', 'Approved exception', 'Unclassified'];

// How a picture or render was made. Always visible, never dropped.
export const EVIDENCE_LABELS = ['CAPTURED', 'BUILT RENDER', 'RECONSTRUCTED', 'MOCK'];

// Which side of the product a step or journey describes.
export const MATURITIES = ['Today', 'Proposed', 'Candidate'];
// Every value a record may carry. The index and the export advertise all of them.
export const ALL_MATURITIES = [...MATURITIES, 'Superseded', 'Unreviewed'];

// Results are never flattened. "first pass" is the only result that counts as Checked.
export const CHECK_RESULTS = ['first pass', 'passed on retry', 'failed', 'skipped', 'known gap', 'manual', 'not run'];

export const CLASSES = ['Fact', 'Polish', 'Ordinary', 'High impact'];

export const KINDS = ['surface', 'state', 'transition', 'journey'];
// Short code inside an id, so an id says what it is: B-st-draft-with-attachment
export const KIND_CODE = { surface: 's', state: 'st', transition: 't', journey: 'j' };

export const RESERVED_AUTHORITIES = ['money', 'default', 'merge', 'release', 'privacy', 'permissions', 'code-contribution'];

export const REVISION_KEYS = ['platform', 'game', 'orbit', 'data', 'browser', 'settings'];

export const INDEX_VERSION = 1;

export const ID_PATTERN = '^[A-L]-(s|st|t|j)-[a-z0-9]+(-[a-z0-9]+)*$';
