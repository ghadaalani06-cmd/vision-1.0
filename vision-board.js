
(function(){
  "use strict";
  const style = document.createElement("style");
  style.textContent = ".vb-intro{background:linear-gradient(135deg,#e6f2e9,#f5f4e8);border:1px solid #dce9d9;border-radius:22px;padding:1.25rem;margin-bottom:1rem}.vb-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.8rem}.vb-form .wide{grid-column:1/-1}.vb-board{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:1rem}.vb-card{overflow:hidden;border:1px solid var(--line);border-radius:18px;background:#fff;box-shadow:0 5px 18px rgba(27,65,43,.05)}.vb-card img{width:100%;height:175px;object-fit:cover;background:#eef3eb;display:block}.vb-card-body{padding:1rem}.vb-card-quote{font-family:Georgia,serif;font-size:1.12rem;line-height:1.45;color:var(--deep);white-space:pre-wrap;overflow-wrap:anywhere}.vb-card-note{color:var(--muted);font-size:.9rem;white-space:pre-wrap;overflow-wrap:anywhere;margin:.6rem 0}.vb-card-foot{display:flex;justify-content:space-between;align-items:center;gap:.5rem;margin-top:.8rem;flex-wrap:wrap}.vb-empty{grid-column:1/-1;padding:2rem;text-align:center;border:1px dashed #cbd8ca;border-radius:18px;color:var(--muted)}@media(max-width:600px){.vb-form{grid-template-columns:1fr}.vb-form .wide{grid-column:auto}}";
  document.head.appendChild(style);
  window.visionCombinedPage = function(){ return currentPage === "visionBoard" ? window.visionBoardPage() : visionPage(); };
  window.visionBoardPage = function(){
    data.visionBoard = Array.isArray(data.visionBoard) ? data.visionBoard : [];
    const goals = data.goals || [];
    const goalOptions = goals.map(g => '<option value="'+esc(g.id)+'">'+esc(g.title)+'</option>').join('');
    const cards = data.visionBoard.map(item => {
      const image = item.image && (item.image.startsWith("https://") || item.image.startsWith("http://")) ? '<img src="'+esc(item.image)+'" alt="'+esc(item.title||'Vision board image')+'" loading="lazy">' : '';
      const goal = goals.find(g => g.id === item.goalId);
      return '<article class="vb-card">'+image+'<div class="vb-card-body"><span class="pill">'+esc(item.category||t('Personal','شخصي'))+'</span><h3 style="margin-top:.65rem">'+esc(item.title||'')+'</h3><div class="vb-card-quote">'+esc(item.quote||'')+'</div>'+(item.note?'<p class="vb-card-note">'+esc(item.note)+'</p>':'')+(goal?'<p class="small muted">◎ '+esc(goal.title)+'</p>':'')+'<div class="vb-card-foot"><span class="small muted">'+esc(item.createdAt||'')+'</span><button class="btn btn-danger btn-small" type="button" onclick="deleteVisionBoardItem(\''+esc(item.id)+'\')">'+t('Remove','حذف')+'</button></div></div></article>';
    }).join('');
    return heading(t('My Vision Board','لوحة رؤيتي'),t('Make your future visible. Collect the images, words and goals that remind you what you are building.','اجعل مستقبلك واضحاً أمامك. اجمع الصور والكلمات والأهداف التي تذكّرك بما تبنيه.'))+
    '<div class="vb-intro"><div class="eyebrow">'+t('SEE IT. BUILD IT.','تخيّلها. ابنِها.')+'</div><h3>'+t('A visual reminder of the life you are creating','تذكير بصري بالحياة التي تصنعها')+'</h3><p class="muted" style="margin-bottom:0">'+t('Add a dream, an affirmation, a meaningful image, and connect it to one of your goals. Your board saves with your VISION account.','أضف حلماً أو عبارة ملهمة أو صورة ذات معنى، واربطها بأحد أهدافك. تُحفظ لوحتك مع حسابك في VISION.')+'</p></div>'+
    '<section class="panel"><h3>'+t('Add to your board','أضف إلى لوحتك')+'</h3><form class="vb-form" onsubmit="addVisionBoardItem(event)">'+
    '<div><label class="field-label" for="vbTitle">'+t('Title','العنوان')+'</label><input class="field" id="vbTitle" maxlength="90" required placeholder="'+t('e.g. A home filled with light','مثلاً: منزل يملؤه النور')+'"></div>'+
    '<div><label class="field-label" for="vbCategory">'+t('Area of life','مجال الحياة')+'</label><select class="field" id="vbCategory"><option value="Personal">'+t('Personal','شخصي')+'</option><option value="Career">'+t('Career','المهنة')+'</option><option value="Health">'+t('Health','الصحة')+'</option><option value="Relationships">'+t('Relationships','العلاقات')+'</option><option value="Travel">'+t('Travel','السفر')+'</option><option value="Learning">'+t('Learning','التعلّم')+'</option><option value="Home">'+t('Home','المنزل')+'</option><option value="Finances">'+t('Finances','المال')+'</option></select></div>'+
    '<div class="wide"><label class="field-label" for="vbQuote">'+t('Dream or affirmation','الحلم أو العبارة الملهمة')+'</label><textarea class="field" id="vbQuote" maxlength="500" placeholder="'+t('Describe what this means to you...','صف ما يعنيه هذا لك...')+'"></textarea></div>'+
    '<div><label class="field-label" for="vbImage">'+t('Image URL (optional)','رابط الصورة (اختياري)')+'</label><input class="field" id="vbImage" type="url" placeholder="https://..."></div>'+
    '<div><label class="field-label" for="vbGoal">'+t('Connect to a goal (optional)','اربطه بهدف (اختياري)')+'</label><select class="field" id="vbGoal"><option value="">'+t('No linked goal','لا يوجد هدف مرتبط')+'</option>'+goalOptions+'</select></div>'+
    '<div class="wide"><label class="field-label" for="vbNote">'+t('Why it matters (optional)','لماذا يهمك (اختياري)')+'</label><input class="field" id="vbNote" maxlength="220" placeholder="'+t('A few words to remember your why','كلمات قليلة لتتذكر سببك')+'"></div>'+
    '<div class="wide"><button class="btn btn-primary" type="submit">＋ '+t('Add to my vision board','أضف إلى لوحة رؤيتي')+'</button></div></form></section>'+
    '<div class="panel-head"><div><h3>'+t('Your board','لوحتك')+'</h3><p class="small muted">'+data.visionBoard.length+' '+t('items','عناصر')+'</p></div></div>'+
    '<div class="vb-board">'+(cards||'<div class="vb-empty"><div style="font-size:2rem">🌱</div><h3>'+t('Your vision starts here','تبدأ رؤيتك من هنا')+'</h3><p>'+t('Add your first dream, image or affirmation above.','أضف حلمك الأول أو صورتك أو عبارتك الملهمة أعلاه.')+'</p></div>')+'</div>';
  };
  window.addVisionBoardItem = function(event){
    event.preventDefault();
    const title=document.getElementById('vbTitle').value.trim(), image=document.getElementById('vbImage').value.trim();
    if(!title)return;
    if(image && !(image.startsWith("https://") || image.startsWith("http://"))){toast(t('Please use a valid http or https image URL.','يرجى استخدام رابط صورة صالح يبدأ بـ http أو https.'));return;}
    data.visionBoard=Array.isArray(data.visionBoard)?data.visionBoard:[];
    data.visionBoard.unshift({id:makeId(),title,category:document.getElementById('vbCategory').value,quote:document.getElementById('vbQuote').value.trim(),image,goalId:document.getElementById('vbGoal').value,note:document.getElementById('vbNote').value.trim(),createdAt:today()});
    saveData();renderPage('visionBoard');toast(t('Added to your vision board','تمت الإضافة إلى لوحة رؤيتك'));
  };
  window.deleteVisionBoardItem = function(id){
    if(!confirm(t('Remove this item from your vision board?','هل تريد حذف هذا العنصر من لوحة رؤيتك؟')))return;
    data.visionBoard=(data.visionBoard||[]).filter(item=>item.id!==id);saveData();renderPage('visionBoard');toast(t('Item removed','تم حذف العنصر'));
  };
})();
