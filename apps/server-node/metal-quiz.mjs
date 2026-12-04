/** Catalogue du quiz expérimental. Les réponses orales sont jugées par l’animateur. */
export const metalTitle='Metal en live';
const draft=[
  ['Quel groupe a sorti l’album Paranoid ?', ['Black Sabbath','Metallica','Slayer','Pantera'], 0],
  ['De quel pays vient Rammstein ?', ['Suède','Allemagne','Autriche','Finlande'], 1],
  ['Comment s’appelle la mascotte d’Iron Maiden ?', 'Eddie'],
  ['Quel morceau de Metallica ouvre l’album noir de 1991 ?', ['One','Battery','Enter Sandman','Fade to Black'], 2],
  ['Quel instrument jouait Lemmy dans Motörhead, en plus de chanter ?', ['La guitare','La batterie','Le clavier','La basse'], 3],
  ['Quel groupe français de métal a joué lors de la cérémonie d’ouverture des Jeux olympiques de Paris 2024 ?', 'Gojira'],
  ['Quel groupe interprète Chop Suey! ?', ['Korn','Slipknot','System of a Down','Sepultura'], 2],
  ['Quel groupe britannique a sorti Breaking the Law ?', ['Judas Priest','Deep Purple','Saxon','Def Leppard'], 0],
  ['Quel groupe texan a sorti l’album Vulgar Display of Power ?', 'Pantera'],
  ['Quel accessoire permet de jouer d’une seule grosse caisse avec les deux pieds ?', ['Double pédale','Métronome','Charleston','Cymbale ride'], 0],
];

export const metalQuestions=draft.map(([text,content,answer],index)=>{
  const oral=typeof content==='string';
  return {
    id:'metal-'+(index+1),text,durationMs:30000,maxPoints:1000,scoring:'speed',
    ...(oral?{
      oralAnswer:content,choices:[{id:'correct',text:content},{id:'incorrect',text:'Incorrect'}],correctOption:'correct',
    }:{
      choices:content.map((label,i)=>({id:'abcd'[i],text:label})),correctOption:'abcd'[answer],
    }),
  };
});
