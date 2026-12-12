const paths = {
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  bus: 'M6 4h12v12H6zM6 10h12M8 16v3M16 16v3',
  work: 'M4 8h16v11H4zM9 8V5h6v3',
  heart: 'M12 20s-8-5-8-11a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z',
  key: 'M3 12a4 4 0 108 0 4 4 0 10-8 0M11 12h10M18 12v4',
  leaf: 'M12 21v-9M12 12C12 8 9 6 5 6c0 4 3 6 7 6zM12 12c0-4 3-7 7-7 0 4-3 7-7 7z',
  people: 'M6 8a3 3 0 106 0 3 3 0 10-6 0M3 20c0-8 12-8 12 0M16 5a3 3 0 010 6M18 14c2 1 3 3 3 6',
  shield: 'M12 3l8 3c0 8-3 12-8 15-5-3-8-7-8-15zM8 12l3 3 5-5',
  moon: 'M20 15A9 9 0 019 4a8.5 8.5 0 1011 11z',
  chat: 'M4 5h16v11H9l-5 4z M8 9h8 M8 12h5',
  star:'M12 3l3 6 6 1-4.500 4 1 6-5.500-3-5.500 3 1-6L3 10l6-1z',
}

export default function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
