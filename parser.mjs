export function parse(raw, user, character) {
 const lines=raw.replace(/\r\n?/g,'\n').split('\n');
 const starts=[]; lines.forEach((l,i)=>{if(/^#\d+[ \t]*$/.test(l.trim())) starts.push(i)});
 if(!starts.length) throw Error('没有找到 #数字 格式的楼号');
 if(lines.slice(0,starts[0]).join('').trim()) throw Error('首条楼号之前存在额外文字，请删除标题');
 if(!user||!character||user===character) throw Error('当前用户与角色名称无法区分');
 return starts.map((start,i)=>{
 const name=(lines[start+1]||'').trim();
 const mes=lines.slice(start+2,starts[i+1]??lines.length).join('\n').replace(/\n+$/,'');
 if(name!==user&&name!==character) throw Error(`${lines[start]}：无法识别发送者 ${name||'（空）'}`);
 if(!mes.trim()) throw Error(`${lines[start]}：正文为空`);
 return {name,is_user:name===user,is_system:false,mes,send_date:new Date().toISOString(),extra:{}};
 });
}
