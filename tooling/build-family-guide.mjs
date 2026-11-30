/** Génère le guide public depuis les deux fiches Markdown du dépôt, sans dépendance. */
import {readFile,writeFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function inline(value){
  const pattern=/\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|(https?:\/\/[^\s<>]+)/g;let output='',position=0;
  for(const match of value.matchAll(pattern)){
    output+=escape(value.slice(position,match.index));position=match.index+match[0].length;
    if(match[1]){
      const target=match[2]==='FICHE_ESSAI_MULTI_TELEPHONES.md'?'#fiche-terrain':/^https?:\/\//.test(match[2])?match[2]:null;
      output+=target?'<a href="'+escape(target)+'">'+escape(match[1])+'</a>':escape(match[1]);
    }else if(match[3])output+='<strong>'+escape(match[3])+'</strong>';
    else if(match[4])output+='<code>'+escape(match[4])+'</code>';
    else{const url=match[5].replace(/[.,;]+$/,'');output+='<a href="'+escape(url)+'">'+escape(url)+'</a>'+escape(match[5].slice(url.length));}
  }
  return output+escape(value.slice(position));
}
function markdown(source){
  const lines=source.replaceAll('\r','').split('\n');let output='',list='';
  const close=()=>{if(list){output+='</'+list+'>';list='';}};
  for(let i=0;i<lines.length;i++){
    const line=lines[i].trim();if(!line){close();continue;}
    const heading=/^(#{1,3}) (.*)/.exec(line);
    if(heading){close();output+='<h'+heading[1].length+'>'+inline(heading[2])+'</h'+heading[1].length+'>';continue;}
    if(line.startsWith('|')){
      close();const rows=[];while(i<lines.length&&lines[i].trim().startsWith('|'))rows.push(lines[i++].trim().split('|').slice(1,-1).map(s=>s.trim()));i--;
      output+='<div class="table-scroll"><table><thead><tr>'+rows[0].map(cell=>'<th>'+inline(cell)+'</th>').join('')+'</tr></thead><tbody>';
      for(const row of rows.slice(2))output+='<tr>'+row.map(cell=>'<td>'+inline(cell)+'</td>').join('')+'</tr>';
      output+='</tbody></table></div>';continue;
    }
    const item=/^(?:\d+\. |(-) )(.*)/.exec(line);
    if(item){const kind=item[1]?'ul':'ol';if(list!==kind){close();list=kind;output+='<'+kind+'>';}
      output+='<li>'+inline(item[2].replace(/^\[ \] /,'☐ '))+'</li>';continue;}
    close();output+='<p>'+inline(line)+'</p>';
  }
  close();return output;
}
const family=await readFile(new URL('docs/ESSAI_FAMILLE_MUSIQUE.md',root),'utf8');
const field=await readFile(new URL('docs/FICHE_ESSAI_MULTI_TELEPHONES.md',root),'utf8');
const page='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kuikuiz — Guide de l’essai familial</title><link rel="stylesheet" href="/guide-famille.css"></head><body><header><a href="/">kuikuiz<span>.</span></a><span>Guide animateur</span></header><main><nav aria-label="Dans cette page"><a href="#famille">Quiz en famille</a><a href="#fiche-terrain">Fiche terrain détaillée</a></nav><article id="famille">'+markdown(family)+'</article><details id="fiche-terrain"><summary>Fiche terrain détaillée</summary>'+markdown(field)+'</details></main><footer>Guide de préparation et de récupération des journaux · Kuikuiz</footer></body></html>\n';
await writeFile(new URL('apps/web/mock/guide-famille.html',root),page);
console.log('Guide familial HTML généré depuis les fiches Markdown.');
