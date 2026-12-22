export default function ArrowIcon({ backwards = false }: { backwards?: boolean }) {
  return <svg aria-hidden="true" className={`academy-arrow${backwards ? ' academy-arrow-back' : ''}`} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h17m-6-6 6 6-6 6"/></svg>
}
