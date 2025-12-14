
import { Theme, University, Program, Course, Material, LibraryItem, DailyTask } from './types';

// Placeholder for the uploaded logo
export const APP_LOGO = "https://cdn-icons-png.flaticon.com/512/2997/2997322.png"; 

export const THEMES: Theme[] = [
  { name: 'TechZ Violet', primary: '#8B5CF6', secondary: '#7C3AED', accent: '#A78BFA', bg: '#F5F3FF', text: '#4C1D95' },
  { name: 'Ocean Blue', primary: '#0284c7', secondary: '#0ea5e9', accent: '#38bdf8', bg: '#f0f9ff', text: '#0c4a6e' },
  { name: 'Sunset Orange', primary: '#ea580c', secondary: '#f97316', accent: '#fdba74', bg: '#fff7ed', text: '#7c2d12' },
  { name: 'Forest Green', primary: '#166534', secondary: '#22c55e', accent: '#86efac', bg: '#f0fdf4', text: '#14532d' },
  { name: 'Neon Glow', primary: '#111827', secondary: '#3b82f6', accent: '#d946ef', bg: '#030712', text: '#f9fafb' },
  { name: 'Royal Purple', primary: '#6b21a8', secondary: '#9333ea', accent: '#d8b4fe', bg: '#faf5ff', text: '#3b0764' },
  { name: 'Rose Gold', primary: '#be123c', secondary: '#fb7185', accent: '#fda4af', bg: '#fff1f2', text: '#881337' },
  { name: 'Minimal Gray', primary: '#374151', secondary: '#6b7280', accent: '#9ca3af', bg: '#f9fafb', text: '#1f2937' },
  { name: 'Cyberpunk Violet', primary: '#2e1065', secondary: '#7c3aed', accent: '#00ffff', bg: '#1e1b4b', text: '#e0e7ff' },
  { name: 'Pastel Mint', primary: '#0d9488', secondary: '#2dd4bf', accent: '#99f6e4', bg: '#f0fdfa', text: '#134e4a' },
  { name: 'Gold & Black', primary: '#000000', secondary: '#ca8a04', accent: '#facc15', bg: '#18181b', text: '#fef08a' },
];

export const MOCK_UNIVERSITIES: University[] = [
  { id: 'unza', name: 'University of Zambia (UNZA)' },
  { id: 'cbu', name: 'Copperbelt University (CBU)' },
  { id: 'mulungushi', name: 'Mulungushi University' },
  { id: 'unilus', name: 'University of Lusaka (UNILUS)' },
  { id: 'zcas', name: 'ZCAS University / ZICA' },
  { id: 'lmmu', name: 'Levy Mwanawasa Medical University (LMMU)' },
  { id: 'zut', name: 'Zambia University of Technology (ZUT)' },
  { id: 'cavendish', name: 'Cavendish University Zambia' },
  { id: 'apex', name: 'Lusaka Apex Medical University' },
  { id: 'icu', name: 'Information and Communications University (ICU)' },
  { id: 'texila', name: 'Texila American University' },
  { id: 'eden', name: 'Eden University' },
];

export const MOCK_PROGRAMS: Program[] = [
  // --- UNZA ---
  { id: 'unza_agric', universityId: 'unza', name: 'BSc Agricultural Sciences', school: 'Agriculture' },
  { id: 'unza_nutri', universityId: 'unza', name: 'BSc Human Nutrition', school: 'Agriculture' },
  { id: 'unza_env', universityId: 'unza', name: 'BSc Environment & Natural Resources', school: 'Agriculture' },
  { id: 'unza_bio', universityId: 'unza', name: 'BSc Biological Sciences', school: 'Natural Sciences' },
  { id: 'unza_math', universityId: 'unza', name: 'BSc Mathematics & Statistics', school: 'Natural Sciences' },
  { id: 'unza_cs', universityId: 'unza', name: 'BSc Computer Science', school: 'Natural Sciences' },
  { id: 'unza_eng_civil', universityId: 'unza', name: 'BEng Civil Engineering', school: 'Engineering' },
  { id: 'unza_eng_elec', universityId: 'unza', name: 'BEng Electrical Engineering', school: 'Engineering' },
  { id: 'unza_eng_mech', universityId: 'unza', name: 'BEng Mechanical Engineering', school: 'Engineering' },
  { id: 'unza_acc', universityId: 'unza', name: 'BSc Accounting & Finance', school: 'Business' },
  { id: 'unza_bus', universityId: 'unza', name: 'BSc Business Management', school: 'Business' },
  { id: 'unza_econ', universityId: 'unza', name: 'BA Economics', school: 'Humanities' },
  { id: 'unza_law', universityId: 'unza', name: 'Bachelor of Laws (LLB)', school: 'Law' },
  { id: 'unza_med', universityId: 'unza', name: 'Bachelor of Medicine & Surgery', school: 'Medicine' },
  { id: 'unza_nurs', universityId: 'unza', name: 'BSc Nursing', school: 'Medicine' },
  { id: 'unza_pharm', universityId: 'unza', name: 'Bachelor of Pharmacy', school: 'Medicine' },
  { id: 'unza_rad', universityId: 'unza', name: 'BSc Radiography', school: 'Medicine' },

  // --- CBU ---
  { id: 'cbu_acc', universityId: 'cbu', name: 'Bachelor of Accountancy', school: 'Business' },
  { id: 'cbu_bf', universityId: 'cbu', name: 'BSc Banking & Finance', school: 'Business' },
  { id: 'cbu_min', universityId: 'cbu', name: 'BEng Mining Engineering', school: 'Mines' },
  { id: 'cbu_meta', universityId: 'cbu', name: 'BEng Chemical & Metallurgical Eng', school: 'Mines' },
  { id: 'cbu_ph', universityId: 'cbu', name: 'BSc Public Health', school: 'Health' },
  { id: 'cbu_ohs', universityId: 'cbu', name: 'BSc Occupational Health & Safety', school: 'Health' },
  { id: 'cbu_med', universityId: 'cbu', name: 'Bachelor of Medicine & Surgery', school: 'Medicine' },
  { id: 'cbu_pa', universityId: 'cbu', name: 'BA Public Administration', school: 'Humanities' },

  // --- Mulungushi ---
  { id: 'mul_agric', universityId: 'mulungushi', name: 'BSc Agriculture', school: 'Agriculture' },
  { id: 'mul_law', universityId: 'mulungushi', name: 'Bachelor of Laws', school: 'Social Sciences' },
  { id: 'mul_com', universityId: 'mulungushi', name: 'Bachelor of Commerce', school: 'Business' },
  { id: 'mul_med', universityId: 'mulungushi', name: 'Bachelor of Medicine & Surgery', school: 'Medicine' },

  // --- UNILUS ---
  { id: 'unilus_law', universityId: 'unilus', name: 'Bachelor of Laws (LLB)', school: 'Law' },
  { id: 'unilus_med', universityId: 'unilus', name: 'Bachelor of Medicine & Surgery', school: 'Medicine' },
  { id: 'unilus_act', universityId: 'unilus', name: 'BSc Actuarial Science', school: 'Business' },
  
  // --- ZCAS / ZICA ---
  { id: 'zcas_ca', universityId: 'zcas', name: 'CA Zambia', school: 'Professional' },
  { id: 'zcas_acc', universityId: 'zcas', name: 'ACCA', school: 'Professional' },
  { id: 'zcas_comp', universityId: 'zcas', name: 'BSc Computing', school: 'Academic' },

  // --- LMMU ---
  { id: 'lmmu_mbchb', universityId: 'lmmu', name: 'Bachelor of Medicine & Surgery', school: 'Medicine' },
  { id: 'lmmu_nurs', universityId: 'lmmu', name: 'BSc Nursing', school: 'Nursing' },
  { id: 'lmmu_clin', universityId: 'lmmu', name: 'BSc Clinical Medicine', school: 'Clinical Sciences' },
];

export const MOCK_COURSES: Course[] = [
  // --- Engineering ---
  { id: 'eng201', programId: 'unza_eng_elec', code: 'EE210', name: 'Electrostatic Potential', year: 2 },
  { id: 'eng202', programId: 'unza_eng_elec', code: 'EE340', name: 'Circuit Theory II', year: 2 },
  { id: 'min201', programId: 'cbu_min', code: 'MIN210', name: 'Introduction to Mining', year: 2 },
  { id: 'chem201', programId: 'cbu_meta', code: 'CHE210', name: 'Chemical Thermodynamics', year: 2 },
  
  // --- Health ---
  { id: 'med201', programId: 'unza_med', code: 'ANA201', name: 'Human Anatomy I', year: 2 },
  { id: 'med202', programId: 'unza_med', code: 'PHY201', name: 'Medical Physiology', year: 2 },
  { id: 'nurs201', programId: 'unza_nurs', code: 'NUR210', name: 'Fundamentals of Nursing', year: 2 },
  
  // --- Business ---
  { id: 'acc101', programId: 'zcas_ca', code: 'CA1.1', name: 'Financial Accounting', year: 1 },
  { id: 'econ101', programId: 'unza_econ', code: 'ECO110', name: 'Intro to Microeconomics', year: 1 },

  // --- General ---
  { id: 'gen101', programId: 'gen', code: 'GEN101', name: 'Academic Writing', year: 1 },
];

export const MOCK_MATERIALS: Material[] = [
  { id: 'm_ee1', courseId: 'eng201', title: 'Capacitance & Dielectrics', type: 'VIDEO', isCompleted: false },
  { id: 'm_min1', courseId: 'min201', title: 'Underground Mining Methods', type: 'NOTE', isCompleted: true },
  // Removed m_ana1 (Upper Limb Anatomy) as requested
  { id: 'm_acc1', courseId: 'acc101', title: 'Double Entry System', type: 'NOTE', isCompleted: false },
];

export const MOCK_TASKS: DailyTask[] = [
  { id: 't1', title: 'Electrostatics Intro', subtitle: 'Watch a Video', type: 'VIDEO', timeLabel: 'Today', isCompleted: false },
];

// LIBRARY STRUCTURE: University -> Category -> Program Folder
export const MOCK_LIBRARY: LibraryItem[] = [
  // === 1. UNZA ===
  { id: 'unza_root', name: 'University of Zambia (UNZA)', type: 'FOLDER', parentId: null, status: 'APPROVED' },
    // UNZA Schools
    { id: 'unza_sch_med', name: 'School of Medicine', type: 'FOLDER', parentId: 'unza_root', status: 'APPROVED' },
      { id: 'unza_f_mbchb', name: 'MBChB (Medicine & Surgery)', type: 'FOLDER', parentId: 'unza_sch_med', status: 'APPROVED' },
      { id: 'unza_f_nurs', name: 'BSc Nursing', type: 'FOLDER', parentId: 'unza_sch_med', status: 'APPROVED' },
      { id: 'unza_f_pharm', name: 'Bachelor of Pharmacy', type: 'FOLDER', parentId: 'unza_sch_med', status: 'APPROVED' },
      { id: 'unza_f_rad', name: 'BSc Radiography', type: 'FOLDER', parentId: 'unza_sch_med', status: 'APPROVED' },
    { id: 'unza_sch_eng', name: 'School of Engineering', type: 'FOLDER', parentId: 'unza_root', status: 'APPROVED' },
      { id: 'unza_f_civil', name: 'Civil Engineering', type: 'FOLDER', parentId: 'unza_sch_eng', status: 'APPROVED' },
      { id: 'unza_f_elec', name: 'Electrical Engineering', type: 'FOLDER', parentId: 'unza_sch_eng', status: 'APPROVED' },
    { id: 'unza_sch_ns', name: 'Natural Sciences', type: 'FOLDER', parentId: 'unza_root', status: 'APPROVED' },
      { id: 'unza_f_cs', name: 'Computer Science', type: 'FOLDER', parentId: 'unza_sch_ns', status: 'APPROVED' },
    { id: 'unza_sch_ag', name: 'Agricultural Sciences', type: 'FOLDER', parentId: 'unza_root', status: 'APPROVED' },
      { id: 'unza_f_ag', name: 'BSc Agriculture', type: 'FOLDER', parentId: 'unza_sch_ag', status: 'APPROVED' },
    { id: 'unza_sch_hum', name: 'Humanities & Social Sciences', type: 'FOLDER', parentId: 'unza_root', status: 'APPROVED' },
      { id: 'unza_f_econ', name: 'Economics', type: 'FOLDER', parentId: 'unza_sch_hum', status: 'APPROVED' },

  // === 2. CBU ===
  { id: 'cbu_root', name: 'Copperbelt University (CBU)', type: 'FOLDER', parentId: null, status: 'APPROVED' },
    // CBU Schools
    { id: 'cbu_sch_bus', name: 'School of Business', type: 'FOLDER', parentId: 'cbu_root', status: 'APPROVED' },
      { id: 'cbu_f_acc', name: 'Bachelor of Accountancy', type: 'FOLDER', parentId: 'cbu_sch_bus', status: 'APPROVED' },
      { id: 'cbu_f_bf', name: 'Banking & Finance', type: 'FOLDER', parentId: 'cbu_sch_bus', status: 'APPROVED' },
    { id: 'cbu_sch_min', name: 'School of Mines', type: 'FOLDER', parentId: 'cbu_root', status: 'APPROVED' },
      { id: 'cbu_f_min', name: 'Mining Engineering', type: 'FOLDER', parentId: 'cbu_sch_min', status: 'APPROVED' },
      { id: 'cbu_f_meta', name: 'Metallurgy', type: 'FOLDER', parentId: 'cbu_sch_min', status: 'APPROVED' },

  // === 3. Mulungushi ===
  { id: 'mul_root', name: 'Mulungushi University', type: 'FOLDER', parentId: null, status: 'APPROVED' },
    { id: 'mul_f_law', name: 'Bachelor of Laws', type: 'FOLDER', parentId: 'mul_root', status: 'APPROVED' },
    { id: 'mul_f_ag', name: 'Agriculture', type: 'FOLDER', parentId: 'mul_root', status: 'APPROVED' },
  
  // === 4. UNILUS ===
  { id: 'unilus_root', name: 'University of Lusaka', type: 'FOLDER', parentId: null, status: 'APPROVED' },
    { id: 'unilus_f_law', name: 'Bachelor of Laws', type: 'FOLDER', parentId: 'unilus_root', status: 'APPROVED' },
    { id: 'unilus_f_act', name: 'Actuarial Science', type: 'FOLDER', parentId: 'unilus_root', status: 'APPROVED' },

  // === 5. ZCAS/ZICA ===
  { id: 'zcas_root', name: 'ZCAS / ZICA', type: 'FOLDER', parentId: null, status: 'APPROVED' },
    { id: 'zcas_f_ca', name: 'CA Zambia', type: 'FOLDER', parentId: 'zcas_root', status: 'APPROVED' },
    { id: 'zcas_f_acca', name: 'ACCA', type: 'FOLDER', parentId: 'zcas_root', status: 'APPROVED' },

  // === 6. LMMU ===
  { id: 'lmmu_root', name: 'Levy Mwanawasa Medical Univ.', type: 'FOLDER', parentId: null, status: 'APPROVED' },
    { id: 'lmmu_f_mbchb', name: 'MBChB', type: 'FOLDER', parentId: 'lmmu_root', status: 'APPROVED' },
    { id: 'lmmu_f_nurs', name: 'Nursing', type: 'FOLDER', parentId: 'lmmu_root', status: 'APPROVED' },

  // === SAMPLE FILES ===
  { id: 'f1', name: 'Mining Safety Guidelines.pdf', type: 'FILE', parentId: 'cbu_f_min', date: '2024-01-10', size: '2.5 MB', url: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf', status: 'APPROVED' },
  { id: 'f2', name: 'Financial Reporting Standards.pdf', type: 'FILE', parentId: 'zcas_f_ca', date: '2024-02-15', size: '4.1 MB', url: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf', status: 'APPROVED' },
  // Removed f3 (Upper Limb Anatomy) to align with request
];
