import pathlib
p=pathlib.Path("desktop-app/index.html"); h=p.read_text(encoding="utf-8")
old="""function googleRedirectLogin(){
  if(isApkFile()){apkBrowserLogin();return;}"""
new="""function googleRedirectLogin(){
  if(isDesktopLocal()&&location.port&&location.port!=="80"){desktopBrowserLogin();return;}
  if(isApkFile()){apkBrowserLogin();return;}"""
assert old in h; h=h.replace(old,new)
old2="""function startGoogleLogin(){
  if(!GOOGLE_CLIENT_ID){toast("Google Client ID nahi laga");return;}
  if(isApkFile()){apkBrowserLogin();return;}"""
new2="""function isDesktopLocal(){return location.hostname==="localhost"||location.hostname==="127.0.0.1";}
function desktopBrowserLogin(){var n=makeLoginNonce();storeLoginNonce(n);window.open(WEB_APP_URL+"?apklogin=1&n="+n,"_blank");toast("Browser mein Google login karo \u2014 login ke baad app mein wapas aa jaoge");}
function startGoogleLogin(){
  if(!GOOGLE_CLIENT_ID){toast("Google Client ID nahi laga");return;}
  if(isDesktopLocal()&&location.port&&location.port!=="80"){desktopBrowserLogin();return;}
  if(isApkFile()){apkBrowserLogin();return;}"""
assert old2 in h; h=h.replace(old2,new2)
p.write_text(h,encoding="utf-8"); print("desktop patch ok")
