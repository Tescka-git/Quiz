/** Contenu du quiz familial ; privé à l’hôte, jamais servi comme ressource web. */
export const musicQuestions=[
  {id:'music-piano',text:'Quel instrument possède généralement des touches noires et blanches ?',choices:[{id:'guitare',text:'La guitare'},{id:'violon',text:'Le violon'},{id:'piano',text:'Le piano'},{id:'batterie',text:'La batterie'}],correctOption:'piano'},
  {id:'music-queen',text:'Quel chanteur était la voix du groupe Queen ?',choices:[{id:'elton',text:'Elton John'},{id:'freddie',text:'Freddie Mercury'},{id:'sting',text:'Sting'},{id:'bowie',text:'David Bowie'}],correctOption:'freddie'},
  {id:'music-abba',text:'Quel groupe a chanté « Dancing Queen » ?',choices:[{id:'abba',text:'ABBA'},{id:'beatles',text:'Les Beatles'},{id:'indochine',text:'Indochine'},{id:'daftpunk',text:'Daft Punk'}],correctOption:'abba'},
  {id:'music-piaf',text:'Quelle chanteuse est célèbre pour « La Vie en rose » ?',choices:[{id:'france',text:'France Gall'},{id:'celine',text:'Céline Dion'},{id:'angele',text:'Angèle'},{id:'edith',text:'Édith Piaf'}],correctOption:'edith'},
  {id:'music-happy',text:'Qui chante « Happy », le tube sorti en 2013 ?',choices:[{id:'bruno',text:'Bruno Mars'},{id:'stromae',text:'Stromae'},{id:'pharrell',text:'Pharrell Williams'},{id:'mika',text:'Mika'}],correctOption:'pharrell'},
  {id:'music-beatles',text:'De quelle ville anglaise sont originaires les Beatles ?',choices:[{id:'londres',text:'Londres'},{id:'liverpool',text:'Liverpool'},{id:'manchester',text:'Manchester'},{id:'bristol',text:'Bristol'}],correctOption:'liverpool'},
  {id:'music-bolero',text:'Qui a composé le « Boléro » créé en 1928 ?',choices:[{id:'ravel',text:'Maurice Ravel'},{id:'debussy',text:'Claude Debussy'},{id:'bizet',text:'Georges Bizet'},{id:'satie',text:'Erik Satie'}],correctOption:'ravel'},
  {id:'music-trombone',text:'Quel instrument utilise une coulisse pour changer de note ?',choices:[{id:'trompette',text:'La trompette'},{id:'clarinette',text:'La clarinette'},{id:'cor',text:'Le cor'},{id:'trombone',text:'Le trombone'}],correctOption:'trombone'},
  {id:'music-daft',text:'Quel duo a sorti l’album « Random Access Memories » ?',choices:[{id:'air',text:'Air'},{id:'justice',text:'Justice'},{id:'daft',text:'Daft Punk'},{id:'chemical',text:'The Chemical Brothers'}],correctOption:'daft'},
  {id:'music-solfege',text:'Quelle note vient juste après fa dans la gamme ascendante de do majeur ?',choices:[{id:'mi',text:'Mi'},{id:'sol',text:'Sol'},{id:'la',text:'La'},{id:'si',text:'Si'}],correctOption:'sol'}
].map(q=>({...q,durationMs:30000,maxPoints:1000,scoring:'fixed'}));

export const musicQuestions2=[
  {id:'music2-guitare',text:'Combien de cordes possède généralement une guitare classique ?',choices:[{id:'quatre',text:'Quatre'},{id:'six',text:'Six'},{id:'huit',text:'Huit'},{id:'douze',text:'Douze'}],correctOption:'six'},
  {id:'music2-pop',text:'Quel artiste est surnommé le « King of Pop » ?',choices:[{id:'prince',text:'Prince'},{id:'elvis',text:'Elvis Presley'},{id:'stevie',text:'Stevie Wonder'},{id:'michael',text:'Michael Jackson'}],correctOption:'michael'},
  {id:'music2-stromae',text:'Qui interprète « Alors on danse » ?',choices:[{id:'soprano',text:'Soprano'},{id:'orelsan',text:'Orelsan'},{id:'stromae',text:'Stromae'},{id:'kendji',text:'Kendji Girac'}],correctOption:'stromae'},
  {id:'music2-vivaldi',text:'Quel compositeur a écrit « Les Quatre Saisons » ?',choices:[{id:'vivaldi',text:'Antonio Vivaldi'},{id:'mozart',text:'Wolfgang Amadeus Mozart'},{id:'beethoven',text:'Ludwig van Beethoven'},{id:'chopin',text:'Frédéric Chopin'}],correctOption:'vivaldi'},
  {id:'music2-boheme',text:'Quel chanteur interprète « La Bohème » ?',choices:[{id:'brel',text:'Jacques Brel'},{id:'aznavour',text:'Charles Aznavour'},{id:'brassens',text:'Georges Brassens'},{id:'trenet',text:'Charles Trenet'}],correctOption:'aznavour'}
].map(q=>({...q,durationMs:30000,maxPoints:1000,scoring:'fixed'}));
