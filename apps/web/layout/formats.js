/** Contenu et interactions de l’atelier local. Les barèmes de démonstration restent hors du moteur. */
export const examples={
  pair:{title:'Associez chaque animal à son milieu.',kind:'Choisissez un milieu pour chaque animal',
    left:['Requin','Chameau','Grenouille'],right:['Mare','Forêt','Océan','Désert'],matches:[2,3,0]},
  order:{title:'Rangez ces durées de la plus courte à la plus longue.',kind:'Déplacez les éléments, puis validez',
    items:['Une minute','Une heure','Une journée'],initialOrder:[2,0,1]},
  pin:{title:'Placez un repère sur Madagascar.',kind:'Touchez l’image, puis validez',image:'/media/apollo17.jpg',
    alt:'Vue de la Terre prise par Apollo 17',position:[0.57,0.43]},
  photo:{title:'Quel continent occupe le centre de cette photo ?',kind:'Touchez pour répondre',image:'/media/apollo17.jpg',
    alt:'Vue de la Terre prise par Apollo 17',choices:['Afrique','Europe','Asie','Amérique'],correct:[0]},
  video:{title:'Combien de cercles s’agrandissent dans la vidéo ?',kind:'Regardez la vidéo, puis répondez',
    video:'/media/four-circles.mp4',choices:['Deux','Trois','Quatre','Cinq'],correct:[2]},
  oral:{title:'Quelle planète est la plus proche du Soleil ?',kind:'Attendez que le buzzer soit armé',correctText:'Mercure'},
  ai:{title:'Citez les deux premières planètes à partir du Soleil.',kind:'Saisissez les deux noms, puis validez',
    correctText:'Mercure et Vénus',accepted:['mercure et venus','venus et mercure']},
};

function option(value,label,selected,disabled){
  return `<option value="${value}" ${selected?'selected':''} ${disabled?'disabled':''}>${label}</option>`;
}

function oralControls({oralState,oralExcluded,oralStarted,paused}){
  const waiting=oralState==='waiting';
  const buzzed=oralState==='buzzed';
  const status=buzzed?'Camille a buzzé. Écoutez sa réponse.':waiting?'Buzzer à armer.':'Buzzer armé. En attente du premier buzz.';
  const button=(action,label,available)=>`<button type="button" class="secondary" data-action="${action}" ${available&&!paused?'':'disabled'}>${label}</button>`;
  return `<p class="oral-status" role="status">${status}${oralExcluded?' Camille est temporairement bloquée.':''}</p>
    <div class="oral-controls" role="group" aria-label="Commandes du buzzer">
      ${button('arm-oral',oralStarted?'Réarmer le buzzer':'Armer le buzzer',waiting)}
      ${button('oral-rearm-all','Réarmer pour tous',oralExcluded&&!buzzed)}
      ${button('oral-correct','Bonne réponse',buzzed)}
      ${button('oral-incorrect','Mauvaise réponse',buzzed)}
      ${button('oral-unblock','Débloquer Camille',oralExcluded&&!buzzed)}
      <button type="button" class="secondary" disabled aria-describedby="oral-block-note">Bloquer Camille pour la partie</button>
    </div>
    <p class="hint" id="oral-block-note">Blocage pour la partie · aperçu</p>`;
}

export function extraAnswer(type,q,{selected,ordered,pin,disabled,closed,role,oralState,oralExcluded,oralStarted,paused}){
  if(type==='pair'){
    const showExpected=closed||role==='host';
    const rows=q.left.map((animal,index)=>{
      if(showExpected)return `<li><strong>${animal}</strong><span>${closed?q.right[q.matches[index]]:'Correspondance masquée'}</span>${closed&&role==='player'?`<small>Votre choix : ${q.right[selected[index]]||'aucun'}</small>`:''}</li>`;
      return `<li><label for="pair-${index}">${animal}</label><select id="pair-${index}" data-pair="${index}" ${disabled?'disabled':''}>${option('', 'Choisir…',selected[index]===null,false)}${q.right.map((label,value)=>option(value,label,selected[index]===value,selected.includes(value)&&selected[index]!==value)).join('')}</select></li>`;
    });
    return `<ul class="format-list pair-list">${rows.join('')}</ul>`;
  }
  if(type==='order'){
    const items=closed?q.items.map((_,index)=>index):ordered;
    return `<ol class="format-list order-list">${items.map((item,index)=>`<li><span><strong>${index+1}.</strong> ${q.items[item]}</span>${!disabled?`<div class="order-controls"><button type="button" data-move="-1" data-index="${index}" aria-label="Monter ${q.items[item]}" ${index===0?'disabled':''}>↑</button><button type="button" data-move="1" data-index="${index}" aria-label="Descendre ${q.items[item]}" ${index===items.length-1?'disabled':''}>↓</button></div>`:''}</li>`).join('')}</ol>${closed&&role==='player'?`<p class="hint">Votre ordre : ${ordered.map(item=>q.items[item]).join(' → ')}</p>`:''}`;
  }
  if(type==='pin'){
    const picture=`<img class="question-picture" src="${q.image}" alt="${q.alt}" width="540" height="540">`;
    const marks=`${pin&&role==='player'?'<span class="picture-marker" data-position="player" aria-hidden="true">●</span>':''}${closed?'<span class="picture-marker expected" data-position="expected" aria-hidden="true">✓</span>':''}`;
    return `${disabled?`<div class="picture-target">${picture}${marks}</div>`:`<button id="picture-target" type="button" class="picture-target" aria-label="Placer un repère sur l’image, avec le toucher ou les flèches du clavier">${picture}${marks}</button>`}<p class="hint" role="status">${closed?'Repère vert : position attendue.':pin?'Repère placé. Vous pouvez encore le déplacer.':''}</p>`;
  }
  if(type==='oral'){
    if(closed)return `<p class="correction">Réponse attendue : <strong>${q.correctText}</strong></p>`;
    if(role==='host')return oralControls({oralState,oralExcluded,oralStarted,paused});
    return oralState==='buzzed'?'<p role="status">À vous de répondre à l’oral.</p>':`<button class="primary oral-buzz" data-action="oral-buzz" ${oralState!=='armed'||oralExcluded||disabled?'disabled':''}>Buzzer</button>${oralExcluded?'<p class="hint" role="status">Votre buzzer est temporairement bloqué.</p>':''}`;
  }
  return null;
}

export function questionMedia(question){
  if(question.audio)return `<audio class="question-audio" controls preload="metadata" src="${question.audio}" aria-label="Écouter l’extrait"></audio>`;
  if(question.video)return `<video class="question-video" controls playsinline preload="metadata" src="${question.video}" aria-label="Regarder l’extrait"></video>`;
  if(question.image)return `<img class="question-picture" src="${question.image}" alt="${question.alt}" width="540" height="540">`;
  return '';
}

export function multipleChoicePoints(maxPoints,choices,correct,selection){
  if(!correct.length||correct.length>=choices.length)throw Error('La démonstration exige des bonnes réponses et des pièges.');
  const expected=new Set(correct),unique=new Set(selection);
  const hits=[...unique].filter(id=>expected.has(id)).length;
  const misses=unique.size-hits;
  const share=Math.max(0,hits/expected.size-misses/(choices.length-expected.size));
  return Math.round(maxPoints*share);
}
