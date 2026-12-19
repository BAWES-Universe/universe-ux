// Optional portable review copy. Redirect stdout into an HTML file.
import { readFileSync, readdirSync } from 'node:fs';
const dir=new URL('.',import.meta.url);
const read=path=>readFileSync(new URL(path,dir),'utf8');
const inline=(path,type)=>'data:'+type+';base64,'+readFileSync(new URL(path,dir)).toString('base64');
const images=Object.fromEntries(readdirSync(new URL('assets/',dir)).filter(n=>n.endsWith('.png'))
  .map(n=>[n.slice(0,-4),inline('assets/'+n,'image/png')]));
const css=read('style.css').split('\n').filter(line=>!line.startsWith('@font-face')).join('\n');
const html=read('index.html')
  .replace('href="favicon.svg"','href="'+inline('favicon.svg','image/svg+xml')+'"')
  .replace('src="logo.svg"','src="'+inline('logo.svg','image/svg+xml')+'"')
  .replace('src="voice.mp4"','src="'+inline('voice.mp4','audio/mp4')+'"')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace(/<script src="([a-z.-]+)"><\/script>/g,(_,name)=>{
    const text=read(name).replace("const assetURL=name=>'assets/'+name+'.png';",
      ()=> 'const files='+JSON.stringify(images)+';\nconst assetURL=name=>files[name];');
    return '<script>\n'+text+'\n</script>\n';
  });
if(html.includes('assets/')||html.includes('<script src='))throw new Error('Unbundled file');
process.stdout.write(html);
