export function parse(raw, user, character) {
 if(!user||!character||user===character) throw Error('当前用户与角色名称无法区分');
 const lines=raw.replace(/\r\n?/g,'\n').replace(/^\uFEFF/,'').split('\n');
 const known=s=>s===user||s===character;
 const numbered=s=>/^#\d+$/.test(s);
 const result=[]; let current=null;
 function finish(){if(!current)return;const mes=current.body.join('\n').replace(/\n+$/,'');if(!mes.trim())throw Error(`${current.name}：正文为空`);result.push({name:current.name,is_user:current.name===user,is_system:false,mes,send_date:new Date().toISOString(),extra:{}});}
 for(let i=0;i<lines.length;i++){
  const s=lines[i].trim();
  if(numbered(s)){const name=(lines[i+1]||'').trim();if(!known(name))throw Error(`${s}：无法识别发送者 ${name||'（空）'}`);finish();current={name,body:[]};i++;}
  else if(known(s)){finish();current={name:s,body:[]};}
  else if(current)current.body.push(lines[i]);
  else if(s)throw Error('首条消息前存在额外文字或未知角色，请检查标题及角色名');
 }
 finish();if(!result.length)throw Error('没有识别到消息');return result;
}
