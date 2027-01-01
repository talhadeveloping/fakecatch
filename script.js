const prizeWords=["you won","you have won","winner","prize","lottery","lucky draw","congratulations","free gift","cash reward","inaam","bisp"];
const hurryWords=["urgent","immediately","last chance","expire","within 24 hours","act now","blocked","suspended"];
const secretWords=["otp","pin code","password","cnic","verification code","card number","cvv","account number"];
const moneyWords=["send money","processing fee","registration fee","easyload","send rs","pay rs","loan approved"];
const actionWords=["click here","click the link","click this","verify your","call now","whatsapp"];
const shortLinks=["bit.ly","tinyurl","cutt.ly","t.co/","rb.gy","is.gd"];
const badEnds=[".xyz",".top",".tk",".ml",".click",".buzz",".live"];
const brands=["jazzcash","easypaisa","hbl","bank","bisp","daraz"];
const sms=document.querySelector("#sms");
const score=document.querySelector("#score");
const result=document.querySelector("#result");
const reasons=document.querySelector("#reasons");
let total=0;
function addReason(points,text){
total=total+points;
const li=document.createElement("li");
li.textContent="+"+points+" : "+text;
reasons.append(li);
}
function checkWords(text,list,points,why){
for(const word of list){
if(text.includes(word)){
addReason(points,"Found '"+word+"'. "+why);
break;
}
}
}
function checkLink(link){
const domain=link.replace("https://","").replace("http://","").split("/")[0];
addReason(10,"Massage has a link: "+domain);
if(link.startsWith("http://")){
addReason(15,"Link is not secure (http)");
}
for(const s of shortLinks){
if((link+"/").includes("//"+s)||link.startsWith(s)){
addReason(25,"Short link is hiding the real websit");
break;
}
}
for(const end of badEnds){
if(domain.endsWith(end)){
addReason(25,"Suspicius domain ending "+end);
}
}
if(domain.includes("@")){
addReason(25,"Link has @ sign which can trick you");
}
for(const b of brands){
if(domain.includes(b)&&domain.includes("-")){
addReason(30,"Domain may be copying a compny name");
break;
}
}
}
document.querySelector("#checkBtn").addEventListener("click",()=>{
const text=sms.value.toLowerCase().trim();
reasons.textContent="";
total=0;
if(text===""){
result.style.color="white";
score.textContent="";
result.textContent="Pleas enter a massage first";
return;
}
checkWords(text,prizeWords,25,"Scamers use fake prizes to trap you");
checkWords(text,hurryWords,20,"They make you hury so you dont think");
checkWords(text,secretWords,25,"It talks about private info, never share it");
checkWords(text,moneyWords,30,"It is about sending or geting money");
checkWords(text,actionWords,15,"It wants you to do something fast");
const parts=text.split(/\s+/);
for(const part of parts){
if(part.startsWith("http")||part.startsWith("www.")||part.includes(".com")||part.includes(".pk")||shortLinks.some(s=>part.startsWith(s))||badEnds.some(e=>part.split("/")[0].endsWith(e))){
checkLink(part);
}
}
if(total>100){
total=100;
}
score.textContent="Scam score: "+total+"/100";
if(total>=60){
result.textContent="DANGER! This looks like a scam";
result.style.color="red";
}else if(total>=30){
result.textContent="Be carefull, this is suspicius";
result.style.color="orange";
}else{
result.textContent="Looks safe, but stil be carefull";
result.style.color="lightgreen";
}
});
document.querySelector("#clearBtn").addEventListener("click",()=>{
sms.value="";
score.textContent="";
result.textContent="";
reasons.textContent="";
});
