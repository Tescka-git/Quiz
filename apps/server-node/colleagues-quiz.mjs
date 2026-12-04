/** Série de culture générale pour les essais entre collègues sur le serveur Node. */
export const colleaguesTitle = 'Culture générale — entre collègues';

const entries = [
  ['Combien de côtés a un hexagone ?', ['Cinq', 'Six', 'Sept', 'Huit'], 'b'],
  ['Quelle est la capitale du Portugal ?', ['Porto', 'Faro', 'Madrid', 'Lisbonne'], 'd'],
  ['Quel appareil les frères Lumière ont-ils utilisé pour projeter leurs premiers films ?', ['Le phonographe', 'Le kinétoscope', 'Le cinématographe', 'Le télégraphe'], 'c'],
  ['Quel est le symbole chimique de l’or ?', ['Au', 'Ag', 'Fe', 'O'], 'a'],
  ['Quel groupe interprète « Dancing Queen » ?', ['Queen', 'Bee Gees', 'Fleetwood Mac', 'ABBA'], 'd'],
  ['Au basket-ball, combien de joueurs d’une même équipe sont sur le terrain en jeu normal ?', ['Quatre', 'Cinq', 'Six', 'Sept'], 'b'],
  ['À quel pays associe-t-on le plat traditionnel appelé poutine ?', ['Belgique', 'Suisse', 'Canada', 'Irlande'], 'c'],
  ['Qui a peint La Nuit étoilée conservée au Museum of Modern Art de New York ?', ['Vincent van Gogh', 'Claude Monet', 'Salvador Dalí', 'Pablo Picasso'], 'a'],
  ['Que mesure une année-lumière ?', ['Une durée', 'Une température', 'Une vitesse', 'Une distance'], 'd'],
  ['Dans quel ordre les préfixes kilo, méga et giga se rangent-ils du plus petit au plus grand ?', ['Méga, kilo, giga', 'Kilo, méga, giga', 'Giga, méga, kilo', 'Kilo, giga, méga'], 'b'],
];

export const colleaguesQuestions = entries.map(([text, options, correctOption], index) => ({
  id: 'colleagues-' + (index + 1),
  text,
  choices: options.map((label, choice) => ({id: 'abcd'[choice], text: label})),
  correctOption,
  durationMs: 30000,
  maxPoints: 1000,
  scoring: 'speed',
}));
