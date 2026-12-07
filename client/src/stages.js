// The stages of an application, in pipeline order, and the colour of each.
export const STATUSES = ['Wishlist', 'Applied', 'OA / Assessment', 'Interviewing', 'Offer', 'Rejected'];

// The forward path shown in the details view's stage bar. Rejected is separate.
export const PIPELINE = ['Wishlist', 'Applied', 'OA / Assessment', 'Interviewing', 'Offer'];

export const STAGE_COLORS = {
  'Wishlist': 'var(--stage-wishlist)',
  'Applied': 'var(--stage-applied)',
  'OA / Assessment': 'var(--stage-oa)',
  'Interviewing': 'var(--stage-interviewing)',
  'Offer': 'var(--stage-offer)',
  'Rejected': 'var(--stage-rejected)',
};

export const SHORT_NAMES = {
  'OA / Assessment': 'OA',
  'Interviewing': 'Interview',
};

export const TYPES = ['Internship', 'New grad', 'Co-op'];

// What the date on an application means at each stage.
export function dateLabel(status) {
  if (status === 'OA / Assessment') return 'OA due';
  if (status === 'Interviewing') return 'Interview';
  if (status === 'Offer') return 'Decide by';
  if (status === 'Rejected') return 'Date';
  return 'Apply by';
}
