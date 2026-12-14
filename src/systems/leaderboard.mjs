// Rank local match results. Only numbers leave this function, never names,
// provider identifiers, free text, birthdays or user-created team labels.
export function leaderboard(results){
  return results.filter(row=>row&&[row.scored,row.conceded,row.match].every(n=>Number.isSafeInteger(n)&&n>=0))
    .map(({match,scored,conceded})=>({match,scored,conceded}))
    .sort((a,b)=>(b.scored-b.conceded)-(a.scored-a.conceded)||b.scored-a.scored||a.match-b.match)
    .slice(0,10);
}
