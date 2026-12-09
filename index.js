import { parse } from './parser.mjs';
const context=()=>globalThis.SillyTavern.getContext();
let busy=false;
function open(){
 if(document.querySelector('#ci-dialog')) return;
 const c=context();
 if(!c.chatId||!Array.isArray(c.chat)||c.groupId){ toastr.warning('请先打开单角色聊天');return; }
 const id=c.chatId, chat=c.chat, user=c.name1, character=c.name2;
 const dialog=document.createElement('dialog');dialog.id='ci-dialog';dialog.className='popup ci-dialog';dialog.setAttribute('aria-label','对话导入');
 dialog.innerHTML=`<div class="ci-head"><strong>对话导入</strong><button type="button" class="menu_button ci-close" aria-label="关闭">×</button></div><p>粘贴对话记录，追加到当前聊天末尾。</p><textarea class="text_pole" placeholder="#楼号（可选）&#10;角色名&#10;聊天正文……"></textarea><div class="ci-status" role="status"></div><div class="ci-preview"></div><div class="ci-actions"><button class="menu_button ci-clear">清空</button><button class="menu_button ci-go" disabled>追加到当前聊天</button></div>`;
 document.body.append(dialog); const area=dialog.querySelector('textarea'), status=dialog.querySelector('.ci-status'), preview=dialog.querySelector('.ci-preview'), go=dialog.querySelector('.ci-go');
 let messages=[];
 function refresh(){preview.replaceChildren();messages=[];go.disabled=true;if(!area.value.trim()){status.textContent='等待粘贴';return;}try{messages=parse(area.value,user,character);status.textContent=`已识别 ${messages.length} 条 · AI ${messages.filter(m=>!m.is_user).length} · 用户 ${messages.filter(m=>m.is_user).length}`;for(const m of messages.slice(0,5)){const item=document.createElement('div');const name=document.createElement('strong');name.textContent=m.name;const body=document.createElement('div');body.textContent=m.mes;item.append(name,body);preview.append(item);}if(messages.length>5){const more=document.createElement('small');more.textContent='仅预览前 5 条';preview.append(more);}go.disabled=busy;}catch(e){status.textContent=e.message;}}
 area.addEventListener('input',refresh);dialog.querySelector('.ci-clear').onclick=()=>{if(!busy){area.value='';refresh();}};dialog.querySelector('.ci-close').onclick=()=>{if(!busy)dialog.close();};dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});dialog.addEventListener('close',()=>dialog.remove());
 go.onclick=async()=>{if(busy||!messages.length)return;const now=context();if(now.chatId!==id||now.chat!==chat||now.name1!==user||now.name2!==character){status.textContent='聊天已切换，请重新打开导入窗口';return;}if(document.querySelector('#mes_stop')?.getClientRects().length){status.textContent='请等待当前生成结束';return;}if(typeof now.saveChat!=='function'||typeof now.reloadCurrentChat!=='function'){status.textContent='当前酒馆版本缺少所需接口，未写入';return;}if(!confirm(`确认追加 ${messages.length} 条消息？`))return;busy=true;go.disabled=true;area.disabled=true;const count=messages.length;const batch=messages.map(m=>({...m}));chat.push(...batch);let saved=false;try{await now.saveChat();saved=true;await now.reloadCurrentChat();dialog.close();toastr.success(`已追加 ${count} 条消息`);}catch(e){console.error('[Chat Importer]',e);status.textContent=saved?'消息已保存，但刷新失败。请手动刷新，不要重复导入。':'保存结果无法确认，请先刷新并检查聊天，不要重复导入。';go.disabled=true;area.disabled=true;return;}finally{busy=false;}};
 let backdropDown=false;
 const outside=e=>{const r=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
 dialog.addEventListener('pointerdown',e=>{backdropDown=e.isPrimary&&outside(e);});
 dialog.addEventListener('pointercancel',()=>{backdropDown=false;});
 dialog.addEventListener('click',e=>{const dismiss=backdropDown&&outside(e);backdropDown=false;if(dismiss&&!busy)dialog.close();});
 refresh();dialog.showModal();
}
function mount(){const menu=document.querySelector('#extensionsMenu');if(!menu||document.querySelector('#ci-menu'))return;const item=document.createElement('div');item.id='ci-menu';item.className='list-group-item flex-container flexGap5 interactable';item.tabIndex=0;item.setAttribute('role','button');item.innerHTML='<i class="fa-solid fa-paste"></i><span>对话导入</span>';item.onclick=open;item.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};menu.append(item);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();const observer=new MutationObserver(mount);observer.observe(document.body,{childList:true,subtree:true});
