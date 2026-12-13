import {standings} from '../systems/standings.mjs';

export function fixtures(teams) {
  if (teams.length < 2 || teams.length > 16 || new Set(teams).size !== teams.length)
    throw new Error('Choose 2–16 different teams.');
  const ring = [...teams];
  if (ring.length % 2) ring.push(null);
  const games = [];
  for (let round = 0; round < ring.length - 1; round++) {
    for (let i = 0; i < ring.length / 2; i++) {
      const a = ring[i], b = ring.at(-1-i);
      if (a && b) games.push((round+i)%2 ? {home:b,away:a} : {home:a,away:b});
    }
    ring.splice(1,0,ring.pop());
  }
  return games;
}

export function seasonState({teams, results}) {
  const schedule = fixtures(teams);
  results.forEach(({home,away},i) => {
    if (home !== schedule[i]?.home || away !== schedule[i]?.away)
      throw new Error('Unexpected fixture');
  });
  return {next:schedule[results.length], rows:standings(teams,results), total:schedule.length};
}
