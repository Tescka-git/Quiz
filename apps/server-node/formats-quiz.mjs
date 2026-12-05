/** Série de répétition jouable avec les formats compatibles avec le moteur actuel. */
export const formatsTitle='Répétition — les formats';

const entries=[
  {text:'Combien de faces a un cube ?',choices:[['4','Quatre'],['6','Six'],['8','Huit'],['12','Douze']],correctOption:'6'},
  {text:'La Lune tourne autour de la Terre.',format:'boolean',correctOption:'true'},
  {text:'Un triangle a quatre côtés.',format:'boolean',correctOption:'false'},
];
const booleanChoices=[['true','Vrai'],['false','Faux']];
export const formatsQuestions=entries.map(({text,format,choices,correctOption},index)=>({
  id:'formats-'+(index+1),text,...(format?{format}:{}),
  choices:(choices||booleanChoices).map(([id,label])=>({id,text:label})),
  correctOption,durationMs:30000,maxPoints:1000,scoring:'fixed',
}));
