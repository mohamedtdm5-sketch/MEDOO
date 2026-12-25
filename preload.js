const {contextBridge,ipcRenderer:i}=require('electron');

contextBridge.exposeInMainWorld('api',{
  win:a=>i.send('win',a),
  pick:()=>i.invoke('pick'),
  version:()=>i.invoke('version'),
  check:()=>i.send('check'),
  install:()=>i.send('install'),
  onUpdate:f=>i.on('update',(e,t,d)=>f(t,d)),
  onMediaKey:f=>i.on('media-key',(e,a)=>f(a))
});
