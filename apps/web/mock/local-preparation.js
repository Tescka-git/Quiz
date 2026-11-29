/** Adaptateur de préparation HTTP : mémoire bornée par onglet, sans API de contexte sécurisé. */
export function sha256(input){
  const bytes=new Uint8Array(input),length=Math.ceil((bytes.length+9)/64)*64,data=new Uint8Array(length);
  data.set(bytes);data[bytes.length]=128;const view=new DataView(data.buffer);
  view.setUint32(length-8,Math.floor(bytes.length/0x20000000));view.setUint32(length-4,bytes.length*8);
  const primes=[];for(let n=2;primes.length<64;n++)if(!primes.some(p=>p*p<=n&&n%p===0))primes.push(n);
  const fraction=x=>(x-Math.floor(x))*0x100000000>>>0;
  const constants=primes.map(p=>fraction(Math.cbrt(p))),state=primes.slice(0,8).map(p=>fraction(Math.sqrt(p)));
  const rotate=(x,n)=>(x>>>n)|(x<<(32-n)),words=new Uint32Array(64);
  for(let offset=0;offset<length;offset+=64){
    for(let i=0;i<16;i++)words[i]=view.getUint32(offset+i*4);
    for(let i=16;i<64;i++){const a=words[i-15],b=words[i-2];words[i]=(words[i-16]+(rotate(a,7)^rotate(a,18)^(a>>>3))+words[i-7]+(rotate(b,17)^rotate(b,19)^(b>>>10)))>>>0;}
    let [a,b,c,d,e,f,g,h]=state;
    for(let i=0;i<64;i++){const t1=(h+(rotate(e,6)^rotate(e,11)^rotate(e,25))+((e&f)^(~e&g))+constants[i]+words[i])>>>0;
      const t2=((rotate(a,2)^rotate(a,13)^rotate(a,22))+((a&b)^(a&c)^(b&c)))>>>0;
      h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
    }
    [a,b,c,d,e,f,g,h].forEach((value,i)=>state[i]=(state[i]+value)>>>0);
  }
  return state.map(x=>x.toString(16).padStart(8,'0')).join('');
}
export function createMemoryResources(limit=24*1024*1024){
  const entries=new Map();let used=0;
  return {async match(path){return entries.get(path)?.clone();},async delete(path){const entry=entries.get(path);if(!entry)return false;used-=(await entry.clone().arrayBuffer()).byteLength;return entries.delete(path);},
    async put(path,response){const bytes=await response.clone().arrayBuffer(),old=entries.get(path),previous=old?(await old.clone().arrayBuffer()).byteLength:0;
      if(used-previous+bytes.byteLength>limit)throw Error('memory-limit');entries.set(path,new Response(bytes,{status:response.status,headers:response.headers}));used=used-previous+bytes.byteLength;}
  };
}
export const localResources=createMemoryResources();
