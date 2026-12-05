/** Série de répétition jouable avec les formats compatibles avec le moteur actuel. */
export const formatsTitle='Répétition — les formats';

const entries=[
  {text:'Combien de faces a un cube ?',choices:[['4','Quatre'],['6','Six'],['8','Huit'],['12','Douze']],correctOption:'6'},
  {text:'La Lune tourne autour de la Terre.',format:'boolean',correctOption:'true'},
  {text:'Un triangle a quatre côtés.',format:'boolean',correctOption:'false'},
  {text:'Quelles planètes sont rocheuses ?',choices:[['mercure','Mercure'],['venus','Vénus'],['neptune','Neptune'],['saturne','Saturne']],
    correctOptions:['mercure','venus']},
  {text:'Rangez ces durées de la plus courte à la plus longue.',sequence:'order',
    choices:[['jour','Une journée'],['minute','Une minute'],['heure','Une heure']],correctOptions:['minute','heure','jour']},
  {text:'Associez chaque animal à son milieu.',sequence:'pairs',prompts:['Requin','Chameau','Grenouille'],
    choices:[['mare','Mare'],['foret','Forêt'],['ocean','Océan'],['desert','Désert']],correctOptions:['ocean','desert','mare']},
  {text:'Quelle est la capitale du Portugal ?',choices:[],acceptedTexts:['Lisbonne','Lisboa']},
  {text:'Placez un repère sur Madagascar.',choices:[],target:[0.57,0.43],
    media:{kind:'image',url:'/media/apollo17.jpg',alt:'Vue de la Terre prise par Apollo 17'}},
  {text:'Quel continent occupe le centre de cette photo ?',choices:[['afrique','Afrique'],['europe','Europe'],['asie','Asie'],['amerique','Amérique']],
    correctOption:'afrique',media:{kind:'image',url:'/media/apollo17.jpg',alt:'Vue de la Terre prise par Apollo 17'}},
  {text:'Combien de notes entendez-vous ?',choices:[['une','Une'],['deux','Deux'],['trois','Trois'],['quatre','Quatre']],
    correctOption:'trois',media:{kind:'audio',url:'/media/three-notes.wav'}},
  {text:'Combien de cercles s’agrandissent dans la vidéo ?',choices:[['deux','Deux'],['trois','Trois'],['quatre','Quatre'],['cinq','Cinq']],
    correctOption:'quatre',media:{kind:'video',url:'/media/four-circles.mp4'}},
];
const booleanChoices=[['true','Vrai'],['false','Faux']];
export const formatsQuestions=entries.map(({text,format,choices,...settings},index)=>({
  id:'formats-'+(index+1),text,...(format?{format}:{}),
  choices:(choices||booleanChoices).map(([id,label])=>({id,text:label})),
  ...settings,
  durationMs:30000,maxPoints:1000,scoring:'fixed',
}));
