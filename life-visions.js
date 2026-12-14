(function () {
  "use strict";

  // VISION: multiple life-area visions and guided questionnaire examples.
  // All content is user-written and saved through VISION's existing local/cloud sync.
  let editingId = null;

  const areas = [
    ["personal", "Personal growth", "التطور الشخصي", "🌱"],
    ["career", "Career & business", "المهنة والعمل", "💼"],
    ["health", "Health & wellbeing", "الصحة والرفاه", "🌿"],
    ["relationships", "Relationships & family", "العلاقات والعائلة", "🤍"],
    ["finance", "Finances", "الشؤون المالية", "💰"],
    ["learning", "Learning", "التعلّم", "📚"],
    ["lifestyle", "Lifestyle & home", "نمط الحياة والمنزل", "🏡"],
    ["meaning", "Purpose & meaning", "الغاية والمعنى", "✨"]
  ];

  const examples = [
    { id:"obDream", label:["Describe your dream life","صِف الحياة التي تحلم بها"], answer:["A balanced life with good health, meaningful work, supportive relationships, financial stability, and time for the things I love.","حياة متوازنة بصحة جيدة وعمل ذي معنى وعلاقات داعمة واستقرار مالي ووقت للأشياء التي أحبها."] },
    { id:"obPriority", label:["Choose your current priority","اختر أولويتك الحالية"], answer:["balance","balance"] },
    { id:"obGoal", label:["Name one important goal","اذكر هدفاً مهماً واحداً"], answer:["Build skills and find work that feels meaningful and sustainable.","تطوير مهاراتي والعثور على عمل أشعر أنه ذو معنى ويمكنني الاستمرار فيه."] },
    { id:"obTime", label:["Choose realistic daily time","اختر وقتاً يومياً واقعياً"], answer:["30","30"] },
    { id:"obExercise", label:["Choose a movement routine","اختر روتيناً للحركة"], answer:["3","3"] },
    { id:"obEnergy", label:["When do you focus best?","متى يكون تركيزك أفضل؟"], answer:["morning","morning"] },
    { id:"obSleep", label:["Describe your sleep","صِف نومك"], answer:["okay","okay"] },
    { id:"obIntensity", label:["Choose a sustainable pace","اختر وتيرة يمكنك الاستمرار عليها"], answer:["steady","steady"] },
    { id:"obCareer", label:["What would you improve at work or financially?","ما الذي تريد تحسينه في العمل أو المال؟"], answer:["Build my professional skills, keep learning, and create a realistic savings habit.","تطوير مهاراتي المهنية والاستمرار في التعلم وبناء عادة ادخار واقعية."] },
    { id:"obHealth", label:["What would help you feel healthier?","ما الذي سيساعدك على الشعور بصحة أفضل؟"], answer:["Walk regularly, eat nourishing meals, drink enough water, and protect my sleep.","المشي بانتظام وتناول وجبات مغذية وشرب كمية كافية من الماء والاهتمام بنومي."] },
    { id:"obGrowth", label:["What skill or quality would you develop?","ما المهارة أو الصفة التي تريد تطويرها؟"], answer:["Become more confident in communicating and more consistent with my plans.","أن أصبح أكثر ثقة في التواصل وأكثر التزاماً بخططي."] },
    { id:"obBarrier", label:["What might get in your way?","ما الذي قد يعيق تقدمك؟"], answer:["Trying to do too much at once and finding it difficult to stay consistent.","محاولة إنجاز أشياء كثيرة دفعة واحدة وصعوبة المحافظة على الاستمرارية."] },
    { id:"obSuccess", label:["What does a successful, healthy life mean to you?","ماذا تعني لك الحياة الناجحة والصحية؟"], answer:["Feeling well, having time for people I love, doing work I value, managing money calmly, and making steady progress.","أن أشعر بالعافية، وأن يكون لدي وقت لمن أحب، وأن أقوم بعمل أقدّره، وأدير أموالي بهدوء، وأتقدم بثبات."] }
  ];

  function areaLabel(key) {
    const item = areas.find(area => area[0] === key);
    return item ? (lang === "ar" ? item[2] : item[1]) : key;
  }

  function renderLifeVisions() {
    data.lifeVisions = Array.isArray(data.lifeVisions) ? data.lifeVisions : [];
    const cards = data.lifeVisions.map(item => {
      const area = areas.find(x => x[0] === item.area);
      const percent = Math.max(0, Math.min(100, Number(item.progress) || 0));
      return '<article class="panel" style="margin:0">' +
        '<div class="panel-head"><div><span class="pill">' + (area ? area[3] + " " + areaLabel(item.area) : areaLabel(item.area)) + '</span>' +
        '<h3 style="margin-top:.65rem">' + esc(item.title) + '</h3></div><strong>' + percent + '%</strong></div>' +
        (item.description ? '<p style="white-space:pre-wrap">' + esc(item.description) + '</p>' : '') +
        (item.goal ? '<p class="small"><strong>' + t("What I want to experience", "ما أريد تحقيقه") + ':</strong> ' + esc(item.goal) + '</p>' : '') +
        (item.nextStep ? '<p class="small muted"><strong>' + t("My next small step", "خطوتي الصغيرة التالية") + ':</strong> ' + esc(item.nextStep) + '</p>' : '') +
        '<div class="progress-track" aria-label="' + percent + '%"><div class="progress-fill" style="width:' + percent + '%"></div></div>' +
        '<div class="inline-actions" style="margin-top:.8rem"><button class="btn btn-secondary btn-small" type="button" onclick="editLifeVision(\'' + esc(item.id) + '\')">' + t("Edit", "تعديل") + '</button>' +
        '<button class="btn btn-quiet btn-small" type="button" onclick="deleteLifeVision(\'' + esc(item.id) + '\')">' + t("Delete", "حذف") + '</button></div></article>';
    }).join("");

    const options = areas.map(area => '<option value="' + area[0] + '">' + area[3] + ' ' + (lang === "ar" ? area[2] : area[1]) + '</option>').join("");
    return '<section class="panel" id="life-visions-area">' +
      '<div class="panel-head"><div><div class="eyebrow">' + t("MORE THAN ONE PART OF LIFE", "أكثر من مجال في الحياة") + '</div>' +
      '<h3>' + t("My life-area visions", "رؤاي لمجالات الحياة") + '</h3>' +
      '<p class="small muted">' + t("Create a separate vision for each area that matters to you. There is no limit, and you can update them as life changes.", "أنشئ رؤية مستقلة لكل مجال يهمك. لا يوجد حد لعدد الرؤى، ويمكنك تحديثها مع تغيّر حياتك.") + '</p></div>' +
      '<span class="pill">' + data.lifeVisions.length + ' ' + t("visions", "رؤى") + '</span></div>' +
      '<form class="form-stack" onsubmit="saveLifeVision(event)">' +
      '<div><label class="field-label" for="lvArea">' + t("Life area", "مجال الحياة") + '</label><select class="field" id="lvArea">' + options + '</select></div>' +
      '<div><label class="field-label" for="lvTitle">' + t("Give this vision a title", "اختر عنواناً لهذه الرؤية") + '</label><input class="field" id="lvTitle" maxlength="100" required placeholder="' + t("e.g. A healthy and energetic life", "مثلاً: حياة صحية مليئة بالنشاط") + '"></div>' +
      '<div><label class="field-label" for="lvDescription">' + t("Describe the life you want in this area", "صِف الحياة التي تريدها في هذا المجال") + '</label><textarea class="field" id="lvDescription" maxlength="1200" placeholder="' + t("How would this part of your life look and feel?", "كيف سيبدو هذا الجانب من حياتك وما الشعور الذي تريد أن يمنحك إياه؟") + '"></textarea></div>' +
      '<div><label class="field-label" for="lvGoal">' + t("What would you like to experience or achieve? (optional)", "ما الذي تريد تجربته أو تحقيقه؟ (اختياري)") + '</label><input class="field" id="lvGoal" maxlength="220" placeholder="' + t("A meaningful outcome for this area", "نتيجة ذات معنى في هذا المجال") + '"></div>' +
      '<div><label class="field-label" for="lvNext">' + t("One small next step (optional)", "خطوة صغيرة تالية (اختياري)") + '</label><input class="field" id="lvNext" maxlength="220" placeholder="' + t("Something manageable I can start with", "شيء بسيط يمكنني البدء به") + '"></div>' +
      '<div><label class="field-label" for="lvProgress">' + t("Progress", "التقدم") + ' · <span id="lvProgressValue">0%</span></label><input class="field" id="lvProgress" type="range" min="0" max="100" value="0" oninput="document.getElementById(\'lvProgressValue\').textContent=this.value+\'%\'"></div>' +
      '<div class="inline-actions"><button class="btn btn-primary" id="lvSaveButton" type="submit">' + t("Add life vision +", "أضف رؤية للحياة +") + '</button>' +
      '<button class="btn btn-quiet hidden" id="lvCancelButton" type="button" onclick="cancelLifeVisionEdit()">' + t("Cancel edit", "إلغاء التعديل") + '</button></div></form>' +
      '<div class="grid-2" style="margin-top:1rem">' + (cards || '<div class="empty" style="grid-column:1/-1"><p>🌱</p><strong>' + t("Your different life visions will appear here.", "ستظهر هنا رؤاك المختلفة لمجالات الحياة.") + '</strong><p class="small">' + t("Start with one area, then add more whenever you are ready.", "ابدأ بمجال واحد، ثم أضف المزيد عندما تكون مستعداً.") + '</p></div>') + '</div></section>';
  }

  window.saveLifeVision = function (event) {
    event.preventDefault();
    data.lifeVisions = Array.isArray(data.lifeVisions) ? data.lifeVisions : [];
    const title = document.getElementById("lvTitle").value.trim();
    if (!title) return;
    const item = {
      id: editingId || makeId(),
      area: document.getElementById("lvArea").value,
      title,
      description: document.getElementById("lvDescription").value.trim(),
      goal: document.getElementById("lvGoal").value.trim(),
      nextStep: document.getElementById("lvNext").value.trim(),
      progress: Number(document.getElementById("lvProgress").value) || 0,
      updatedAt: today()
    };
    const index = data.lifeVisions.findIndex(x => x.id === editingId);
    if (index >= 0) data.lifeVisions[index] = { ...data.lifeVisions[index], ...item };
    else data.lifeVisions.unshift(item);
    editingId = null;
    saveData();
    renderPage("vision");
    toast(t("Life vision saved", "تم حفظ رؤية الحياة"));
  };

  window.editLifeVision = function (id) {
    const item = (data.lifeVisions || []).find(x => x.id === id);
    if (!item) return;
    editingId = id;
    renderPage("vision");
    document.getElementById("lvArea").value = item.area || "personal";
    document.getElementById("lvTitle").value = item.title || "";
    document.getElementById("lvDescription").value = item.description || "";
    document.getElementById("lvGoal").value = item.goal || "";
    document.getElementById("lvNext").value = item.nextStep || "";
    document.getElementById("lvProgress").value = Number(item.progress) || 0;
    document.getElementById("lvProgressValue").textContent = (Number(item.progress) || 0) + "%";
    document.getElementById("lvSaveButton").textContent = t("Save changes", "احفظ التعديلات");
    document.getElementById("lvCancelButton").classList.remove("hidden");
    document.getElementById("life-visions-area").scrollIntoView({ behavior: "smooth", block: "start" });
  };

  window.cancelLifeVisionEdit = function () {
    editingId = null;
    renderPage("vision");
  };

  window.deleteLifeVision = function (id) {
    if (!confirm(t("Delete this life vision?", "هل تريد حذف رؤية الحياة هذه؟"))) return;
    data.lifeVisions = (data.lifeVisions || []).filter(item => item.id !== id);
    if (editingId === id) editingId = null;
    saveData();
    renderPage("vision");
    toast(t("Life vision deleted", "تم حذف رؤية الحياة"));
  };

  const originalVisionPage = window.visionPage;
  if (typeof originalVisionPage === "function") {
    window.visionPage = function () {
      return originalVisionPage() + renderLifeVisions();
    };
  }

  function renderQuestionnaireExamples() {
    return '<section class="panel"><div class="eyebrow">' + t("EXAMPLE ANSWERS", "إجابات نموذجية") + '</div>' +
      '<h3>' + t("Need a little inspiration?", "هل تحتاج إلى بعض الإلهام؟") + '</h3>' +
      '<p class="small muted">' + t("These are starting points, not required answers. Choose an example to place it in the matching question, then change it to reflect your own life.", "هذه أمثلة تساعدك على البدء وليست إجابات إلزامية. اختر مثالاً لوضعه في السؤال المناسب، ثم عدّله ليعبّر عن حياتك.") + '</p>' +
      '<div class="examples-grid">' + examples.map((item, index) =>
        '<article class="example-card"><h3>' + (lang === "ar" ? item.label[1] : item.label[0]) + '</h3><p>' +
        (lang === "ar" ? item.answer[1] : item.answer[0]) + '</p><button type="button" class="btn btn-secondary btn-small" onclick="useOnboardingExample(' + index + ')">' +
        t("Use as a starting point", "استخدمه كنقطة بداية") + '</button></article>'
      ).join("") + '</div></section>';
  }

  window.useOnboardingExample = function (index) {
    const item = examples[index];
    if (!item) return;
    const field = document.getElementById(item.id);
    if (!field) {
      toast(t("Open the questionnaire first.", "افتح الاستبيان أولاً."));
      return;
    }
    field.value = item.answer[lang === "ar" ? 1 : 0];
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.focus();
    toast(t("Example added — make it your own.", "تمت إضافة المثال — عدّله ليعبّر عنك."));
  };

  const originalOnboardingPage = window.onboardingPage;
  if (typeof originalOnboardingPage === "function") {
    window.onboardingPage = function () {
      return originalOnboardingPage() + renderQuestionnaireExamples();
    };
  }

  // Ensure the new collection exists for older accounts and local-only users.
  if (typeof data !== "undefined" && !Array.isArray(data.lifeVisions)) data.lifeVisions = [];
})();