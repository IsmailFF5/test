import type { Lang, Localized } from './types'

/**
 * Interface text. The patient never needs to read: these strings are for
 * the doctor, the person helping, and screen-reader users. English is the
 * default; French and Arabic are the working languages of Moroccan care.
 */
const S = {
  // Helper captions (small line under each patient question)
  helpWhere: {
    en: 'Ask the patient to tap where it hurts. Tap the head for eyes, ears, teeth or throat.',
    fr: 'Demandez au patient de toucher où il a mal. Touchez la tête pour les yeux, oreilles, dents ou gorge.',
    ar: 'اطلب من المريض أن يلمس مكان الألم. المس الرأس للعينين أو الأذنين أو الأسنان أو الحلق.',
  },
  helpPain: {
    en: 'How strong is the pain? Tap a level, or show 1 to 5 fingers to the camera.',
    fr: 'Quelle est la force de la douleur ? Touchez un niveau, ou montrez 1 à 5 doigts à la caméra.',
    ar: 'ما شدة الألم؟ المس مستوى، أو أظهر من 1 إلى 5 أصابع للكاميرا.',
  },
  helpDuration: {
    en: 'Since when? Tap the card with the number of days, or show the days with the fingers.',
    fr: 'Depuis quand ? Touchez la carte avec le nombre de jours, ou montrez les jours avec les doigts.',
    ar: 'منذ متى؟ المس البطاقة التي فيها عدد الأيام، أو أظهر الأيام بالأصابع.',
  },
  helpSymptoms: {
    en: 'Anything else? Tap every picture that matches. This step is optional.',
    fr: 'Autre chose ? Touchez chaque image qui correspond. Cette étape est facultative.',
    ar: 'شيء آخر؟ المس كل صورة مناسبة. هذه الخطوة اختيارية.',
  },
  helpConfirm: {
    en: 'Is this right? Tap ✓ to send it to the doctor, ✗ to change it — or show 👍 / 👎.',
    fr: "C'est correct ? Touchez ✓ pour l'envoyer au médecin, ✗ pour corriger — ou montrez 👍 / 👎.",
    ar: 'هل هذا صحيح؟ المس ✓ لإرساله إلى الطبيب، ✗ للتعديل — أو أظهر 👍 / 👎.',
  },
  helpHead: {
    en: 'Which part of the head?',
    fr: 'Quelle partie de la tête ?',
    ar: 'أي جزء من الرأس؟',
  },
  welcomeTitle: {
    en: 'Visual consultation',
    fr: 'Consultation visuelle',
    ar: 'استشارة بالصور',
  },
  welcomeSub: {
    en: 'For patients who are Deaf or cannot read: show the doctor where it hurts, with pictures and gestures.',
    fr: 'Pour les patients sourds ou qui ne lisent pas : montrer au médecin où ça fait mal, en images et en gestes.',
    ar: 'للمرضى الصم أو الذين لا يقرؤون: أظهر للطبيب مكان الألم بالصور والإشارات.',
  },
  start: { en: 'Start', fr: 'Commencer', ar: 'ابدأ' },
  offline: { en: 'Works offline · nothing leaves this phone', fr: 'Hors ligne · rien ne quitte ce téléphone', ar: 'يعمل دون إنترنت · لا شيء يغادر الهاتف' },
  patient: { en: 'Patient', fr: 'Patient', ar: 'المريض' },
  doctor: { en: 'Doctor', fr: 'Médecin', ar: 'الطبيب' },
  toDoctor: { en: 'Give the phone to the doctor', fr: 'Donnez le téléphone au médecin', ar: 'أعط الهاتف للطبيب' },
  toPatient: { en: 'Give the phone back to the patient', fr: 'Rendez le téléphone au patient', ar: 'أعد الهاتف للمريض' },
  open: { en: 'Open', fr: 'Ouvrir', ar: 'افتح' },

  // Doctor summary
  summaryTitle: { en: 'Patient summary', fr: 'Résumé du patient', ar: 'ملخص المريض' },
  where: { en: 'Pain location', fr: 'Localisation', ar: 'مكان الألم' },
  intensity: { en: 'Intensity', fr: 'Intensité', ar: 'الشدة' },
  since: { en: 'Duration', fr: 'Durée', ar: 'المدة' },
  other: { en: 'Other symptoms', fr: 'Autres symptômes', ar: 'أعراض أخرى' },
  none: { en: 'none reported', fr: 'aucun signalé', ar: 'لا شيء' },
  confirmed: { en: 'Confirmed by the patient', fr: 'Confirmé par le patient', ar: 'أكده المريض' },
  note: {
    en: 'Communication aid only — not a diagnosis.',
    fr: 'Aide à la communication — pas un diagnostic.',
    ar: 'أداة تواصل فقط — ليست تشخيصا.',
  },
  copy: { en: 'Copy', fr: 'Copier', ar: 'نسخ' },
  copied: { en: 'Copied', fr: 'Copié', ar: 'تم النسخ' },
  print: { en: 'Print', fr: 'Imprimer', ar: 'طباعة' },
  flip: { en: 'Turn the screen to face the patient', fr: "Tourner l'écran vers le patient", ar: 'اقلب الشاشة نحو المريض' },

  // Doctor reply
  plan: { en: 'Treatment plan', fr: 'Traitement', ar: 'خطة العلاج' },
  medicines: { en: 'Medicines', fr: 'Médicaments', ar: 'الأدوية' },
  addMedicine: { en: 'Add a medicine', fr: 'Ajouter un médicament', ar: 'أضف دواء' },
  remove: { en: 'Remove', fr: 'Retirer', ar: 'حذف' },
  form: { en: 'Form', fr: 'Forme', ar: 'الشكل' },
  color: { en: 'Colour (as the real medicine)', fr: 'Couleur (comme le vrai médicament)', ar: 'اللون (كالدواء الحقيقي)' },
  perDose: { en: 'Per dose', fr: 'Par prise', ar: 'لكل جرعة' },
  when: { en: 'When', fr: 'Quand', ar: 'متى' },
  food: { en: 'Meals', fr: 'Repas', ar: 'الأكل' },
  duration: { en: 'For', fr: 'Pendant', ar: 'لمدة' },
  days: { en: 'days', fr: 'jours', ar: 'أيام' },
  advice: { en: 'Advice', fr: 'Conseils', ar: 'نصائح' },
  comeBackIn: { en: 'Come back in', fr: 'Revenir dans', ar: 'العودة بعد' },
  show: { en: 'Show the patient', fr: 'Montrer au patient', ar: 'اعرض على المريض' },
  newPatient: { en: 'New patient', fr: 'Nouveau patient', ar: 'مريض جديد' },
  back: { en: 'Back', fr: 'Retour', ar: 'رجوع' },
  next: { en: 'Next', fr: 'Suivant', ar: 'التالي' },
  yes: { en: 'Yes, this is right', fr: "Oui, c'est correct", ar: 'نعم، هذا صحيح' },
  no: { en: 'No, change it', fr: 'Non, corriger', ar: 'لا، عدّل' },
  front: { en: 'Front', fr: 'Devant', ar: 'الأمام' },
  backSide: { en: 'Back', fr: 'Dos', ar: 'الخلف' },

  // Camera
  useHand: { en: 'Answer with the hand', fr: 'Répondre avec la main', ar: 'أجب باليد' },
  camClose: { en: 'Close the camera', fr: 'Fermer la caméra', ar: 'أغلق الكاميرا' },
  camShowHand: { en: 'Show your hand', fr: 'Montrez votre main', ar: 'أظهر يدك' },
  camCloser: { en: 'Come closer', fr: 'Approchez-vous', ar: 'اقترب' },
  camHold: { en: 'Hold still', fr: 'Ne bougez plus', ar: 'اثبت' },
  camLoading: { en: 'Starting the camera…', fr: 'Démarrage de la caméra…', ar: 'جار تشغيل الكاميرا…' },
  camError: {
    en: 'Camera unavailable. Use the buttons instead.',
    fr: 'Caméra indisponible. Utilisez les boutons.',
    ar: 'الكاميرا غير متاحة. استخدم الأزرار.',
  },
  camPrivate: { en: 'Processed on this phone only', fr: 'Traité uniquement sur ce téléphone', ar: 'تتم المعالجة على هذا الهاتف فقط' },
} satisfies Record<string, Localized>

export type TextKey = keyof typeof S

export const t = (key: TextKey, lang: Lang): string => S[key][lang]
