/** Valide le choix sur les versions qui demandent un second geste. */
export async function confirmSelectedAnswer(page){
  const confirm=page.getByRole('button',{name:'Valider ma réponse',exact:true});
  if(await confirm.isVisible())await confirm.click();
}
