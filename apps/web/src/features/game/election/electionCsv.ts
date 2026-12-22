import { ELECTION_PARTIES, type ElectionCountFrame, type PartyId } from '@republica/game-engine';

export interface CsvHeadings {
  district: string;
  total: string;
  leader: string;
  national: string;
  simulated: string;
  partyName: (party: PartyId) => string;
}

function csvCell(value: string | number): string {
  if (typeof value === 'number') return String(value);
  const safe = /^[=+@-]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function electionCsv(frame: ElectionCountFrame, headings: CsvHeadings): string {
  const header = [
    'ID',
    headings.district,
    ...ELECTION_PARTIES.map(headings.partyName),
    headings.total,
    headings.leader,
    headings.simulated,
  ];
  const rows = frame.districts.map((district) => [
    district.id,
    district.name,
    ...ELECTION_PARTIES.map((party) => district.votes[party]),
    district.counted,
    district.leader ? headings.partyName(district.leader) : '',
    'true',
  ]);
  rows.push([
    'TOTAL',
    headings.national,
    ...ELECTION_PARTIES.map((party) => frame.votes[party]),
    frame.counted,
    frame.leader ? headings.partyName(frame.leader) : '',
    'true',
  ]);
  return '\uFEFF' + [header, ...rows].map((row) => row.map(csvCell).join(';')).join('\r\n') + '\r\n';
}

export function downloadElectionCsv(frame: ElectionCountFrame, headings: CsvHeadings): void {
  const url = URL.createObjectURL(
    new Blob([electionCsv(frame, headings)], { type: 'text/csv;charset=utf-8' }),
  );
  const anchor = document.createElement('a');
  try {
    anchor.href = url;
    anchor.download = 'escrutinio-republica-en-llamas.csv';
    document.body.appendChild(anchor);
    anchor.click();
  } finally {
    anchor.remove();
    URL.revokeObjectURL(url);
  }
}
