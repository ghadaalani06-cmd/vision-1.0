import 'react-native-url-polyfill/auto';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable,
  SafeAreaView, ScrollView, Share, StatusBar, StyleSheet, Switch,
  Text, TextInput, View
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
    })
  : null;

const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const makeId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const initialData = () => ({
  name: '', email: '', vision: '', yearVision: '', visionSkipped: false,
  goals: [], habits: [], actions: [], reflections: [], xp: 0, habitChecks: {},
  completedActions: [], lastActiveDate: '', createdAt: today(),
  strategy: { year: '', priority1: '', priority2: '', priority3: '', milestones: [] },
  feed: [], likedPosts: []
});
const normalizeData = raw => {
  const base = initialData();
  return raw ? {
    ...base, ...raw, strategy: { ...base.strategy, ...(raw.strategy || {}) },
    goals: Array.isArray(raw.goals) ? raw.goals : [],
    habits: Array.isArray(raw.habits) ? raw.habits : [],
    actions: Array.isArray(raw.actions) ? raw.actions : [],
    reflections: Array.isArray(raw.reflections) ? raw.reflections : [],
    habitChecks: raw.habitChecks && typeof raw.habitChecks === 'object' ? raw.habitChecks : {},
    completedActions: Array.isArray(raw.completedActions) ? raw.completedActions : []
  } : base;
};

const words = {
  en: {
    tagline: 'See it. Build it.', welcome: 'Your next 1% starts here.', signIn: 'Sign in', signUp: 'Create account',
    email: 'Email', password: 'Password', name: 'Your name', home: 'Home', vision: 'Vision',
    strategy: 'Strategy', goals: 'Goals', habits: 'Habits', action: 'Daily 1%', reflections: 'Reflections',
    progress: 'Progress', account: 'Account', logout: 'Sign out', direction: 'Your direction',
    addGoal: 'Add a goal', goalPlaceholder: 'What would you like to achieve?', why: 'Why does this matter? (optional)',
    add: 'Add', completed: 'Completed', inProgress: 'In progress', addHabit: 'Add a small habit',
    habitPlaceholder: 'e.g. Walk for 10 minutes', today: 'Today', save: 'Save', dailyPrompt: 'What is one useful action for today?',
    actionPlaceholder: 'A small action you can finish in 5–20 minutes', markDone: 'I did it ✓',
    reflectionPrompt: 'What did you notice today?', reflectionPlaceholder: 'What went well? What felt difficult?',
    saveReflection: 'Save reflection', lifeVision: 'My life vision', yearVision: 'This year, I want to focus on…',
    strategyYear: 'Strategy year', priority: 'Priority', priorities: 'Your priorities', saveStrategy: 'Save strategy',
    goalsDone: 'Goals completed', habitsToday: 'Habits today', reflectionsSaved: 'Reflections saved',
    xp: 'Experience points', progressMessage: 'Progress is built through small, consistent steps.',
    noGoals: 'Your goals will appear here. Start with one that matters.', noHabits: 'Start with one habit you can repeat.',
    noReflections: 'Your reflections will appear here.', syncing: 'Syncing your private workspace…',
    synced: 'Synced to your private account', offline: 'Connect Supabase configuration to continue.',
    checkEmail: 'Account created. Check your email to confirm your address, then sign in.',
    accountTitle: 'Your VISION account', accountNote: 'Your goals, habits and reflections sync to your private Supabase account.',
    deleteAccount: 'Delete account', deleteConfirm: 'This permanently deletes your VISION account and cloud data. This cannot be undone.',
    cancel: 'Cancel', confirmDelete: 'Delete permanently', deleteMissing: 'Account deletion service is not deployed yet. See the mobile setup guide.',
    share: 'Share progress', shareText: 'My VISION progress: {goals} goals completed, {habits} habits, {xp} XP. See it. Build it.',
    overall: 'Overall vision', yearFocus: 'Yearly focus', welcomeBack: 'Welcome back', guest: 'Sign in or create a free account to keep your progress across devices.',
    saveVision: 'Save my vision', emptyVision: 'Your vision can start as a rough idea. You can refine it later.',
    saved: 'Saved', error: 'Something went wrong', noSession: 'No active account session.'
  },
  ar: {
    tagline: 'تخيّلها. ابنِها.', welcome: 'خطوتك التالية تبدأ هنا.', signIn: 'تسجيل الدخول', signUp: 'إنشاء حساب',
    email: 'البريد الإلكتروني', password: 'كلمة المرور', name: 'اسمك', home: 'الرئيسية', vision: 'رؤيتي',
    strategy: 'استراتيجيتي', goals: 'الأهداف', habits: 'العادات', action: 'خطوة ١٪', reflections: 'التأملات',
    progress: 'التقدم', account: 'حسابي', logout: 'تسجيل الخروج', direction: 'اتجاهك',
    addGoal: 'أضف هدفاً', goalPlaceholder: 'ما الذي تريد تحقيقه؟', why: 'لماذا يهمك هذا؟ (اختياري)',
    add: 'إضافة', completed: 'مكتمل', inProgress: 'قيد التقدم', addHabit: 'أضف عادة صغيرة',
    habitPlaceholder: 'مثال: المشي لمدة ١٠ دقائق', today: 'اليوم', save: 'حفظ', dailyPrompt: 'ما الخطوة المفيدة الواحدة لهذا اليوم؟',
    actionPlaceholder: 'خطوة صغيرة يمكنك إنجازها خلال ٥–٢٠ دقيقة', markDone: 'أنجزتها ✓',
    reflectionPrompt: 'ماذا لاحظت اليوم؟', reflectionPlaceholder: 'ما الذي سار جيداً؟ وما الذي كان صعباً؟',
    saveReflection: 'احفظ التأمل', lifeVision: 'رؤيتي للحياة', yearVision: 'هذا العام أريد التركيز على…',
    strategyYear: 'سنة الاستراتيجية', priority: 'الأولوية', priorities: 'أولوياتك', saveStrategy: 'احفظ الاستراتيجية',
    goalsDone: 'أهداف مكتملة', habitsToday: 'عادات اليوم', reflectionsSaved: 'تأملات محفوظة',
    xp: 'نقاط الخبرة', progressMessage: 'يُبنى التقدم بخطوات صغيرة ومتواصلة.',
    noGoals: 'ستظهر أهدافك هنا. ابدأ بهدف واحد مهم.', noHabits: 'ابدأ بعادة واحدة يمكنك تكرارها.',
    noReflections: 'ستظهر تأملاتك هنا.', syncing: 'جارٍ مزامنة مساحة عملك الخاصة…',
    synced: 'تمت المزامنة مع حسابك الخاص', offline: 'أكمل إعداد Supabase للمتابعة.',
    checkEmail: 'تم إنشاء الحساب. تحقق من بريدك لتأكيد العنوان، ثم سجّل الدخول.',
    accountTitle: 'حساب VISION الخاص بك', accountNote: 'تتم مزامنة أهدافك وعاداتك وتأملاتك مع حساب Supabase الخاص بك.',
    deleteAccount: 'حذف الحساب', deleteConfirm: 'سيؤدي هذا إلى حذف حساب VISION وبياناتك السحابية نهائياً. لا يمكن التراجع.',
    cancel: 'إلغاء', confirmDelete: 'حذف نهائياً', deleteMissing: 'خدمة حذف الحساب غير منشورة بعد. راجع دليل إعداد تطبيق الهاتف.',
    share: 'شارك تقدمك', shareText: 'تقدمي في VISION: {goals} أهداف مكتملة، {habits} عادات، {xp} نقطة خبرة. تخيّلها. ابنِها.',
    overall: 'رؤيتي العامة', yearFocus: 'تركيز هذا العام', welcomeBack: 'مرحباً بعودتك', guest: 'سجّل الدخول أو أنشئ حساباً مجانياً للاحتفاظ بتقدمك على أجهزتك.',
    saveVision: 'احفظ رؤيتي', emptyVision: 'يمكن أن تبدأ رؤيتك بفكرة أولية، ويمكنك تطويرها لاحقاً.',
    saved: 'تم الحفظ', error: 'حدث خطأ ما', noSession: 'لا توجد جلسة حساب نشطة.'
  }
};

const nav = ['home', 'vision', 'strategy', 'goals', 'habits', 'action', 'reflections', 'progress', 'account'];
const TRIAL_LAUNCH_DATE = new Date(2027, 0, 1);
function getTrialStatus(user) {
  const createdAt = user?.created_at ? new Date(user.created_at) : null;
  if (!createdAt || Number.isNaN(createdAt.getTime())) return { eligible: false, prelaunch: false, active: false };
  if (createdAt < TRIAL_LAUNCH_DATE) return { eligible: false, prelaunch: true, active: false };
  const endsAt = new Date(createdAt);
  endsAt.setDate(endsAt.getDate() + 30);
  return { eligible: true, active: Date.now() < endsAt, endsAt, daysLeft: Math.max(0, Math.ceil((endsAt - Date.now()) / 86400000)) };
}
const colors = { green: '#246b4b', deep: '#174b35', mint: '#e6f2e9', lime: '#d7edb7', ink: '#17251d', muted: '#647168', paper: '#fbfcf9', line: '#e2e9e1', white: '#ffffff', red: '#b54a4a' };

function AppButton({ title, onPress, secondary = false, danger = false, compact = false }) {
  return <Pressable onPress={onPress} style={[styles.button, secondary && styles.secondaryButton, danger && styles.dangerButton, compact && styles.compactButton]}>
    <Text style={[styles.buttonText, secondary && styles.secondaryText, danger && styles.dangerText]}>{title}</Text>
  </Pressable>;
}
function Field({ label, value, onChangeText, placeholder, multiline = false, keyboardType, secureTextEntry = false, rtl = false }) {
  return <View style={styles.fieldWrap}>
    {!!label && <Text style={[styles.label, rtl && styles.rtlText]}>{label}</Text>}
    <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#94a097"
      multiline={multiline} keyboardType={keyboardType} secureTextEntry={secureTextEntry}
      textAlign={rtl ? 'right' : 'left'} writingDirection={rtl ? 'rtl' : 'ltr'}
      style={[styles.input, multiline && styles.multiline]} />
  </View>;
}
function Card({ children, style }) { return <View style={[styles.card, style]}>{children}</View>; }
function Stat({ value, label }) { return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>; }

export default function App() {
  const [lang, setLang] = useState('en');
  const [screen, setScreen] = useState('home');
  const [session, setSession] = useState(null);
  const [cloudReady, setCloudReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState('signin');
  const [showLanding, setShowLanding] = useState(true);
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [data, setData] = useState(initialData);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalWhy, setGoalWhy] = useState('');
  const [habitTitle, setHabitTitle] = useState('');
  const [dailyAction, setDailyAction] = useState('');
  const [reflectionText, setReflectionText] = useState('');
  const [mood, setMood] = useState('');
  const [visionText, setVisionText] = useState('');
  const [yearVisionText, setYearVisionText] = useState('');
  const [strategyYear, setStrategyYear] = useState(String(new Date().getFullYear()));
  const [priorities, setPriorities] = useState(['', '', '']);
  const t = key => words[lang][key] || key;
  const rtl = lang === 'ar';
  const user = session?.user;

  useEffect(() => {
    if (!supabase) { setLoading(false); setMessage(words.en.offline); return; }
    let alive = true;
    supabase.auth.getSession().then(({ data: result, error }) => {
      if (!alive) return;
      if (error) setMessage(error.message);
      setSession(result?.session || null);
      setLoading(false);
    }).catch(error => { if (alive) { setMessage(error.message); setLoading(false); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (alive) setSession(nextSession);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase || !user?.id) { setCloudReady(false); setData(initialData()); return; }
      setCloudReady(false); setSaving(false); setMessage('');
      try {
        const { data: row, error } = await supabase.from('vision_data').select('app_data').eq('user_id', user.id).maybeSingle();
        if (error) throw error;
        if (!alive) return;
        const loaded = row?.app_data ? normalizeData(row.app_data) : initialData();
        loaded.email = user.email || loaded.email;
        loaded.name = loaded.name || user.user_metadata?.full_name || '';
        setData(loaded);
        if (!row) {
          const { error: saveError } = await supabase.from('vision_data').upsert({ user_id: user.id, app_data: loaded, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
          if (saveError) throw saveError;
        }
        setVisionText(loaded.vision || '');
        setYearVisionText(loaded.yearVision || '');
        setStrategyYear(loaded.strategy.year || String(new Date().getFullYear()));
        setPriorities([loaded.strategy.priority1 || '', loaded.strategy.priority2 || '', loaded.strategy.priority3 || '']);
        setCloudReady(true);
      } catch (error) {
        if (alive) { setMessage(error.message || words.en.error); Alert.alert(words[lang].error, error.message || words.en.error); }
      }
    }
    load();
    return () => { alive = false; };
  }, [user?.id]);

  useEffect(() => {
    if (!supabase || !user?.id || !cloudReady) return;
    const timer = setTimeout(async () => {
      setSaving(true);
      const { error } = await supabase.from('vision_data').upsert(
        { user_id: user.id, app_data: { ...data, email: user.email || data.email }, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      );
      setSaving(false);
      if (error) setMessage(error.message); else setMessage('');
    }, 550);
    return () => clearTimeout(timer);
  }, [data, cloudReady, user?.id]);

  const checkedToday = data.habitChecks?.[today()] || [];
  const completedGoals = data.goals.filter(g => g.done).length;
  const completedActions = data.completedActions || [];
  const isActionDone = completedActions.includes(today());
  const goalPercent = data.goals.length ? Math.round(completedGoals / data.goals.length * 100) : 0;

  function update(patch) { setData(current => ({ ...current, ...patch })); }
  function addGoal() {
    if (!goalTitle.trim()) return;
    update({ goals: [...data.goals, { id: makeId(), title: goalTitle.trim(), why: goalWhy.trim(), done: false, createdAt: today() }] });
    setGoalTitle(''); setGoalWhy('');
  }
  function toggleGoal(id, done) { update({ goals: data.goals.map(g => g.id === id ? { ...g, done } : g), xp: data.xp + (done ? 10 : -10) }); }
  function deleteGoal(id) { update({ goals: data.goals.filter(g => g.id !== id) }); }
  function addHabit() { if (!habitTitle.trim()) return; update({ habits: [...data.habits, { id: makeId(), title: habitTitle.trim(), createdAt: today() }] }); setHabitTitle(''); }
  function toggleHabit(id, checked) {
    const list = checkedToday.includes(id) ? checkedToday.filter(x => x !== id) : [...checkedToday, id];
    update({ habitChecks: { ...data.habitChecks, [today()]: list }, xp: data.xp + (checked ? 2 : -2) });
  }
  function saveAction() {
    if (!dailyAction.trim()) return;
    const actions = data.actions.filter(a => a.date !== today());
    actions.push({ id: makeId(), date: today(), text: dailyAction.trim(), completed: isActionDone });
    update({ actions }); setMessage(t('saved'));
  }
  function markActionDone() {
    if (!isActionDone) update({ completedActions: [...completedActions, today()], xp: data.xp + 5, actions: data.actions.map(a => a.date === today() ? { ...a, completed: true } : a) });
  }
  function saveReflection() {
    if (!reflectionText.trim()) return;
    update({ reflections: [...data.reflections, { id: makeId(), date: today(), text: reflectionText.trim(), mood }] });
    setReflectionText(''); setMood('');
  }
  function saveVision() { update({ vision: visionText.trim(), yearVision: yearVisionText.trim(), visionSkipped: false }); setMessage(t('saved')); }
  function saveStrategy() {
    update({ strategy: { ...data.strategy, year: strategyYear, priority1: priorities[0], priority2: priorities[1], priority3: priorities[2] } });
    setMessage(t('saved'));
  }
  async function submitAuth() {
    if (!supabase) return setMessage(t('offline'));
    if (!authEmail.trim() || !authPassword) return setMessage(t('error'));
    setLoading(true); setMessage('');
    try {
      if (mode === 'signup') {
        if (!authName.trim()) throw new Error('Please enter your name.');
        const { data: result, error } = await supabase.auth.signUp({ email: authEmail.trim().toLowerCase(), password: authPassword, options: { data: { full_name: authName.trim() } } });
        if (error) throw error;
        if (result.session) { setSession(result.session); setScreen('home'); }
        else setMessage(t('checkEmail'));
      } else {
        const { data: result, error } = await supabase.auth.signInWithPassword({ email: authEmail.trim().toLowerCase(), password: authPassword });
        if (error) throw error;
        setSession(result.session); setScreen('home');
      }
    } catch (error) { setMessage(error.message || t('error')); }
    finally { setLoading(false); }
  }
  async function signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert(t('error'), error.message);
    else { setData(initialData()); setScreen('home'); setMessage(''); }
  }
  async function deleteAccount() {
    Alert.alert(t('deleteAccount'), t('deleteConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('confirmDelete'), style: 'destructive', onPress: async () => {
        if (!supabase || !session?.access_token) return;
        const { error } = await supabase.functions.invoke('delete-account', { headers: { Authorization: `Bearer ${session.access_token}` } });
        if (error) { Alert.alert(t('error'), error.message || t('deleteMissing')); return; }
        await supabase.auth.signOut(); setSession(null); setData(initialData()); setScreen('home');
      }}
    ]);
  }
  async function shareProgress() {
    const text = t('shareText').replace('{goals}', String(completedGoals)).replace('{habits}', String(checkedToday.length)).replace('{xp}', String(data.xp));
    await Share.share({ message: `${text}\nhttps://vision-1-0-peach.vercel.app/` });
  }

  const header = <View style={styles.header}>
    <View><Text style={styles.brand}>VISION <Text style={styles.arabicBrand}>رؤيتك</Text></Text><Text style={styles.tagline}>{t('tagline')}</Text></View>
    <Pressable onPress={() => setLang(lang === 'en' ? 'ar' : 'en')} style={styles.langButton}><Text style={styles.langText}>{lang === 'en' ? 'العربية' : 'English'}</Text></Pressable>
  </View>;

  function pageTitle(title, subtitle) {
    return <View style={styles.pageHeading}><Text style={[styles.pageTitle, rtl && styles.rtlText]}>{title}</Text>{!!subtitle && <Text style={[styles.subtitle, rtl && styles.rtlText]}>{subtitle}</Text>}</View>;
  }
  function screenContent() {
    if (screen === 'home') return <>
      {pageTitle(t('welcome'), t('progressMessage'))}
      <Card style={styles.heroCard}><Text style={styles.heroEyebrow}>YOUR NEXT 1%</Text><Text style={styles.heroTitle}>{t('dailyPrompt')}</Text><Text style={styles.heroCopy}>A five-minute start counts. You do not have to do everything today.</Text><AppButton title={t('action')} onPress={() => setScreen('action')} /></Card>
      <View style={styles.statsRow}><Stat value={data.goals.length} label={t('goals')} /><Stat value={`${checkedToday.length}/${data.habits.length}`} label={t('habitsToday')} /><Stat value={data.xp} label="XP" /></View>
      <Card><Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t('direction')}</Text><Text style={[styles.body, rtl && styles.rtlText]}>{data.vision || t('emptyVision')}</Text><AppButton title={t('vision')} secondary onPress={() => setScreen('vision')} /></Card>
      <Card><Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t('goalsDone')}</Text><Text style={styles.bigNumber}>{completedGoals}/{data.goals.length} · {goalPercent}%</Text><AppButton title={t('goals')} secondary onPress={() => setScreen('goals')} /></Card>
      <Card>
        <Text style={[styles.cardTitle, rtl && styles.rtlText]}>{rtl ? 'استكشف VISION' : 'Explore VISION'}</Text>
        <View style={styles.quickLinks}>
          {[
            ['vision', rtl ? 'رؤيتي' : 'My Vision'],
            ['strategy', rtl ? 'الاستراتيجية' : 'Strategy'],
            ['action', rtl ? 'خطوة اليوم' : 'Daily 1%'],
            ['reflections', rtl ? 'التأملات' : 'Reflections']
          ].map(([target, label]) => (
            <Pressable key={target} onPress={() => setScreen(target)} style={styles.quickLink}>
              <Text style={styles.quickLinkText}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </Card>
    </>;
    if (screen === 'vision') return <>
      {pageTitle(t('vision'), t('overall'))}
      <Card><Field label={t('lifeVision')} value={visionText} onChangeText={setVisionText} multiline placeholder={t('emptyVision')} rtl={rtl} /><Field label={t('yearVision')} value={yearVisionText} onChangeText={setYearVisionText} placeholder={t('yearFocus')} rtl={rtl} /><AppButton title={t('saveVision')} onPress={saveVision} /></Card>
    </>;
    if (screen === 'strategy') return <>
      {pageTitle(t('strategy'), t('priorities'))}
      <Card><Field label={t('strategyYear')} value={strategyYear} onChangeText={setStrategyYear} keyboardType="number-pad" rtl={rtl} />{priorities.map((value, index) => <Field key={index} label={`${t('priority')} ${index + 1}`} value={value} onChangeText={next => setPriorities(old => old.map((v, i) => i === index ? next : v))} placeholder={t('priority')} rtl={rtl} />)}<AppButton title={t('saveStrategy')} onPress={saveStrategy} /></Card>
    </>;
    if (screen === 'goals') return <>
      {pageTitle(t('goals'), t('goalsDone'))}
      <Card><Field label={t('addGoal')} value={goalTitle} onChangeText={setGoalTitle} placeholder={t('goalPlaceholder')} rtl={rtl} /><Field label={t('why')} value={goalWhy} onChangeText={setGoalWhy} placeholder={t('why')} rtl={rtl} /><AppButton title={t('add')} onPress={addGoal} /></Card>
      <Card><Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t('goals')} · {completedGoals}/{data.goals.length}</Text>{data.goals.length ? data.goals.map(g => <View key={g.id} style={styles.listRow}><View style={styles.flex}><Text style={[styles.itemTitle, g.done && styles.struck, rtl && styles.rtlText]}>{g.title}</Text><Text style={styles.muted}>{g.done ? t('completed') : t('inProgress')}</Text></View><Switch value={!!g.done} onValueChange={v => toggleGoal(g.id, v)} trackColor={{ true: colors.green }} /><Pressable onPress={() => deleteGoal(g.id)}><Text style={styles.deleteText}>×</Text></Pressable></View>) : <Text style={styles.muted}>{t('noGoals')}</Text>}</Card>
    </>;
    if (screen === 'habits') return <>
      {pageTitle(t('habits'), t('today'))}
      <Card><Field label={t('addHabit')} value={habitTitle} onChangeText={setHabitTitle} placeholder={t('habitPlaceholder')} rtl={rtl} /><AppButton title={t('add')} onPress={addHabit} /></Card>
      <Card><Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t('today')} · {checkedToday.length}/{data.habits.length}</Text>{data.habits.length ? data.habits.map(h => <View key={h.id} style={styles.listRow}><Text style={[styles.itemTitle, styles.flex, rtl && styles.rtlText]}>{h.title}</Text><Switch value={checkedToday.includes(h.id)} onValueChange={v => toggleHabit(h.id, v)} trackColor={{ true: colors.green }} /><Pressable onPress={() => update({ habits: data.habits.filter(x => x.id !== h.id) })}><Text style={styles.deleteText}>×</Text></Pressable></View>) : <Text style={styles.muted}>{t('noHabits')}</Text>}</Card>
    </>;
    if (screen === 'action') return <>
      {pageTitle(t('action'), t('dailyPrompt'))}
      <Card><Field label={t('dailyPrompt')} value={dailyAction || data.actions.find(a => a.date === today())?.text || ''} onChangeText={setDailyAction} placeholder={t('actionPlaceholder')} multiline rtl={rtl} /><AppButton title={t('save')} onPress={saveAction} /><View style={styles.spacer} /><AppButton title={isActionDone ? t('completed') : t('markDone')} secondary onPress={markActionDone} /></Card>
    </>;
    if (screen === 'reflections') return <>
      {pageTitle(t('reflections'), t('reflectionPrompt'))}
      <Card><Text style={styles.label}>{rtl ? 'كيف تشعر؟' : 'How are you feeling?'}</Text><View style={styles.moodRow}>{['😊', '😐', '😴', '😵‍💫', '🌱', '😔', '💪', '🙏'].map(m => <Pressable key={m} onPress={() => setMood(m)} style={[styles.mood, mood === m && styles.moodSelected]}><Text style={styles.moodText}>{m}</Text></Pressable>)}</View><Field label={t('reflectionPrompt')} value={reflectionText} onChangeText={setReflectionText} placeholder={t('reflectionPlaceholder')} multiline rtl={rtl} /><AppButton title={t('saveReflection')} onPress={saveReflection} /></Card>
      <Card><Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t('reflections')}</Text>{data.reflections.length ? [...data.reflections].reverse().map(r => <View key={r.id} style={styles.reflection}><Text style={styles.muted}>{r.date} {r.mood || ''}</Text><Text style={[styles.body, rtl && styles.rtlText]}>{r.text}</Text></View>) : <Text style={styles.muted}>{t('noReflections')}</Text>}</Card>
    </>;
    if (screen === 'progress') return <>
      {pageTitle(t('progress'), t('progressMessage'))}
      <View style={styles.statsRow}><Stat value={data.xp} label="XP" /><Stat value={`${completedGoals}/${data.goals.length}`} label={t('goalsDone')} /><Stat value={data.reflections.length} label={t('reflectionsSaved')} /></View>
      <Card><Text style={[styles.cardTitle, rtl && styles.rtlText]}>{t('goalsDone')}</Text><Text style={styles.bigNumber}>{goalPercent}%</Text><View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${goalPercent}%` }]} /></View><AppButton title={t('share')} onPress={shareProgress} /></Card>
    </>;
    if (screen === 'account') return <>
      {pageTitle(t('accountTitle'), t('accountNote'))}
      <Card><Text style={styles.body}>{user?.email || t('guest')}</Text><Text style={styles.muted}>{saving ? t('syncing') : cloudReady ? t('synced') : ''}</Text>{!!user && <><AppButton title={t('logout')} secondary onPress={signOut} /><View style={styles.spacer} /><AppButton title={t('deleteAccount')} danger onPress={deleteAccount} /></>}</Card>
      {!!user && (() => {
        const trial = getTrialStatus(user);
        const dateLabel = trial.endsAt ? trial.endsAt.toLocaleDateString(rtl ? 'ar-AE' : 'en-GB') : '';
        const statusText = trial.prelaunch
          ? (rtl ? 'تبدأ التجربة المجانية لمدة 30 يوماً للحسابات الجديدة في 1 يناير 2027.' : 'The 30-day Premium trial is available to new accounts created from 1 January 2027.')
          : trial.active
            ? (rtl ? `تجربتك المجانية نشطة — الأيام المتبقية: ${trial.daysLeft}. تنتهي في ${dateLabel}.` : `Your 30-day Premium trial is active — ${trial.daysLeft} days left. Ends ${dateLabel}.`)
            : trial.eligible
              ? (rtl ? 'انتهت تجربتك. يمكنك الاستمرار بالخطة المجانية أو اختيار Premium عند تفعيل الاشتراكات.' : 'Your trial has ended. Continue with Free or choose Premium when subscriptions are enabled.')
              : (rtl ? 'هذا الحساب أُنشئ قبل إطلاق التجربة، لذلك لا يشمله عرض المستخدمين الجدد.' : 'This account was created before the trial launch and is not eligible for the new-user trial.');
        return <Card><Text style={[styles.cardTitle, rtl && styles.rtlText]}>{rtl ? 'خطة VISION الخاصة بك' : 'Your VISION plan'}</Text><Text style={[styles.body, rtl && styles.rtlText]}>{statusText}</Text><View style={styles.statsRow}><Stat value="AED 0" label={rtl ? 'مجاني' : 'Free'} /><Stat value="19.99" label={rtl ? 'Premium شهرياً (درهم)' : 'Premium monthly (AED)'} /><Stat value="149.99" label={rtl ? 'Premium سنوياً (درهم)' : 'Premium yearly (AED)'} /></View><Text style={[styles.muted, rtl && styles.rtlText]}>{rtl ? 'بعد 30 يوماً، يمكنك الاستمرار مجاناً أو اختيار اشتراك مدفوع. لا يتم تحصيل أي دفعة تلقائياً حالياً؛ يجب ربط الدفع الآمن وإدارة الاشتراكات قبل إطلاق التحصيل.' : 'After 30 days, you can continue on Free or choose a paid plan. No automatic payment is taken in this version; secure checkout and subscription management must be connected before charging users.'}</Text></Card>;
      })()}
    </>;
    return null;
  }

  if (loading) return <SafeAreaView style={styles.loading}><ActivityIndicator size="large" color={colors.green} /><Text style={styles.muted}>VISION</Text></SafeAreaView>;

  if (!user && showLanding) return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      {header}
      <ScrollView contentContainerStyle={styles.landingContent}>
        <View style={styles.landingIntro}>
          <Text style={styles.brandLarge}>VISION</Text>
          <Text style={styles.landingTagline}>{t('tagline')}</Text>
        </View>
        <View style={styles.landingHero}>
          <Text style={styles.landingEyebrow}>{rtl ? 'مستقبلك يبدأ هنا' : 'YOUR FUTURE STARTS HERE'}</Text>
          <Text style={[styles.landingTitle, rtl && styles.rtlText]}>{rtl ? 'كن الشخص الذي تحلم أن تكونه.' : 'Become who you dream to be.'}</Text>
          <Text style={[styles.landingDescription, rtl && styles.rtlText]}>{rtl ? 'حوّل أحلامك إلى أهداف واضحة وعادات إيجابية وخطوات يومية. ابنِ مستقبلك خطوة صغيرة كل يوم.' : 'Turn your dreams into meaningful goals, positive habits, and daily actions. Build your future one small step at a time.'}</Text>
        </View>
        <View style={styles.landingFeatures}>
          {[
            rtl ? '🎯  حدّد أهدافاً ذات معنى' : '🎯  Set meaningful goals',
            rtl ? '🌱  ابنِ عادات أفضل' : '🌱  Build better habits',
            rtl ? '✨  اتخذ خطوات يومية' : '✨  Take daily actions',
            rtl ? '📈  تابع تقدمك' : '📈  Track your progress'
          ].map(item => <Text key={item} style={[styles.landingFeature, rtl && styles.rtlText]}>{item}</Text>)}
        </View>
        <AppButton title={rtl ? 'ابدأ رحلتك' : 'Get Started'} onPress={() => { setMode('signup'); setShowLanding(false); }} />
        <AppButton title={rtl ? 'لدي حساب بالفعل — تسجيل الدخول' : 'I already have an account — Sign In'} secondary onPress={() => { setMode('signin'); setShowLanding(false); }} />
        <Text style={styles.landingFooter}>VISION · See it. Build it. · 1% better every day.</Text>
      </ScrollView>
    </SafeAreaView>
  );

  if (!user) return <SafeAreaView style={styles.safe}>
    <StatusBar barStyle="dark-content" />
    {header}
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.authWrap}>
      <ScrollView contentContainerStyle={styles.authContent} keyboardShouldPersistTaps="handled">
        <Text style={styles.brandLarge}>VISION</Text><Text style={styles.tagline}>{t('tagline')}</Text>
        <Text style={[styles.pageTitle, rtl && styles.rtlText]}>{mode === 'signin' ? t('signIn') : t('signUp')}</Text>
        <Text style={[styles.subtitle, rtl && styles.rtlText]}>{t('guest')}</Text>
        <Card>
          {mode === 'signup' && <Field label={t('name')} value={authName} onChangeText={setAuthName} rtl={rtl} />}
          <Field label={t('email')} value={authEmail} onChangeText={setAuthEmail} keyboardType="email-address" rtl={false} />
          <Field label={t('password')} value={authPassword} onChangeText={setAuthPassword} secureTextEntry rtl={rtl} />
          <AppButton title={mode === 'signin' ? t('signIn') : t('signUp')} onPress={submitAuth} />
          <AppButton title={rtl ? 'العودة إلى صفحة الترحيب' : 'Back to welcome'} secondary onPress={() => { setShowLanding(true); setMessage(''); }} />
          <Pressable onPress={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setMessage(''); }} style={styles.modeSwitch}><Text style={styles.link}>{mode === 'signin' ? t('signUp') : t('signIn')}</Text></Pressable>
          {!!message && <Text style={styles.message}>{message}</Text>}
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;

  return <SafeAreaView style={styles.safe}>
    <StatusBar barStyle="dark-content" />
    {header}
    <ScrollView style={styles.mainScroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {screenContent()}
      {!!message && <Text style={styles.footerMessage}>{message}</Text>}
      <Text style={styles.footer}>VISION · See it. Build it. · 1% better every day.</Text>
    </ScrollView>
    <View style={styles.bottomNav}>
      {[
        ['home', '⌂'], ['goals', '◎'], ['habits', '✳'], ['progress', '↗'], ['account', '○']
      ].map(([item, symbol]) => (
        <Pressable key={item} onPress={() => setScreen(item)} style={styles.bottomNavItem}>
          <Text style={[styles.bottomNavIcon, screen === item && styles.bottomNavSelected]}>{symbol}</Text>
          <Text numberOfLines={1} style={[styles.bottomNavLabel, screen === item && styles.bottomNavSelected]}>{t(item)}</Text>
          {screen === item && <View style={styles.bottomNavIndicator} />}
        </Pressable>
      ))}
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, backgroundColor: colors.paper },
  header: { minHeight: 68, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { fontSize: 19, fontWeight: '900', letterSpacing: 3, color: colors.deep },
  arabicBrand: { fontSize: 14, letterSpacing: 0, color: colors.green },
  tagline: { color: colors.muted, fontSize: 12, marginTop: 1 },
  langButton: { borderRadius: 18, paddingVertical: 8, paddingHorizontal: 12, backgroundColor: colors.mint },
  langText: { color: colors.deep, fontWeight: '700', fontSize: 12 },
  content: { padding: 18, paddingBottom: 28, gap: 14 },
  mainScroll: { flex: 1 },
  landingContent: { flexGrow: 1, padding: 22, paddingTop: 30, paddingBottom: 34, justifyContent: 'center', gap: 20 },
  landingIntro: { alignItems: 'center', gap: 4, marginBottom: 2 },
  landingTagline: { color: colors.muted, fontSize: 14, letterSpacing: 1 },
  landingHero: { backgroundColor: colors.deep, borderRadius: 26, padding: 25, minHeight: 245, justifyContent: 'center', gap: 15 },
  landingEyebrow: { color: colors.lime, fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  landingTitle: { color: colors.white, fontSize: 33, fontWeight: '900', lineHeight: 41 },
  landingDescription: { color: '#e3f0e5', fontSize: 14, lineHeight: 23 },
  landingFeatures: { gap: 13, paddingVertical: 2 },
  landingFeature: { color: colors.deep, fontSize: 15, fontWeight: '700' },
  landingFooter: { color: colors.muted, fontSize: 10, textAlign: 'center', marginTop: 2 },
  quickLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  quickLink: { backgroundColor: colors.mint, borderRadius: 14, paddingHorizontal: 13, paddingVertical: 11 },
  quickLinkText: { color: colors.deep, fontSize: 12, fontWeight: '800' },
  bottomNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8, paddingBottom: 7, minHeight: 62 },
  bottomNavItem: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 2, paddingVertical: 3 },
  bottomNavIcon: { color: colors.muted, fontSize: 21, fontWeight: '700' },
  bottomNavLabel: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  bottomNavSelected: { color: colors.green },
  bottomNavIndicator: { width: 16, height: 3, borderRadius: 3, backgroundColor: colors.green, marginTop: 1 },
  pageHeading: { gap: 4, marginBottom: 4 },
  pageTitle: { color: colors.ink, fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderRadius: 20, padding: 16, gap: 12, shadowColor: '#174b35', shadowOpacity: 0.035, shadowRadius: 10, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  heroCard: { backgroundColor: colors.deep, borderColor: colors.deep },
  heroEyebrow: { color: colors.lime, fontSize: 11, fontWeight: '900', letterSpacing: 2 },
  heroTitle: { color: colors.white, fontSize: 21, fontWeight: '800', lineHeight: 28 },
  heroCopy: { color: '#e3f0e5', fontSize: 13 },
  cardTitle: { color: colors.deep, fontSize: 17, fontWeight: '800' },
  body: { color: colors.ink, fontSize: 14, lineHeight: 22 },
  muted: { color: colors.muted, fontSize: 12 },
  bigNumber: { fontSize: 30, color: colors.deep, fontWeight: '900' },
  statsRow: { flexDirection: 'row', gap: 9 },
  stat: { flex: 1, padding: 13, borderRadius: 16, backgroundColor: '#f2f7f1', borderWidth: 1, borderColor: colors.line },
  statValue: { color: colors.deep, fontSize: 22, fontWeight: '900' },
  statLabel: { color: colors.muted, fontSize: 11, marginTop: 3 },
  fieldWrap: { gap: 6 },
  label: { color: colors.ink, fontSize: 13, fontWeight: '700' },
  input: { minHeight: 46, borderWidth: 1, borderColor: '#d8e2d7', borderRadius: 12, backgroundColor: colors.white, paddingHorizontal: 13, paddingVertical: 10, color: colors.ink, fontSize: 14 },
  multiline: { minHeight: 110, textAlignVertical: 'top' },
  button: { minHeight: 46, borderRadius: 24, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 11 },
  secondaryButton: { backgroundColor: colors.mint },
  dangerButton: { backgroundColor: '#fff0f0' },
  buttonText: { color: colors.white, fontWeight: '800', fontSize: 14 },
  secondaryText: { color: colors.deep },
  dangerText: { color: colors.red },
  compactButton: { minHeight: 36, paddingVertical: 7 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line },
  flex: { flex: 1 },
  itemTitle: { color: colors.ink, fontWeight: '700', fontSize: 14 },
  struck: { textDecorationLine: 'line-through', color: colors.muted },
  deleteText: { color: colors.red, fontSize: 25, paddingHorizontal: 5 },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mood: { borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 9 },
  moodSelected: { borderColor: colors.green, backgroundColor: colors.mint },
  moodText: { fontSize: 23 },
  reflection: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line, gap: 6 },
  progressTrack: { height: 9, borderRadius: 10, backgroundColor: '#e9eee8', overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.green, borderRadius: 10 },
  spacer: { height: 1 },
  authWrap: { flex: 1 },
  authContent: { padding: 22, paddingTop: 50, paddingBottom: 50, gap: 14 },
  brandLarge: { color: colors.deep, fontSize: 36, fontWeight: '900', letterSpacing: 7 },
  modeSwitch: { alignItems: 'center', padding: 8 },
  link: { color: colors.green, fontWeight: '800' },
  message: { color: colors.green, fontSize: 13, lineHeight: 20, textAlign: 'center' },
  footerMessage: { color: colors.green, fontSize: 12, textAlign: 'center' },
  footer: { color: '#8b968e', fontSize: 11, textAlign: 'center', marginTop: 12 },
  rtlText: { textAlign: 'right', writingDirection: 'rtl' }
});
