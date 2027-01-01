const PATHS = [
  'M3 11 12 4l9 7M6 10v10h12V10M10 20v-5h4v5',
  'M14 4h6v6L9 21l-6-6ZM6 12l6 6',
  'M9 4h6l-2 4c5 2 7 6 7 8 0 3-3 4-8 4s-8-1-8-4c0-2 2-6 7-8Z',
  'M4 20V10M10 20V4M16 20v-7M22 20H2',
  'M5 3l3 5a8 8 0 0 1 8 0l3-5 1 9a8 8 0 1 1-16 0ZM8 13l3 1M16 13l-3 1M9 17h6',
];
export const Icon = ({ i }: { i: number }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d={PATHS[i]} />
  </svg>
);
