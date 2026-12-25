const {app,BrowserWindow,ipcMain,dialog,Notification}=require('electron');
const {autoUpdater}=require('electron-updater');
const path=require('path'),{pathToFileURL}=require('url');
let w,ready=false;
if(!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>{w.restore();w.focus()});
const say=(t,d)=>w.webContents.send('update',t,d);
app.whenReady().then(()=>{
  app.setAppUserModelId('com.mido.player');
  w=new BrowserWindow({width:980,height:640,minWidth:860,minHeight:580,frame:false,icon:path.join(__dirname,'build/icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js')}});
  w.loadFile('app/index.html');
  autoUpdater.on('update-available',i=>{say('loading',i.version);new Notification({title:'MIDO',body:'يوجد تحديث جديد '+i.version}).show()});
  autoUpdater.on('update-downloaded',i=>{ready=true;say('ready',i.version)});
  autoUpdater.on('update-not-available',()=>say('none'));
  autoUpdater.on('error',()=>say('error'));
  const check=()=>{if(app.isPackaged&&!ready)autoUpdater.checkForUpdates().catch(()=>{})};
  w.webContents.once('did-finish-load',check);
  setInterval(check,36e5);
  ipcMain.on('check',check);
});
ipcMain.on('win',(e,a)=>a=='min'?w.minimize():a=='max'?(w.isMaximized()?w.unmaximize():w.maximize()):w.close());
ipcMain.on('install',()=>autoUpdater.quitAndInstall());
ipcMain.handle('version',()=>app.getVersion());
ipcMain.handle('pick',async()=>{
  const r=await dialog.showOpenDialog(w,{properties:['openFile','multiSelections'],filters:[{name:'أغاني وفيديوهات',extensions:['mp3','wav','ogg','m4a','aac','flac','opus','mp4','webm','m4v','mov','mkv']}]});
  return r.filePaths.map(p=>({url:pathToFileURL(p).href,title:path.parse(p).name,by:path.basename(path.dirname(p))}));
});
app.on('window-all-closed',()=>app.quit());
