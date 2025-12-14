import React, { useState, useEffect, useRef } from 'react';
import { 
  CheckCircle, 
  Clock, 
  Flame, 
  LogOut, 
  Home as HomeIcon, 
  Bot, 
  User as UserIcon,
  ChevronRight,
  Play,
  Lock,
  Trash2,
  Folder,
  FolderPlus,
  FileUp,
  ArrowLeft,
  Library,
  FileText,
  X,
  Plus,
  Maximize2,
  Minimize2,
  Download,
  Image as ImageIcon,
  File as FileIcon,
  ZoomIn,
  ZoomOut,
  Search,
  GraduationCap,
  ShieldCheck,
  Crown,
  Check,
  MoreVertical,
  Camera,
  Palette,
  Settings,
  Bell,
  ChevronDown,
  ChevronUp,
  Link as LinkIcon,
  Upload,
  Youtube,
  Mail,
  Smartphone,
  Save,
  Edit2,
  LayoutDashboard
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip as ReTooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import * as pdfjsLib from 'pdfjs-dist';
import { 
  Theme, 
  User, 
  UserRole, 
  Material, 
  ChatMessage,
  AdminFileItem,
  UserStats,
  LibraryItem,
  MaterialType,
  DailyTask
} from './types';
import { 
  APP_LOGO, 
  THEMES, 
  MOCK_UNIVERSITIES, 
  MOCK_PROGRAMS, 
  MOCK_COURSES, 
  MOCK_MATERIALS, 
  MOCK_LIBRARY,
  MOCK_TASKS
} from './constants';
import { generateTutorResponse } from './services/geminiService';
import { auth, googleProvider, db } from './firebaseConfig';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

// --- PDF Configuration ---
const pdfjs = (pdfjsLib as any).default || pdfjsLib;

if (pdfjs.GlobalWorkerOptions) {
  pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

// --- Shared Components ---

const Button: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'glass' | 'success';
  className?: string;
  disabled?: boolean;
  fullWidth?: boolean;
  loading?: boolean;
  theme?: Theme;
}> = ({ children, onClick, variant = 'primary', className = '', disabled, fullWidth, loading, theme }) => {
  const baseStyle = "px-4 py-3 rounded-2xl font-bold transition-all duration-200 active:scale-95 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "text-white shadow-lg shadow-indigo-200",
    secondary: "bg-white text-gray-800 border border-gray-100 shadow-sm hover:bg-gray-50",
    outline: "border-2 text-indigo-600 bg-transparent",
    danger: "bg-red-500 text-white shadow-md shadow-red-200",
    success: "bg-green-500 text-white shadow-md shadow-green-200",
    glass: "bg-white/20 backdrop-blur-md text-white border border-white/30"
  };

  const dynamicStyle = variant === 'primary' && theme 
    ? { backgroundColor: theme.primary, boxShadow: `0 10px 15px -3px ${theme.primary}40` } 
    : {};
  
  const outlineStyle = variant === 'outline' && theme
    ? { borderColor: theme.primary, color: theme.primary }
    : {};

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      style={{ ...dynamicStyle, ...outlineStyle }}
      className={`${baseStyle} ${variant === 'primary' && !theme ? 'bg-indigo-600' : ''} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${disabled || loading ? 'opacity-70 cursor-not-allowed' : ''} ${className}`}
    >
      {loading ? (
        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : children}
    </button>
  );
};

const Input: React.FC<{
  label?: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon?: React.ReactNode;
  variant?: 'default' | 'auth';
}> = ({ label, type = 'text', placeholder, value, onChange, icon, variant = 'default' }) => (
  <div className="mb-4">
    {label && <label className={`block text-sm font-medium mb-1 ${variant === 'auth' ? 'text-white/90' : 'text-gray-700'}`}>{label}</label>}
    <div className="relative">
      {icon && <div className={`absolute left-3 top-3.5 ${variant === 'auth' ? 'text-white/60' : 'text-gray-400'}`}>{icon}</div>}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full p-3.5 rounded-2xl outline-none transition-all ${icon ? 'pl-10' : ''} 
          ${variant === 'auth' 
            ? 'bg-white/20 border border-white/20 text-white placeholder-white/50 focus:bg-white/30' 
            : 'border border-gray-200 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-indigo-500'}`}
      />
    </div>
  </div>
);

const TypingIndicator = () => (
  <div className="flex space-x-1 p-2 bg-gray-100 rounded-2xl w-16 items-center justify-center rounded-bl-none">
    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
  </div>
);

// --- Helper Functions ---

const generateMockHistory = () => {
  const history = [];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  // Create last 7 days data
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayName = days[d.getDay()];
    history.push({
      date: dayName,
      xp: Math.floor(Math.random() * 50) + 20,
      minutes: Math.floor(Math.random() * 90) + 15 // Random minutes between 15 and 105
    });
  }
  return history;
};

// --- Screen Components ---

const SplashScreen = ({ theme }: { theme: Theme }) => (
  <div className="h-screen w-full flex flex-col items-center justify-center text-white" 
       style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }}>
    <img src={APP_LOGO} alt="iGraduate" className="w-32 h-32 mb-6 animate-bounce drop-shadow-lg" />
    <h1 className="text-4xl font-extrabold tracking-widest drop-shadow-md">iGRADUATE</h1>
    <p className="text-white/80 mt-2 text-sm font-medium">Empowering Your Future</p>
  </div>
);

const AuthScreen = ({ theme }: { theme: Theme }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailAuth = async () => {
    if (!email || !password) {
      setError('Please fill in email and password.');
      return;
    }
    if (!isLogin && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        await userCredential.user.reload();
      }
    } catch (err: any) {
      console.error(err);
      let msg = err.message.replace('Firebase:', '').trim();
      if (err.code === 'auth/unauthorized-domain') {
        msg = "Domain not authorized. Add this domain in Firebase Console > Authentication > Settings > Authorized Domains.";
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
         msg = "Invalid email or password. Please check your credentials.";
      } else if (err.code === 'auth/email-already-in-use') {
         msg = "This email is already registered. Please sign in instead.";
      } else if (err.code === 'auth/weak-password') {
         msg = "Password is too weak. It should be at least 6 characters.";
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error(err);
      let msg = err.message.replace('Firebase:', '').trim();
      if (err.code === 'auth/unauthorized-domain') {
        msg = "Domain not authorized. Add this domain in Firebase Console > Authentication > Settings > Authorized Domains.";
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center p-8 transition-colors duration-500"
         style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }}>
      
      <div className="mb-8">
         <h2 className="text-4xl font-bold text-white mb-2">{isLogin ? "Let's Sign you in." : "Create Account"}</h2>
         <p className="text-white/80 text-lg">{isLogin ? "Welcome Back!" : "Start your journey today."}</p>
      </div>

      <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-xl">
        {error && (
          <div className="bg-red-500/80 text-white text-sm p-3 rounded-xl mb-4 border border-red-400">
            {error}
          </div>
        )}

        {!isLogin && (
          <Input variant="auth" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} icon={<UserIcon size={18}/>} />
        )}
        <Input variant="auth" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} icon={<Mail size={18}/>} />
        <Input variant="auth" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} icon={<Lock size={18}/>} />
        
        <Button fullWidth onClick={handleEmailAuth} loading={loading} className="!bg-white !text-indigo-600 shadow-none hover:bg-white/90 mb-4">
          {isLogin ? 'Sign In with Email' : 'Sign Up with Email'}
        </Button>

        <div className="relative flex py-2 items-center mb-4">
            <div className="flex-grow border-t border-white/30"></div>
            <span className="flex-shrink-0 mx-4 text-white/60 text-sm">Or continue with</span>
            <div className="flex-grow border-t border-white/30"></div>
        </div>

        <div className="flex gap-3">
          <button onClick={handleGoogleAuth} className="flex-1 bg-white/20 hover:bg-white/30 transition-colors py-3 rounded-2xl flex items-center justify-center gap-2 border border-white/20">
             <span className="text-white font-bold text-sm">Google</span>
          </button>
          <button className="flex-1 bg-white/20 hover:bg-white/30 transition-colors py-3 rounded-2xl flex items-center justify-center gap-2 border border-white/20 opacity-50 cursor-not-allowed">
             <Smartphone size={18} className="text-white" />
             <span className="text-white font-bold text-sm">Phone</span>
          </button>
        </div>
      </div>

      <p className="text-center mt-8 text-white/80">
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <span className="text-white font-bold cursor-pointer hover:underline" onClick={() => { setIsLogin(!isLogin); setError(''); }}>
          {isLogin ? 'Register' : 'Sign In'}
        </span>
      </p>
    </div>
  );
};

const OnboardingScreen = ({ user, onComplete, theme }: { user: User | null, onComplete: (uni: string, prog: string) => void, theme: Theme }) => {
  const [step, setStep] = useState(1);
  const [selUni, setSelUni] = useState('');
  const [selProg, setSelProg] = useState('');
  const [search, setSearch] = useState('');

  const finishOnboarding = () => {
    onComplete(selUni, selProg);
  };

  const filteredUnis = MOCK_UNIVERSITIES.filter(u => u.name.toLowerCase().includes(search.toLowerCase()));
  const filteredProgs = MOCK_PROGRAMS.filter(p => p.universityId === selUni && p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="min-h-screen bg-white flex flex-col relative overflow-hidden">
      <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -z-10 -mr-20 -mt-20"></div>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-50 rounded-full blur-3xl -z-10 -ml-20 -mb-20"></div>

      <div className="p-6 pt-12 flex-1 flex flex-col">
        {step < 3 && (
          <div className="mb-6">
            <h1 className="text-3xl font-extrabold text-slate-900 mb-2">
              {step === 1 ? 'Choose your Campus' : 'Select your Major'}
            </h1>
            <p className="text-gray-500">
              {step === 1 
                ? 'Find your university to access specialized resources.' 
                : 'Search specifically for your program (e.g. Nursing, Mining, Law).'}
            </p>
          </div>
        )}

        {step < 3 && (
           <div className="relative mb-6">
             <Search className="absolute left-4 top-3.5 text-gray-400" size={20} />
             <input 
               value={search}
               onChange={(e) => setSearch(e.target.value)}
               placeholder={step === 1 ? "Search University..." : "Search Program (e.g. Nursing)..."}
               className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl border-none outline-none focus:ring-2 focus:ring-indigo-100 transition-all font-medium"
               autoFocus
             />
           </div>
        )}

        <div className="flex-1 overflow-y-auto no-scrollbar space-y-3">
          {step === 1 && filteredUnis.map(u => (
            <div 
              key={u.id} 
              onClick={() => { setSelUni(u.id); setStep(2); setSearch(''); }} 
              className="group p-4 bg-white border border-gray-100 rounded-2xl hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-100 transition-all cursor-pointer flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-2xl group-hover:bg-indigo-50 transition-colors">
                🏛️
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-800 group-hover:text-indigo-700 transition-colors">{u.name}</h3>
                <p className="text-xs text-gray-400 font-medium">Zambia</p>
              </div>
              <ChevronRight className="text-gray-300 group-hover:text-indigo-500" size={20} />
            </div>
          ))}

          {step === 2 && (
            <>
              {filteredProgs.length === 0 ? (
                 <div className="text-center py-10 opacity-50">
                    <p>No programs found matching "{search}".</p>
                    <p className="text-sm mt-2">Try a broader term like "Engineering" or "Science".</p>
                 </div>
              ) : (
                filteredProgs.map(p => (
                  <div 
                    key={p.id} 
                    onClick={() => { setSelProg(p.id); setStep(3); }} 
                    className="group p-4 bg-white border border-gray-100 rounded-2xl hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-100 transition-all cursor-pointer flex items-center gap-4"
                  >
                    <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors">
                      <GraduationCap size={24} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-800 group-hover:text-indigo-700 transition-colors">{p.name}</h3>
                      <p className="text-xs text-gray-400 font-medium">{p.school}</p>
                    </div>
                    <ChevronRight className="text-gray-300 group-hover:text-indigo-500" size={20} />
                  </div>
                ))
              )}
            </>
          )}

          {step === 3 && (
             <div className="flex flex-col items-center justify-center h-full text-center p-6 animate-in zoom-in-95 duration-500">
               <div className="w-24 h-24 rounded-full bg-green-100 text-green-600 flex items-center justify-center mb-8 shadow-sm">
                 <CheckCircle size={48} />
               </div>
               <h2 className="text-2xl font-bold text-gray-900 mb-2">You're All Set!</h2>
               <p className="text-gray-500 mb-8 max-w-xs">
                 Your dashboard has been customized for <strong>{MOCK_PROGRAMS.find(p => p.id === selProg)?.name}</strong>.
               </p>
               <Button fullWidth onClick={finishOnboarding} theme={theme} className="max-w-xs mx-auto">
                 Go to Dashboard
               </Button>
             </div>
          )}
        </div>

        {step < 3 && (
          <div className="pt-4 flex justify-center gap-2">
            <div className={`w-2 h-2 rounded-full transition-all ${step === 1 ? 'bg-indigo-600 w-6' : 'bg-gray-200'}`}></div>
            <div className={`w-2 h-2 rounded-full transition-all ${step === 2 ? 'bg-indigo-600 w-6' : 'bg-gray-200'}`}></div>
            <div className={`w-2 h-2 rounded-full transition-all ${step === 3 ? 'bg-indigo-600 w-6' : 'bg-gray-200'}`}></div>
          </div>
        )}
      </div>
    </div>
  );
};

const PDFPageRenderer = ({ pdfDoc, pageNum, scaleMultiplier, containerWidth }: { pdfDoc: any, pageNum: number, scaleMultiplier: number, containerWidth: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let renderTask: any = null;
    const renderPage = async () => {
        if (!pdfDoc || !canvasRef.current || !containerWidth) return;
        setLoading(true);
        try {
            const page = await pdfDoc.getPage(pageNum);
            const viewportRaw = page.getViewport({ scale: 1 });
            const effectiveWidth = Math.max(containerWidth, 300);
            const scale = (effectiveWidth / viewportRaw.width) * scaleMultiplier;
            const viewport = page.getViewport({ scale });
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');
            if (!context) return;
            const outputScale = window.devicePixelRatio || 1;
            canvas.width = Math.floor(viewport.width * outputScale);
            canvas.height = Math.floor(viewport.height * outputScale);
            canvas.style.width = Math.floor(viewport.width) + "px";
            canvas.style.height = Math.floor(viewport.height) + "px";
            const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;
            renderTask = page.render({ canvasContext: context, transform, viewport });
            await renderTask.promise;
            setLoading(false);
        } catch(e: any) { if (e.name !== 'RenderingCancelledException') console.error("Page render error: ", e); }
    };
    renderPage();
    return () => { if (renderTask) renderTask.cancel(); }
  }, [pdfDoc, pageNum, scaleMultiplier, containerWidth]);

  return (
    <div className="relative mb-2 shadow-sm bg-white" style={{ minHeight: '200px' }}>
       <canvas ref={canvasRef} className="block w-full mx-auto" />
       {loading && <div className="absolute inset-0 flex items-center justify-center bg-gray-50/50"><div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>}
    </div>
  );
}

const FileViewer = ({ url, name, onClose }: { url: string; name: string; onClose: () => void }) => {
  const extension = name.split('.').pop()?.toLowerCase() || '';
  const isPdf = extension === 'pdf';
  const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(extension);
  const isYoutube = url.includes('youtube.com') || url.includes('youtu.be');
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [numPages, setNumPages] = useState(0);
  const [isLoading, setIsLoading] = useState(isPdf);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [scaleMultiplier, setScaleMultiplier] = useState(1.0); 
  const [containerWidth, setContainerWidth] = useState<number>(0);

  const getEmbedUrl = (url: string) => {
    let videoId = '';
    if (url.includes('youtube.com/watch?v=')) { videoId = url.split('v=')[1].split('&')[0]; } else if (url.includes('youtu.be/')) { videoId = url.split('youtu.be/')[1]; } else if (url.includes('youtube.com/embed/')) { return url; }
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  };
  useEffect(() => {
    const updateWidth = () => { if (containerRef.current) setContainerWidth(containerRef.current.clientWidth); };
    updateWidth();
    const resizeObserver = new ResizeObserver(() => { updateWidth(); });
    if (containerRef.current) resizeObserver.observe(containerRef.current);
    window.addEventListener('resize', updateWidth);
    const timeout = setTimeout(updateWidth, 350);
    return () => { resizeObserver.disconnect(); window.removeEventListener('resize', updateWidth); clearTimeout(timeout); };
  }, [isFullScreen, isLoading]);

  useEffect(() => {
    if (!isPdf) return;
    let isCancelled = false;
    const loadPdf = async () => {
      try {
        setIsLoading(true); setRenderError(null);
        const loadingTask = pdfjs.getDocument(url);
        const pdf = await loadingTask.promise;
        if (!isCancelled) { setPdfDoc(pdf); setNumPages(pdf.numPages); setIsLoading(false); }
      } catch (err) { if (!isCancelled) { console.error("Error loading PDF:", err); setRenderError("Failed to load PDF."); setIsLoading(false); } }
    };
    loadPdf(); return () => { isCancelled = true; };
  }, [url, isPdf]);

  const handleZoomIn = () => setScaleMultiplier(prev => Math.min(prev + 0.25, 3.0));
  const handleZoomOut = () => setScaleMultiplier(prev => Math.max(prev - 0.25, 0.5));
  const handleDownload = () => {
    const link = document.createElement('a'); link.href = url; link.download = name; document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-gray-900/95 backdrop-blur-sm flex justify-center items-center">
      <div className={`flex flex-col bg-gray-900 shadow-2xl relative transition-all duration-300 ${isFullScreen ? 'w-full h-full rounded-none' : 'w-full max-w-md h-[95%] rounded-xl overflow-hidden'}`}>
        <div className="h-14 bg-gray-800 flex items-center justify-between px-4 text-white shadow-md z-10 shrink-0">
          <div className="flex items-center gap-2"><button onClick={onClose} className="p-2 -ml-2 hover:bg-white/10 rounded-full transition-colors"><ArrowLeft size={24} /></button><h3 className="font-medium text-sm truncate max-w-[150px] md:max-w-[200px]">{name}</h3></div>
          <div className="flex items-center gap-1"><button onClick={handleDownload} className="p-2 hover:bg-white/10 rounded-full transition-colors"><Download size={20} /></button>{isPdf && (<button onClick={() => setIsFullScreen(!isFullScreen)} className="p-2 hover:bg-white/10 rounded-full transition-colors">{isFullScreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}</button>)}</div>
        </div>
        <div ref={containerRef} className="flex-1 bg-gray-900 overflow-auto relative no-scrollbar" id="file-container">
          {isPdf && (<div className="min-h-full min-w-full bg-gray-900 flex flex-col items-center py-4">{isLoading && <div className="absolute inset-0 flex items-center justify-center z-20"><div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>}{!isLoading && !renderError && pdfDoc && Array.from({ length: numPages }, (_, i) => (<div key={i + 1} style={{ width: containerWidth ? (containerWidth * scaleMultiplier) : '100%' }} className="max-w-none"><PDFPageRenderer pdfDoc={pdfDoc} pageNum={i + 1} scaleMultiplier={scaleMultiplier} containerWidth={containerWidth} /></div>))}</div>)}
          {isYoutube && (<div className="flex items-center justify-center min-h-full w-full bg-black"><iframe width="100%" height="100%" src={getEmbedUrl(url)} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="aspect-video w-full max-h-full"></iframe></div>)}
          {isImage && (<div className="flex items-center justify-center min-h-full w-full p-2"><img src={url} alt={name} className="max-w-full max-h-full object-contain rounded shadow-lg" /></div>)}
          {!isPdf && !isImage && !isYoutube && (<div className="flex flex-col items-center justify-center text-white h-full p-6 text-center w-full"><div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-6"><FileIcon size={40} className="text-gray-400" /></div><h3 className="text-xl font-bold mb-2">Preview Unavailable</h3><Button onClick={handleDownload} variant="primary" className="!bg-indigo-600"><Download size={18} /> Download</Button></div>)}
        </div>
        {isPdf && (<div className="bg-gray-800 p-3 flex justify-center items-center safe-area-bottom shrink-0 z-20"><div className="flex items-center gap-4 bg-gray-700/50 px-4 py-1.5 rounded-full backdrop-blur-sm border border-white/5"><button onClick={handleZoomOut} className="p-1.5 hover:bg-white/10 text-white rounded-full transition-colors active:scale-90"><ZoomOut size={18} /></button><span className="text-xs text-gray-300 font-medium w-8 text-center">{Math.round(scaleMultiplier * 100)}%</span><button onClick={handleZoomIn} className="p-1.5 hover:bg-white/10 text-white rounded-full transition-colors active:scale-90"><ZoomIn size={18} /></button></div></div>)}
      </div>
    </div>
  );
};

const StudyScreen = ({ theme, user, libraryItems, setLibraryItems }: { theme: Theme, user: User | null, libraryItems: LibraryItem[], setLibraryItems: React.Dispatch<React.SetStateAction<LibraryItem[]>> }) => {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [viewingFile, setViewingFile] = useState<LibraryItem | null>(null);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentFolder = libraryItems.find(i => i.id === currentFolderId);
  const currentItems = libraryItems.filter(i => {
    if (i.parentId !== currentFolderId) return false;
    if (i.type === 'FILE') {
        if (user?.role === UserRole.ADMIN) return true; 
        if (i.status === 'APPROVED') return true; 
        if (i.uploaderId === user?.id) return true; 
        return false; 
    }
    return true; 
  });
  const rootFolders = libraryItems.filter(i => i.parentId === null);
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && currentFolderId && user) {
      const isAutoApproved = user.role === UserRole.ADMIN;
      const newFile: LibraryItem = { id: `file_${Date.now()}`, name: file.name, type: 'FILE', parentId: currentFolderId, date: new Date().toISOString().split('T')[0], size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`, url: URL.createObjectURL(file), status: isAutoApproved ? 'APPROVED' : 'PENDING', uploaderId: user.id, uploaderName: user.name };
      setLibraryItems(prev => [...prev, newFile]);
      if (!isAutoApproved) alert("File uploaded successfully! It will be visible once approved.");
    }
  };
  const triggerUpload = () => { fileInputRef.current?.click(); };
  const handleCreateFolder = () => { if (!newFolderName.trim()) return; const newFolder: LibraryItem = { id: `folder_${Date.now()}`, name: newFolderName, type: 'FOLDER', parentId: currentFolderId, date: new Date().toISOString().split('T')[0], status: 'APPROVED' }; setLibraryItems(prev => [...prev, newFolder]); setNewFolderName(''); setIsCreatingFolder(false); };
  const handleDeleteItem = (e: React.MouseEvent, item: LibraryItem) => { e.stopPropagation(); if (window.confirm(`Delete "${item.name}"?`)) { setLibraryItems(prev => prev.filter(i => i.id !== item.id && i.parentId !== item.id)); } };
  const handleBack = () => { if (!currentFolderId) return; const current = libraryItems.find(i => i.id === currentFolderId); if (current && current.parentId) setCurrentFolderId(current.parentId); else setCurrentFolderId(null); };

  return (
    <div className="min-h-screen pb-24 flex flex-col" style={{ backgroundColor: theme.bg }}>
      {viewingFile && viewingFile.url && <FileViewer url={viewingFile.url} name={viewingFile.name} onClose={() => setViewingFile(null)} />}
      <div className="px-6 pt-12 pb-4 shadow-sm z-10 sticky top-0 bg-white/90 backdrop-blur-md transition-colors" style={{ color: theme.text }}>
        <div className="flex items-center gap-3">{currentFolderId ? (<button onClick={handleBack} className="p-2 -ml-2 rounded-full hover:bg-gray-100/50 transition-colors"><ArrowLeft size={24} style={{ color: theme.text }} /></button>) : (<div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}><Library size={20} /></div>)}<h2 className="text-2xl font-bold">{currentFolderId ? currentFolder?.name : 'My Library'}</h2></div>
        {!currentFolderId && <p className="text-sm mt-1 opacity-60">Select a program to access materials</p>}
      </div>
      <div className="flex-1 p-6">
        <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
        {user?.role === UserRole.ADMIN && (<div className="flex justify-end mb-4"><button onClick={() => setIsCreatingFolder(!isCreatingFolder)} className="flex items-center gap-1 text-sm font-bold px-4 py-2 rounded-xl transition-colors bg-white shadow-sm border border-gray-100" style={{ color: theme.primary }}><FolderPlus size={18} /> New Folder</button></div>)}
        {isCreatingFolder && user?.role === UserRole.ADMIN && (<div className="mb-4 flex gap-2 animate-in fade-in slide-in-from-top-2"><input autoFocus value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} placeholder="Folder name..." className="flex-1 p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 outline-none" style={{ '--tw-ring-color': theme.primary } as any} onKeyDown={(e) => e.key === 'Enter' && handleCreateFolder()} /><Button onClick={handleCreateFolder} theme={theme} className="py-2 px-4 rounded-xl text-sm">Add</Button></div>)}
        {!currentFolderId && (<div className="grid grid-cols-2 gap-4">{rootFolders.map(folder => (<div key={folder.id} onClick={() => setCurrentFolderId(folder.id)} className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center gap-3 aspect-square hover:shadow-md transition-all active:scale-95 cursor-pointer relative group" style={{ borderColor: `${theme.primary}20` }}>{user?.role === UserRole.ADMIN && (<button onClick={(e) => handleDeleteItem(e, folder)} className="absolute top-2 right-2 p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors z-20"><Trash2 size={16} /></button>)}<div className="w-14 h-14 rounded-full flex items-center justify-center mb-1" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}><Folder size={28} fill="currentColor" className="opacity-50" /></div><span className="font-bold text-gray-800 line-clamp-2 leading-tight text-sm">{folder.name}</span><span className="text-xs text-gray-400 font-medium">{libraryItems.filter(i => i.parentId === folder.id).length} Items</span></div>))}</div>)}
        {currentFolderId && (<div className="space-y-3">{currentItems.length === 0 ? (<div className="flex flex-col items-center justify-center py-20 opacity-40" style={{ color: theme.text }}><FileText size={48} className="mb-4 opacity-50" /><p>No documents yet.</p><p className="text-sm">Upload a file to get started.</p></div>) : (currentItems.map(item => (<div key={item.id} onClick={() => { if (item.type === 'FOLDER') { setCurrentFolderId(item.id); } else { setViewingFile(item); } }} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between active:scale-[0.98] transition-transform cursor-pointer hover:border-indigo-100 relative"><div className="flex items-center gap-4 overflow-hidden flex-1"><div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: item.type === 'FOLDER' ? `${theme.primary}15` : '#FEF2F2', color: item.type === 'FOLDER' ? theme.primary : '#EF4444' }}>{item.type === 'FOLDER' ? <Folder size={24} /> : ['jpg','png','jpeg','gif'].some(ext => item.name.toLowerCase().endsWith(ext)) ? <ImageIcon size={24} /> : <FileText size={24} />}</div><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><h4 className="font-bold text-gray-900 truncate pr-2 text-sm">{item.name}</h4>{item.status === 'PENDING' && <span className="text-[10px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full font-bold">Pending</span>}</div><div className="flex items-center gap-2 text-xs text-gray-500 mt-1 font-medium">{item.type === 'FILE' && <><span>{item.date}</span><span>•</span><span>{item.size}</span></>}{item.type === 'FOLDER' && <span>{libraryItems.filter(i => i.parentId === item.id).length} Items</span>}</div></div></div><div className="flex items-center gap-1">{user?.role === UserRole.ADMIN && <button onClick={(e) => handleDeleteItem(e, item)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><Trash2 size={18} /></button>}<ChevronRight size={18} className="text-gray-300 flex-shrink-0" /></div></div>)))}</div>)}
      </div>
      {currentFolderId && (<div className="fixed bottom-24 right-6 z-40"><button onClick={triggerUpload} className="w-14 h-14 rounded-full shadow-lg shadow-indigo-300 text-white flex items-center justify-center transition-transform hover:scale-105 active:scale-95" style={{ backgroundColor: theme.primary, boxShadow: `0 10px 25px -5px ${theme.primary}60` }}><Plus size={28} /></button></div>)}
    </div>
  );
};

const HomeScreen = ({ user, theme, materials, setMaterials, onAddXP, tasks, setTasks }: { user: User | null, theme: Theme, materials: Material[], setMaterials: React.Dispatch<React.SetStateAction<Material[]>>, onAddXP: (xp: number) => void, tasks: DailyTask[], setTasks: React.Dispatch<React.SetStateAction<DailyTask[]>> }) => {
  const [activeTab, setActiveTab] = useState('Videos');
  const userProgram = MOCK_PROGRAMS.find(p => p.id === user?.programId);
  const userCourse = MOCK_COURSES.find(c => c.programId === user?.programId) || MOCK_COURSES[0];
  const [viewingMaterial, setViewingMaterial] = useState<Material | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  
  // Material Upload State
  const [newMaterialTitle, setNewMaterialTitle] = useState('');
  const [uploadSourceType, setUploadSourceType] = useState<'FILE' | 'LINK'>('FILE');
  const [newMaterialLink, setNewMaterialLink] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Task Add State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubtitle, setNewTaskSubtitle] = useState('');

  if (!user) return <div className="p-6">Loading profile...</div>;

  const getMaterialTypeFromTab = (tab: string): MaterialType => {
      switch(tab) { case 'Videos': return 'VIDEO'; case 'Tests': return 'QUIZ'; case 'Homework': return 'ASSIGNMENT'; case 'Notes': return 'NOTE'; case 'Practice': return 'PAPER'; default: return 'NOTE'; }
  };
  const currentType = getMaterialTypeFromTab(activeTab);
  const handleAddMaterial = () => {
    if (!newMaterialTitle) { alert("Please enter a title"); return; }
    let url = '';
    if (uploadSourceType === 'LINK') { if (!newMaterialLink) { alert("Please enter a link"); return; } url = newMaterialLink; } else { if (!selectedFile) { alert("Please select a file"); return; } url = URL.createObjectURL(selectedFile); }
    const newMat: Material = { id: `mat_${Date.now()}`, courseId: userCourse?.id || 'gen', title: newMaterialTitle, type: currentType, isCompleted: false, url: url };
    setMaterials(prev => [newMat, ...prev]); setNewMaterialTitle(''); setNewMaterialLink(''); setSelectedFile(null); setIsUploadModalOpen(false);
  };
  
  const handleDeleteMaterial = (e: React.MouseEvent, id: string) => { 
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    if(window.confirm("Delete this material?")) { 
        setMaterials(prev => prev.filter(m => m.id !== id)); 
    } 
  };
  
  const handleCardClick = (m: Material) => { if (m.url) setViewingMaterial(m); else onAddXP(10); };
  
  const handleAddTask = () => {
    if (!newTaskTitle) return;
    const newTask: DailyTask = { id: `task_${Date.now()}`, title: newTaskTitle, subtitle: newTaskSubtitle || 'Recommended', type: 'VIDEO', timeLabel: 'New', isCompleted: false };
    setTasks(prev => [newTask, ...prev]);
    setNewTaskTitle(''); setNewTaskSubtitle(''); setIsTaskModalOpen(false);
  };
  
  const handleDeleteTask = (e: React.MouseEvent, id: string) => { 
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    if(window.confirm("Delete this recommendation?")) { 
        setTasks(prev => prev.filter(t => t.id !== id)); 
    } 
  };

  const firstName = user.name ? user.name.split(' ')[0] : 'Student';

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: theme.bg }}>
      {viewingMaterial && viewingMaterial.url && <FileViewer url={viewingMaterial.url} name={viewingMaterial.title} onClose={() => setViewingMaterial(null)} />}
      
      {/* Upload Material Modal */}
      {isUploadModalOpen && (<div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in"><div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4"><div className="flex justify-between items-center"><h3 className="text-xl font-bold">Add New {activeTab.slice(0, -1)}</h3><button onClick={() => setIsUploadModalOpen(false)} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button></div><div><label className="text-sm font-bold text-gray-700 block mb-2">Title</label><input value={newMaterialTitle} onChange={(e) => setNewMaterialTitle(e.target.value)} placeholder="Title" className="w-full p-3 bg-gray-50 rounded-xl border-none outline-none focus:ring-2" style={{ '--tw-ring-color': theme.primary } as any} /></div><div><label className="text-sm font-bold text-gray-700 block mb-2">Source Type</label><div className="flex p-1 bg-gray-100 rounded-xl"><button onClick={() => setUploadSourceType('FILE')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${uploadSourceType === 'FILE' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>File Upload</button><button onClick={() => setUploadSourceType('LINK')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${uploadSourceType === 'LINK' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>{activeTab === 'Videos' ? 'YouTube / Link' : 'External Link'}</button></div></div>{uploadSourceType === 'FILE' ? (<div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"><input type="file" ref={fileInputRef} className="hidden" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} /><Upload size={32} className="text-gray-400 mb-2" /><p className="text-sm font-medium text-gray-500 text-center">{selectedFile ? selectedFile.name : "Tap to choose file"}</p></div>) : (<div><label className="text-sm font-bold text-gray-700 block mb-2">Link URL</label><div className="relative"><LinkIcon size={18} className="absolute left-3 top-3.5 text-gray-400" /><input value={newMaterialLink} onChange={(e) => setNewMaterialLink(e.target.value)} placeholder="https://..." className="w-full pl-10 pr-3 py-3 bg-gray-50 rounded-xl border-none outline-none focus:ring-2" style={{ '--tw-ring-color': theme.primary } as any} /></div></div>)}<Button onClick={handleAddMaterial} theme={theme} fullWidth>Add Material</Button></div></div>)}

      {/* Add Task Modal */}
      {isTaskModalOpen && (<div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in"><div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4"><div className="flex justify-between items-center"><h3 className="text-xl font-bold">Add Recommendation</h3><button onClick={() => setIsTaskModalOpen(false)} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button></div><div><label className="text-sm font-bold text-gray-700 block mb-2">Task Title</label><input value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} placeholder="e.g. Watch Anatomy Intro" className="w-full p-3 bg-gray-50 rounded-xl border-none outline-none focus:ring-2" style={{ '--tw-ring-color': theme.primary } as any} /></div><div><label className="text-sm font-bold text-gray-700 block mb-2">Subtitle / Type</label><input value={newTaskSubtitle} onChange={(e) => setNewTaskSubtitle(e.target.value)} placeholder="e.g. Watch a Video" className="w-full p-3 bg-gray-50 rounded-xl border-none outline-none focus:ring-2" style={{ '--tw-ring-color': theme.primary } as any} /></div><Button onClick={handleAddTask} theme={theme} fullWidth>Add Task</Button></div></div>)}

      <div className="p-6 pt-12 pb-8 rounded-b-[40px] shadow-lg mb-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }}><div className="relative z-10 flex justify-between items-center text-white"><div><h1 className="text-xl font-bold">Hello, {firstName}</h1><p className="text-white/80 text-sm font-medium">Better Future for Students</p></div><div className="flex gap-3"><div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full border border-white/10"><Flame size={16} className="text-orange-300 fill-orange-300" /><span className="text-sm font-bold">{user.stats.streak}</span></div>{user.isPremium ? (<div className="w-10 h-10 rounded-full bg-yellow-400 flex items-center justify-center shadow-lg border-2 border-white/20"><Crown size={20} className="text-yellow-900" /></div>) : (<img src={user.profileImage || APP_LOGO} className="w-10 h-10 rounded-full bg-white p-0.5 object-cover" alt="Profile" />)}</div></div></div>
      
      {/* Dynamic Tasks/Recommendations Section */}
      <div className="mx-6 mb-8">
        <div className="flex justify-between items-center mb-4">
           <div className="px-3 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: `${theme.primary}15`, color: theme.primary }}>Today's Tasks</div>
           {user.role === UserRole.ADMIN && (
             <button onClick={() => setIsTaskModalOpen(true)} className="flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors">
               <Plus size={14} /> Add Task
             </button>
           )}
        </div>
        <div className="space-y-3">
          {tasks.length === 0 && <div className="text-center text-sm text-gray-400 py-4 italic">No tasks assigned for today.</div>}
          {tasks.map(task => (
            <div key={task.id} className="p-3 bg-white rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group relative">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 text-red-500 flex items-center justify-center shadow-sm"><Play size={20} fill="currentColor" /></div>
                  <div>
                    <div className="text-xs text-gray-400 font-bold mb-0.5 uppercase tracking-wide">{task.subtitle}</div>
                    <div className="text-sm font-bold text-gray-800">{task.title}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                   <div className="text-xs text-red-500 font-bold bg-red-50 px-2 py-1 rounded-md">{task.timeLabel}</div>
                   {user.role === UserRole.ADMIN && (
                     <button onClick={(e) => handleDeleteTask(e, task.id)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors relative z-20"><Trash2 size={16} /></button>
                   )}
                </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between px-6 mb-4"><div className="flex overflow-x-auto no-scrollbar gap-3 flex-1">{['Videos', 'Tests', 'Homework', 'Notes', 'Practice'].map(t => (<div key={t} onClick={() => setActiveTab(t)} className={`px-4 py-2 rounded-full cursor-pointer whitespace-nowrap text-sm font-bold transition-all border ${activeTab === t ? 'text-white border-transparent shadow-md' : 'bg-white text-gray-400 border-gray-100'}`} style={activeTab === t ? { backgroundColor: theme.primary, boxShadow: `0 4px 10px -2px ${theme.primary}50` } : {}}>{t}</div>))}</div>{user.role === UserRole.ADMIN && (<button onClick={() => setIsUploadModalOpen(true)} className="ml-2 w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md active:scale-95 transition-transform shrink-0" style={{ backgroundColor: theme.primary }}><Plus size={20} /></button>)}</div>
      <div className="px-6 space-y-4">{materials.filter(m => m.courseId === userCourse?.id && m.type === currentType).length === 0 && <div className="text-center py-10 opacity-50 text-sm">No materials here yet.</div>}{materials.filter(m => m.courseId === userCourse?.id && m.type === currentType).map(material => (<div key={material.id} onClick={() => handleCardClick(material)} className="flex bg-white p-4 rounded-2xl shadow-sm border border-gray-100 items-center gap-4 hover:shadow-md transition-shadow cursor-pointer relative group"><div className="relative w-16 h-16 rounded-xl bg-gray-200 overflow-hidden flex-shrink-0"><img src={`https://picsum.photos/seed/${material.id}/200/200`} className="w-full h-full object-cover" alt="Thumbnail" />{material.type === 'VIDEO' && <div className="absolute inset-0 flex items-center justify-center bg-black/30"><Play size={16} className="text-white fill-white"/></div>}</div><div className="flex-1 min-w-0"><div className="flex justify-between items-center mb-1"><span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 text-gray-500 inline-block uppercase tracking-wider">{material.type}</span>{material.isCompleted && <CheckCircle size={14} className="text-green-500" />}</div><h4 className="font-bold text-gray-800 text-sm line-clamp-2 leading-tight pr-4">{material.title}</h4><div className="flex items-center gap-2 mt-2"><Clock size={12} className="text-gray-400" /><span className="text-xs text-gray-400 font-medium">15 mins</span></div></div>{user.role === UserRole.ADMIN ? (<button onClick={(e) => handleDeleteMaterial(e, material.id)} className="p-2.5 rounded-full bg-red-50 text-red-500 hover:bg-red-100 transition-colors relative z-20"><Trash2 size={18} /></button>) : (<Button variant="secondary" className="!p-2.5 !rounded-full bg-gray-50 border-gray-100" onClick={(e) => { e.stopPropagation(); onAddXP(50); }}><ChevronRight size={18} className="text-gray-400" /></Button>)}</div>))}<div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-gray-100 shadow-sm"><span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: theme.primary }}></span><span className="text-xs font-bold" style={{ color: theme.primary }}>Classroom Recordings Available</span></div></div>
    </div>
  );
};

const JDAIScreen = ({ onAddXP, theme }: { onAddXP: (xp: number) => void, theme: Theme }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: "Hi! I'm JD. How can I help you with your studies today?", timestamp: Date.now() }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [smartReplies, setSmartReplies] = useState<string[]>(['Help me study', 'Quiz me', 'Explain a concept']);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, loading]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setSmartReplies([]);
    setLoading(true);

    try {
      // Prepare history for API
      const history = messages.map(m => ({ role: m.role, parts: [m.text] }));
      const response = await generateTutorResponse(history, text);
      
      const modelMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: response.text, timestamp: Date.now() };
      setMessages(prev => [...prev, modelMsg]);
      setSmartReplies(response.smartReplies || []);
      onAddXP(15); // XP for interaction
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "Sorry, I'm having trouble connecting right now.", timestamp: Date.now() }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen pb-20" style={{ backgroundColor: theme.bg }}>
      <div className="p-4 shadow-sm bg-white/80 backdrop-blur-md sticky top-0 z-10 flex items-center gap-3 border-b border-gray-100">
        <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
            <Bot size={24} />
        </div>
        <div>
            <h2 className="font-bold text-gray-800">JD Tutor AI</h2>
            <div className="flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-xs text-gray-500 font-medium">Online</span>
            </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' 
                ? 'rounded-tr-none text-white' 
                : 'bg-white rounded-tl-none text-gray-800 border border-gray-100'
            }`}
            style={msg.role === 'user' ? { backgroundColor: theme.primary } : {}}
            >
                {msg.text}
            </div>
          </div>
        ))}
        {loading && (
             <div className="flex justify-start">
                 <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm">
                     <TypingIndicator />
                 </div>
             </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-gray-100">
        {smartReplies.length > 0 && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar mb-3">
                {smartReplies.map((reply, i) => (
                    <button 
                        key={i} 
                        onClick={() => handleSend(reply)}
                        className="whitespace-nowrap px-3 py-1.5 rounded-full bg-gray-50 text-xs font-bold text-gray-600 border border-gray-200 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-colors"
                    >
                        {reply}
                    </button>
                ))}
            </div>
        )}
        <div className="flex gap-2">
            <input 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend(inputText)}
                placeholder="Ask anything..."
                className="flex-1 bg-gray-100 rounded-full px-4 py-3 outline-none focus:ring-2 focus:bg-white transition-all text-sm"
                style={{ '--tw-ring-color': theme.primary } as any}
            />
            <button 
                onClick={() => handleSend(inputText)}
                disabled={!inputText.trim() || loading}
                className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-transform active:scale-95"
                style={{ backgroundColor: theme.primary }}
            >
                <ArrowLeft size={20} className="rotate-90" />
            </button>
        </div>
      </div>
    </div>
  );
};

const ProfileScreen = ({ user, theme, setTheme, onSignOut, onUpdateUser, onNavigateToAdmin }: { user: User | null, theme: Theme, setTheme: (t: Theme) => void, onSignOut: () => void, onUpdateUser: (u: User) => void, onNavigateToAdmin: () => void }) => {
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [showThemes, setShowThemes] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [editName, setEditName] = useState(user?.name || '');
  const [editUni, setEditUni] = useState(user?.universityId || '');
  const [editProg, setEditProg] = useState(user?.programId || '');
  const [searchProg, setSearchProg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user) return <div className="p-6">Loading...</div>;

  const userProgram = MOCK_PROGRAMS.find(p => p.id === user.programId);
  const userUniversity = MOCK_UNIVERSITIES.find(u => u.id === user.universityId);
  // Match courses to the program or show updated general ones if exact match missing
  const programCourses = MOCK_COURSES.filter(c => c.programId === user.programId || c.programId === 'gen');
  
  const getCourseProgress = (courseId: string) => {
      const courseMaterials = MOCK_MATERIALS.filter(m => m.courseId === courseId);
      if (courseMaterials.length === 0) return Math.floor(Math.random() * 80) + 10;
      const completed = courseMaterials.filter(m => m.isCompleted).length;
      return Math.round((completed / courseMaterials.length) * 100);
  };
  const displayedCourses = showAllCourses ? programCourses : programCourses.slice(0, 3);
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => { onUpdateUser({ ...user, profileImage: reader.result as string }); }; reader.readAsDataURL(file); } };
  const handleSaveSettings = async () => { const updatedUser = { ...user, name: editName, universityId: editUni, programId: editProg }; onUpdateUser(updatedUser); if (auth.currentUser && editName !== user.name) { try { await updateProfile(auth.currentUser, { displayName: editName }); } catch(e) { console.error("Failed to update Firebase profile", e); } } setIsSettingsOpen(false); };
  const availablePrograms = MOCK_PROGRAMS.filter(p => p.universityId === editUni && p.name.toLowerCase().includes(searchProg.toLowerCase()));
  
  // Use mock history if real history is empty or low to show the graph
  const chartData = (user.stats.history && user.stats.history.length > 0 && user.stats.history.some(h => h.minutes > 0)) 
    ? user.stats.history 
    : generateMockHistory();

  return (
    <div className="min-h-screen pb-24 pt-10 relative" style={{ backgroundColor: theme.bg, color: theme.text }}>
      {showThemes && (<div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end"><div className="w-80 h-full bg-white shadow-2xl p-6 animate-in slide-in-from-right duration-300 overflow-y-auto"><div className="flex justify-between items-center mb-6"><h3 className="font-bold text-xl text-gray-900">Customize Theme</h3><button onClick={() => setShowThemes(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"><X size={20} className="text-gray-600" /></button></div><div className="grid grid-cols-2 gap-3">{THEMES.map(t => (<div key={t.name} onClick={() => { setTheme(t); }} className={`p-3 rounded-2xl cursor-pointer border-2 transition-all flex flex-col items-center gap-2 ${theme.name === t.name ? 'border-indigo-600 bg-indigo-50' : 'border-transparent hover:bg-gray-50'}`}><div className="w-full aspect-video rounded-xl shadow-sm" style={{ background: `linear-gradient(135deg, ${t.primary}, ${t.secondary})` }} /><span className="text-xs font-bold text-gray-700 text-center">{t.name}</span></div>))}</div></div></div>)}
      {isSettingsOpen && (<div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in"><div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"><div className="flex justify-between items-center mb-2"><h3 className="text-xl font-bold text-gray-900">Edit Profile</h3><button onClick={() => setIsSettingsOpen(false)} className="p-2 bg-gray-100 rounded-full"><X size={20} /></button></div><div><label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Display Name</label><input value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full p-3 bg-gray-50 rounded-xl border-none outline-none focus:ring-2" style={{ '--tw-ring-color': theme.primary } as any} /></div><div><label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">University</label><select value={editUni} onChange={(e) => { setEditUni(e.target.value); setEditProg(''); }} className="w-full p-3 bg-gray-50 rounded-xl border-none outline-none focus:ring-2" style={{ '--tw-ring-color': theme.primary } as any}><option value="">Select University</option>{MOCK_UNIVERSITIES.map(u => (<option key={u.id} value={u.id}>{u.name}</option>))}</select></div>{editUni && (<div><label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1 block">Program of Study</label><input placeholder="Search program..." value={searchProg} onChange={(e) => setSearchProg(e.target.value)} className="w-full p-2 mb-2 text-sm bg-white border border-gray-200 rounded-lg" /><div className="max-h-40 overflow-y-auto border border-gray-100 rounded-xl bg-gray-50">{availablePrograms.map(p => (<div key={p.id} onClick={() => setEditProg(p.id)} className={`p-3 text-sm cursor-pointer hover:bg-gray-100 ${editProg === p.id ? 'bg-indigo-50 font-bold text-indigo-600' : 'text-gray-700'}`}>{p.name}</div>))}{availablePrograms.length === 0 && <div className="p-3 text-sm text-gray-400">No programs found.</div>}</div></div>)}<Button onClick={handleSaveSettings} theme={theme} fullWidth><Save size={18} /> Save Changes</Button></div></div>)}
      <div className="px-6 mb-6 flex justify-between items-center"><h2 className="text-2xl font-bold">My Profile</h2><div className="flex gap-2"><button onClick={() => setIsSettingsOpen(true)} className="p-2 rounded-full hover:bg-black/5 transition-colors"><Settings size={20} /></button></div></div>
      <div className="mx-6 bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 text-center mb-6 relative overflow-hidden"><div className="absolute -top-10 -left-10 w-32 h-32 rounded-full opacity-10 blur-2xl" style={{ backgroundColor: theme.primary }} /><div className="absolute -bottom-10 -right-10 w-32 h-32 rounded-full opacity-10 blur-2xl" style={{ backgroundColor: theme.secondary }} /><div className="relative inline-block mb-4 group"><input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" /><div className="w-28 h-28 mx-auto rounded-full p-1.5 shadow-lg relative bg-white"><div className="w-full h-full rounded-full overflow-hidden relative cursor-pointer group-hover:opacity-90 transition-opacity" onClick={() => fileInputRef.current?.click()}><img src={user.profileImage || APP_LOGO} className="w-full h-full object-cover" alt="Profile" /><div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"><Camera size={24} className="text-white" /></div></div>{user.isPremium && <div className="absolute -top-1 -right-1 bg-yellow-400 text-yellow-900 p-1.5 rounded-full shadow-md border-2 border-white z-10"><Crown size={14} fill="currentColor" /></div>}</div></div><h3 className="text-xl font-extrabold text-gray-900 mb-1">{user.name}</h3><p className="text-indigo-600 font-bold text-sm mb-0.5" style={{ color: theme.primary }}>{userProgram?.name || 'Program Not Selected'}</p><p className="text-gray-400 text-xs font-medium uppercase tracking-wider">{userUniversity?.name || 'University'}</p><div className="flex justify-center gap-2 mt-6"><div className="flex-1 bg-gray-50 p-3 rounded-2xl border border-gray-100"><div className="text-lg font-black text-gray-800">{user.stats.level}</div><div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Level</div></div><div className="flex-1 bg-gray-50 p-3 rounded-2xl border border-gray-100"><div className="text-lg font-black text-orange-500 flex items-center justify-center gap-1">{user.stats.streak} <Flame size={14} fill="currentColor" /></div><div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Streak</div></div><div className="flex-1 bg-gray-50 p-3 rounded-2xl border border-gray-100"><div className="text-lg font-black text-green-600">{user.stats.xp}</div><div className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">XP</div></div></div></div>
      
      {/* Enhanced Study Chart - Area Graph with Green/Red Gradient and Black Outline */}
      <div className="mx-6 bg-white p-5 rounded-3xl shadow-sm mb-6 border border-gray-100">
        <div className="flex justify-between items-center mb-4"><h4 className="font-bold text-gray-800">Study Activity (Mins)</h4><div className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">Last 7 Days</div></div>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/> {/* Green at top */}
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/> {/* Red fade at bottom */}
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#9ca3af'}} interval={0} />
              <YAxis hide />
              <ReTooltip 
                cursor={{ stroke: '#000', strokeWidth: 1, strokeDasharray: '5 5' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                itemStyle={{ color: '#000', fontWeight: 'bold' }} 
              />
              <Area 
                type="monotone" 
                dataKey="minutes" 
                stroke="#000000" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorMinutes)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Enhanced Progress */}
      <div className="mx-6 mb-6">
         <div className="flex justify-between items-end mb-4"><h4 className="font-bold text-lg">My Progress</h4><button onClick={() => setShowAllCourses(!showAllCourses)} className="text-xs font-bold text-indigo-600 hover:text-indigo-700" style={{ color: theme.primary }}>{showAllCourses ? 'Show Less' : 'View All'}</button></div>
         <div className="space-y-4">
             {programCourses.length === 0 && <div className="text-center text-sm opacity-50 py-4">No specific courses found for this program yet.</div>}
             {displayedCourses.map((course, idx) => {
                 const progress = getCourseProgress(course.id);
                 return (
                    <div key={course.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute left-0 top-0 bottom-0 w-1.5 transition-all group-hover:w-2" style={{ backgroundColor: theme.primary }}></div>
                        <div className="flex justify-between mb-2 pl-2">
                            <div>
                              <span className="font-bold text-sm text-gray-900 block">{course.name}</span>
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{course.code}</span>
                            </div>
                            <span className="font-bold text-sm" style={{ color: theme.primary }}>{progress}%</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden pl-2">
                            <div className="h-full rounded-full transition-all duration-1000 ease-out shadow-sm" style={{ width: `${progress}%`, backgroundColor: theme.primary }} />
                        </div>
                    </div>
                 );
             })}
         </div>
      </div>

      <div className="mx-6 space-y-3 pb-8">
          <h4 className="font-bold text-lg mb-2">Settings</h4>
          <button onClick={() => setIsSettingsOpen(true)} className="w-full bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-all"><div className="flex items-center gap-3"><div className="p-2 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-100 transition-colors"><Edit2 size={20} /></div><span className="font-bold text-gray-700">Edit Profile Details</span></div><ChevronRight size={18} className="text-gray-300" /></button>
          <button onClick={() => setShowThemes(true)} className="w-full bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-all"><div className="flex items-center gap-3"><div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-100 transition-colors"><Palette size={20} /></div><span className="font-bold text-gray-700">App Theme</span></div><div className="flex items-center gap-2"><span className="text-xs font-medium text-gray-400">{theme.name}</span><ChevronRight size={18} className="text-gray-300" /></div></button>
          <div className="w-full bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group"><div className="flex items-center gap-3"><div className="p-2 bg-orange-50 text-orange-500 rounded-xl"><Bell size={20} /></div><span className="font-bold text-gray-700">Notifications</span></div><div className="w-10 h-6 bg-gray-200 rounded-full relative cursor-pointer"><div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" /></div></div>
          
          {/* Admin Dashboard Button */}
          {user.role === UserRole.ADMIN && (
            <button onClick={onNavigateToAdmin} className="w-full bg-slate-800 p-4 rounded-2xl border border-slate-700 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-all">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-700 text-white rounded-xl shadow-sm"><LayoutDashboard size={20} /></div>
                <span className="font-bold text-white">Admin Dashboard</span>
              </div>
              <ChevronRight size={18} className="text-slate-500" />
            </button>
          )}

          <button onClick={onSignOut} className="w-full bg-red-50 p-4 rounded-2xl border border-red-100 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-all mt-6"><div className="flex items-center gap-3"><div className="p-2 bg-white text-red-500 rounded-xl shadow-sm"><LogOut size={20} /></div><span className="font-bold text-red-600">Log Out</span></div></button>
      </div>
    </div>
  );
};

const AdminDashboard = ({ onSignOut, libraryItems, setLibraryItems }: { onSignOut: () => void, libraryItems: LibraryItem[], setLibraryItems: React.Dispatch<React.SetStateAction<LibraryItem[]>> }) => {
  const [view, setView] = useState<'DASHBOARD' | 'APPROVALS' | 'PREMIUM'>('DASHBOARD');
  const [mockUsers, setMockUsers] = useState([
    { id: 'u2', name: 'John Doe', email: 'john@student.unza.zm', isPremium: false },
    { id: 'u3', name: 'Jane Smith', email: 'jane@student.cbu.zm', isPremium: true },
    { id: 'u4', name: 'Michael B', email: 'michael@student.unza.zm', isPremium: false },
  ]);
  const pendingFiles = libraryItems.filter(i => i.status === 'PENDING');
  const handleApprove = (itemId: string) => { setLibraryItems(prev => prev.map(item => item.id === itemId ? { ...item, status: 'APPROVED' } : item)); };
  const handleReject = (itemId: string) => { if (window.confirm("Reject and delete this file?")) { setLibraryItems(prev => prev.filter(item => item.id !== itemId)); } };
  const togglePremium = (userId: string) => { setMockUsers(prev => prev.map(u => u.id === userId ? { ...u, isPremium: !u.isPremium } : u)); };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
           {view !== 'DASHBOARD' && <button onClick={() => setView('DASHBOARD')} className="bg-slate-800 p-2 rounded-full hover:bg-slate-700"><ArrowLeft size={20} /></button>}
           <h1 className="text-2xl font-bold flex items-center gap-2">{view === 'DASHBOARD' && <><Lock size={20}/> Admin Panel</>}{view === 'APPROVALS' && 'Pending Approvals'}{view === 'PREMIUM' && 'Premium Users'}</h1>
        </div>
        <button onClick={onSignOut} className="text-gray-400 hover:text-white text-sm">Sign Out</button>
      </div>
      {view === 'DASHBOARD' && (
        <div className="animate-in fade-in space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-800 p-4 rounded-xl"><h3 className="text-slate-400 text-sm">Pending</h3><p className="text-3xl font-bold text-orange-400">{pendingFiles.length}</p></div>
            <div className="bg-slate-800 p-4 rounded-xl"><h3 className="text-slate-400 text-sm">Premium</h3><p className="text-3xl font-bold text-yellow-400">{mockUsers.filter(u => u.isPremium).length}</p></div>
          </div>
          <h3 className="font-bold mt-6 mb-2">Management</h3>
          <div className="space-y-3">
            <div onClick={() => setView('APPROVALS')} className="bg-slate-800 p-4 rounded-xl flex items-center justify-between cursor-pointer hover:bg-slate-700 transition relative">
              <div className="flex items-center gap-3"><div className="bg-orange-500/20 p-2 rounded-lg text-orange-400"><ShieldCheck size={20}/></div><div><div className="font-medium">File Approvals</div><div className="text-xs text-slate-400">Review user uploads</div></div></div>
              {pendingFiles.length > 0 && <span className="absolute right-12 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{pendingFiles.length} New</span>}
              <ChevronRight size={18} className="text-slate-500"/>
            </div>
            <div onClick={() => setView('PREMIUM')} className="bg-slate-800 p-4 rounded-xl flex items-center justify-between cursor-pointer hover:bg-slate-700 transition">
              <div className="flex items-center gap-3"><div className="bg-yellow-500/20 p-2 rounded-lg text-yellow-400"><Crown size={20}/></div><div><div className="font-medium">Premium Accounts</div><div className="text-xs text-slate-400">Manage subscriptions</div></div></div>
              <ChevronRight size={18} className="text-slate-500"/>
            </div>
          </div>
        </div>
      )}
      {view === 'APPROVALS' && (
        <div className="space-y-3 animate-in slide-in-from-right-4">
            {pendingFiles.length === 0 ? <div className="text-center py-20 text-slate-500"><CheckCircle size={48} className="mx-auto mb-4 opacity-20"/><p>All caught up! No pending files.</p></div> : pendingFiles.map(file => (
                    <div key={file.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                        <div className="flex items-start gap-3 mb-3"><div className="p-2 bg-slate-900 rounded-lg text-blue-400"><FileText size={24}/></div><div><h4 className="font-bold text-sm text-white line-clamp-1">{file.name}</h4><p className="text-xs text-slate-400">Uploaded by: {file.uploaderName || 'Unknown'}</p><p className="text-xs text-slate-500">{file.date} • {file.size}</p></div></div>
                        <div className="flex gap-2"><button onClick={() => handleApprove(file.id)} className="flex-1 bg-green-600 hover:bg-green-500 text-white py-2 rounded-lg text-xs font-bold transition-colors">Approve</button><button onClick={() => handleReject(file.id)} className="flex-1 bg-red-600/20 hover:bg-red-600/30 text-red-400 py-2 rounded-lg text-xs font-bold transition-colors">Reject</button></div>
                    </div>
                ))}
        </div>
      )}
      {view === 'PREMIUM' && (
        <div className="space-y-3 animate-in slide-in-from-right-4">
            {mockUsers.map(u => (
                <div key={u.id} className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center justify-between"><div><div className="font-bold text-sm flex items-center gap-2">{u.name}{u.isPremium && <Crown size={12} className="text-yellow-400" />}</div><div className="text-xs text-slate-400">{u.email}</div></div><button onClick={() => togglePremium(u.id)} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${u.isPremium ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50' : 'bg-slate-700 text-slate-400 border border-slate-600'}`}>{u.isPremium ? 'Active' : 'Basic'}</button></div>
            ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [theme, setTheme] = useState<Theme>(THEMES[0]);
  const [currentScreen, setCurrentScreen] = useState<'SPLASH' | 'AUTH' | 'ONBOARDING' | 'HOME' | 'STUDY' | 'JD' | 'PROFILE' | 'ADMIN'>('SPLASH');
  // Initialize materials, filtering out unwanted "Anatomy" videos aggressively on startup
  const [materials, setMaterials] = useState<Material[]>(
    MOCK_MATERIALS.filter(m => !m.title.toLowerCase().includes('anatomy'))
  );
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>(MOCK_LIBRARY);
  // New State for Tasks
  const [tasks, setTasks] = useState<DailyTask[]>(MOCK_TASKS);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        // Fetch User Data from Firestore
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        let existingUser: User;
        const isAdminEmail = firebaseUser.email?.toLowerCase().includes('admin');

        if (userDocSnap.exists()) {
          // Sync existing user
          existingUser = userDocSnap.data() as User;
          
          let needsUpdate = false;
          // Fallback check for missing name if updated externally
          if (firebaseUser.displayName && existingUser.name !== firebaseUser.displayName) {
             existingUser.name = firebaseUser.displayName;
             needsUpdate = true;
          }

          // Auto-promote to ADMIN if email contains 'admin' (for testing/demo purposes)
          if (isAdminEmail && existingUser.role !== UserRole.ADMIN) {
             existingUser.role = UserRole.ADMIN;
             needsUpdate = true;
          }

          if (needsUpdate) {
             await updateDoc(userDocRef, { 
                 name: existingUser.name,
                 role: existingUser.role 
             });
          }

        } else {
          // Create new user in Firestore if not exists
          const displayName = firebaseUser.displayName || 'Student';
          
          const newUser: User = {
            id: firebaseUser.uid,
            name: displayName,
            email: firebaseUser.email || '',
            role: isAdminEmail ? UserRole.ADMIN : UserRole.STUDENT,
            // Initialize with mock history so charts are not empty on first load
            stats: { 
                xp: 0, 
                level: 1, 
                streak: 1, 
                lastLogin: new Date().toISOString(), 
                studyTimeToday: 0, 
                history: generateMockHistory() 
            },
            isPremium: false
          };

          await setDoc(userDocRef, newUser);
          existingUser = newUser;
        }

        checkStreak(existingUser);
      } else {
        setUser(null);
        if (currentScreen !== 'SPLASH') setCurrentScreen('AUTH');
        else setTimeout(() => setCurrentScreen('AUTH'), 2500);
      }
    });
    return () => unsubscribe();
  }, []);

  const checkStreak = (u: User) => {
    const today = new Date().toISOString().split('T')[0];
    const lastLogin = u.stats.lastLogin.split('T')[0];
    let newStreak = u.stats.streak;
    
    if (today !== lastLogin) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];
      if (lastLogin === yesterdayStr) newStreak += 1;
      else newStreak = 1;
    }
      
    const updatedUser = {
      ...u,
      stats: { ...u.stats, streak: newStreak, lastLogin: new Date().toISOString() }
    };
    saveUser(updatedUser);
    
    if (updatedUser.role === UserRole.ADMIN) {
        // We generally keep them on HOME or ADMIN, let's default to HOME but allow easy switch
        setCurrentScreen('HOME');
    } else if (!updatedUser.universityId || !updatedUser.programId) {
        setCurrentScreen('ONBOARDING');
    } else {
        setCurrentScreen('HOME');
    }
  };

  const saveUser = async (u: User) => {
    setUser(u);
    // Persist to Firestore
    try {
      const userDocRef = doc(db, 'users', u.id);
      await setDoc(userDocRef, u, { merge: true });
    } catch (e) {
      console.error("Error saving user to DB:", e);
    }
  };

  const handleSignOut = () => {
    signOut(auth).then(() => {
        setUser(null);
        setCurrentScreen('AUTH');
    }).catch((error) => console.error("Sign out error", error));
  };

  const addXP = (amount: number) => {
    if (!user) return;
    const newXP = user.stats.xp + amount;
    const newLevel = Math.floor(newXP / 1000) + 1;
    const today = new Date().toISOString().split('T')[0];
    const history = [...user.stats.history];
    const todayEntry = history.find(h => h.date === today); // Note: Simple comparison, in real app match mock date format
    
    // Simple update logic for mock data structure
    // If we were using real dates, we'd find by date string.
    // For now, let's just add to the last entry to simulate 'today'
    if (history.length > 0) {
        history[history.length - 1].minutes += 5; // Add 5 mins per action
        history[history.length - 1].xp += amount;
    }

    saveUser({ ...user, stats: { ...user.stats, xp: newXP, level: newLevel, history } });
  };

  const handleOnboardingComplete = (uni: string, prog: string) => {
    if (user) {
      const updated = { ...user, universityId: uni, programId: prog };
      saveUser(updated);
      setCurrentScreen('HOME');
    }
  };

  return (
    <div className="max-w-md mx-auto relative shadow-2xl min-h-screen overflow-hidden text-slate-900 font-sans" style={{ backgroundColor: theme.bg, color: theme.text }}>
      {currentScreen === 'SPLASH' && <SplashScreen theme={theme} />}
      {currentScreen === 'AUTH' && <AuthScreen theme={theme} />}
      {currentScreen === 'ONBOARDING' && <OnboardingScreen user={user} onComplete={handleOnboardingComplete} theme={theme} />}
      {currentScreen === 'HOME' && <HomeScreen user={user} theme={theme} materials={materials} setMaterials={setMaterials} onAddXP={addXP} tasks={tasks} setTasks={setTasks} />}
      {currentScreen === 'STUDY' && <StudyScreen theme={theme} user={user} libraryItems={libraryItems} setLibraryItems={setLibraryItems} />}
      {currentScreen === 'JD' && <JDAIScreen onAddXP={addXP} theme={theme} />}
      {currentScreen === 'PROFILE' && (
        <ProfileScreen 
            user={user} 
            theme={theme} 
            setTheme={setTheme} 
            onSignOut={handleSignOut} 
            onUpdateUser={saveUser} 
            onNavigateToAdmin={() => setCurrentScreen('ADMIN')}
        />
      )}
      {currentScreen === 'ADMIN' && <AdminDashboard onSignOut={handleSignOut} libraryItems={libraryItems} setLibraryItems={setLibraryItems} />}

      {!['SPLASH', 'AUTH', 'ONBOARDING', 'ADMIN'].includes(currentScreen) && (
        <div className="fixed bottom-0 w-full bg-white border-t border-gray-100 pb-6 pt-2 px-6 flex justify-between items-center z-50 max-w-md">
          {[
            { id: 'HOME', icon: HomeIcon, label: 'Home' },
            { id: 'STUDY', icon: Library, label: 'Library' },
            { id: 'JD', icon: Bot, label: 'JD AI' },
            { id: 'PROFILE', icon: UserIcon, label: 'Profile' },
          ].map(item => (
            <button key={item.id} onClick={() => setCurrentScreen(item.id as any)} className={`flex flex-col items-center p-2 transition-all ${currentScreen === item.id ? 'transform -translate-y-1' : ''}`}>
              <item.icon size={24} className={`mb-1 transition-colors ${currentScreen === item.id ? '' : 'text-gray-400'}`} style={{ color: currentScreen === item.id ? theme.primary : undefined }} />
              <span className={`text-[10px] font-bold transition-colors ${currentScreen === item.id ? '' : 'text-gray-400'}`} style={{ color: currentScreen === item.id ? theme.primary : undefined }}>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}