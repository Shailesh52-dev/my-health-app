import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { Settings, LogOut, User, HelpCircle, Upload, FileText, Calendar, LayoutDashboard, Home, ChevronDown, ChevronRight, Search } from 'lucide-react';

// === Custom Hooks ===
function useAuth(auth, db) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [auth]);

  const login = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      throw error;
    }
  };

  const register = async (email, password, username) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", userCredential.user.uid), {
        username: username,
        email: email,
      });
      setUser(userCredential.user);
    } catch (error) {
      throw error;
    }
  };

  const logout = () => signOut(auth);

  return { user, loading, login, register, logout };
}

// === Pages ===

// --- Login Page ---
const LoginPage = ({ handleLogin, setEmail, setPassword, setAuthError, authError, setCurrentPage }) => (
  <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 p-6">
    <div className="max-w-md w-full p-10 space-y-6 bg-white/20 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 transform transition-all duration-500 hover:scale-105">
      <h1 className="text-4xl font-extrabold text-center text-white drop-shadow-lg">Welcome Back!</h1>
      <p className="text-center text-white/90">Login to your account</p>
      <form onSubmit={handleLogin} className="space-y-5">
        <input
          type="email"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-5 py-3 bg-white/80 border-2 border-white/50 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all text-gray-800 placeholder-gray-500 shadow-sm"
        />
        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-5 py-3 bg-white/80 border-2 border-white/50 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-200 transition-all text-gray-800 placeholder-gray-500 shadow-sm"
        />
        <button
          type="submit"
          className="w-full py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
        >
          Login
        </button>
      </form>
      {authError && (
        <p className="text-sm text-red-100 text-center bg-red-500/50 rounded-lg p-2 mt-4">{authError}</p>
      )}
      <div className="text-center mt-4">
        <a href="#" className="text-white/90 hover:text-white underline text-sm">Forgot Password?</a>
      </div>
      <div className="text-center text-sm text-white/80 mt-2">
        Don't have an account?{" "}
        <button
          onClick={() => { setCurrentPage('register'); setAuthError(null); }}
          className="text-white font-medium hover:underline"
        >
          Sign Up
        </button>
      </div>
    </div>
  </div>
);

// --- Register Page ---
const RegisterPage = ({ handleRegister, setUsername, setEmail, setPassword, setAuthError, authError, setCurrentPage }) => (
  <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-400 via-teal-400 to-blue-500 p-6">
    <div className="max-w-md w-full p-10 space-y-6 bg-white/20 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/30 transform transition-all duration-500 hover:scale-105">
      <h1 className="text-4xl font-extrabold text-center text-white drop-shadow-lg">Create an Account</h1>
      <p className="text-center text-white/90">Sign up to get started</p>
      <form onSubmit={handleRegister} className="space-y-5">
        <input
          type="text"
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
          className="w-full px-5 py-3 bg-white/80 border-2 border-white/50 rounded-xl focus:outline-none focus:ring-4 focus:ring-green-200 transition-all text-gray-800 placeholder-gray-500 shadow-sm"
        />
        <input
          type="email"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-5 py-3 bg-white/80 border-2 border-white/50 rounded-xl focus:outline-none focus:ring-4 focus:ring-green-200 transition-all text-gray-800 placeholder-gray-500 shadow-sm"
        />
        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-5 py-3 bg-white/80 border-2 border-white/50 rounded-xl focus:outline-none focus:ring-4 focus:ring-green-200 transition-all text-gray-800 placeholder-gray-500 shadow-sm"
        />
        <button
          type="submit"
          className="w-full py-3 bg-white text-green-600 font-semibold rounded-xl hover:bg-gray-100 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
        >
          Register
        </button>
      </form>
      {authError && (
        <p className="text-sm text-red-100 text-center bg-red-500/50 rounded-lg p-2 mt-4">{authError}</p>
      )}
      <div className="text-center text-sm text-white/80 mt-2">
        Already have an account?{" "}
        <button
          onClick={() => { setCurrentPage('login'); setAuthError(null); }}
          className="text-white font-medium hover:underline"
        >
          Login
        </button>
      </div>
    </div>
  </div>
);

// --- Main Dashboard (Home Page) ---
const MainDashboard = ({ currentUserData, mockAppointments, setCurrentPage, fetchUserReports }) => (
  <div className="p-8 bg-gradient-to-br from-green-400 via-teal-400 to-blue-500 rounded-3xl shadow-2xl text-gray-900 min-h-full">
    <h1 className="text-5xl font-extrabold mb-3 drop-shadow-md text-white">Welcome, {currentUserData?.username || 'User'}!</h1>
    <p className="text-white/90 mb-8 text-lg drop-shadow-sm">Your health records dashboard at a glance</p>

    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      {/* Upcoming Appointments */}
      <div className="bg-white/20 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-white/30 transform hover:scale-105 transition-transform duration-300">
        <h2 className="text-2xl font-semibold text-white drop-shadow-sm mb-4">Upcoming Appointments</h2>
        {mockAppointments.length > 0 ? (
          mockAppointments.map((appt, index) => (
            <div key={index} className="flex items-center p-4 rounded-xl bg-white/30 border border-white/40 mb-3 last:mb-0">
              <Calendar size={20} className="text-white mr-4" />
              <div>
                <p className="font-semibold text-white">{appt.title}</p>
                <p className="text-sm text-white/80">{appt.date}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-white/80 text-center py-8">No upcoming appointments.</p>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-white/20 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-white/30 transform hover:scale-105 transition-transform duration-300">
        <h2 className="text-2xl font-semibold text-white drop-shadow-sm mb-4">Recent Activity</h2>
        <p className="text-white/80 text-center py-8">No recent activity available.</p>
      </div>
    </div>

    <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
      <button onClick={() => setCurrentPage('upload')} className="flex-1 py-4 px-6 rounded-full bg-white text-green-600 font-semibold hover:bg-white/90 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1">
        <Upload size={20} className="inline-block mr-2" /> Upload New Record
      </button>
      <button onClick={() => { setCurrentPage('records'); fetchUserReports(); }} className="flex-1 py-4 px-6 rounded-full bg-white text-blue-600 font-semibold hover:bg-white/90 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1">
        <FileText size={20} className="inline-block mr-2" /> View All Records
      </button>
    </div>
  </div>
);

// --- Upload Records Page ---
const UploadRecordsPage = ({ handleFileUpload, uploadProgress, setCurrentPage }) => (
  <div className="p-8 bg-white/20 backdrop-blur-xl rounded-3xl shadow-xl border border-white/30">
    <h1 className="text-3xl font-bold mb-4">Upload New Health Document</h1>
    <p className="text-gray-700 mb-6">Select a file to upload from your device.</p>
    <label className="block w-full text-sm text-gray-500 cursor-pointer bg-gray-100 rounded-2xl p-6 border-2 border-dashed border-gray-300 hover:bg-gray-200 transition-colors duration-300">
      <input type="file" onChange={handleFileUpload} className="hidden" />
      <div className="flex flex-col items-center justify-center space-y-2">
        <Upload size={36} className="text-gray-400" />
        <p className="font-medium text-gray-700">Click to browse or drag and drop file here</p>
        <p className="text-xs text-gray-500">Supports PDF, JPG, PNG, DOCX</p>
      </div>
    </label>
    {uploadProgress > 0 && uploadProgress < 100 && (
      <div className="mt-6 w-full bg-gray-200 rounded-full">
        <div
          className="bg-blue-600 text-xs font-medium text-blue-100 text-center p-1 leading-none rounded-full transition-all duration-300"
          style={{ width: `${uploadProgress}%` }}
        >
          {Math.round(uploadProgress)}%
        </div>
      </div>
    )}
    <button onClick={() => setCurrentPage('dashboard')} className="mt-8 px-6 py-2 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors shadow-sm">
      Back to Dashboard
    </button>
  </div>
);

// --- View All Records Page ---
const ViewAllRecordsPage = ({ userReports, setCurrentPage }) => (
  <div className="p-8 bg-white/20 backdrop-blur-xl rounded-3xl shadow-xl border border-white/30">
    <h1 className="text-3xl font-bold mb-4">My Records</h1>
    <p className="text-gray-700 mb-6">View and access your previously uploaded health documents.</p>
    {userReports.length > 0 ? (
      <ul className="space-y-4">
        {userReports.map((report) => (
          <li key={report.id} className="p-4 bg-white/30 rounded-xl flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <FileText size={20} className="text-gray-700 mr-4" />
              <div>
                <a href={report.downloadURL} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  <p className="font-semibold">{report.filename}</p>
                </a>
                <p className="text-sm text-gray-500">
                  Uploaded on: {new Date(report.createdAt.toDate()).toLocaleString()}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-gray-500 text-center py-8">No records have been uploaded yet.</p>
    )}
    <button onClick={() => setCurrentPage('dashboard')} className="mt-8 px-6 py-2 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors shadow-sm">
      Back to Dashboard
    </button>
  </div>
);

// --- Appointments Page ---
const AppointmentsPage = ({ mockAppointments, setCurrentPage }) => (
  <div className="p-8 bg-white/20 backdrop-blur-xl rounded-3xl shadow-xl border border-white/30">
    <h1 className="text-3xl font-bold mb-4">My Appointments</h1>
    <p className="text-gray-700 mb-6">Your upcoming and past appointments.</p>
    {mockAppointments.length > 0 ? (
      <ul className="space-y-4">
        {mockAppointments.map((appt, index) => (
          <li key={index} className="p-4 bg-white/30 rounded-xl flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <Calendar size={20} className="text-gray-700 mr-4" />
              <div>
                <p className="font-semibold">{appt.title}</p>
                <p className="text-sm text-gray-500">{appt.date}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-gray-500 text-center py-8">No upcoming appointments.</p>
    )}
    <button onClick={() => setCurrentPage('dashboard')} className="mt-8 px-6 py-2 rounded-full border border-gray-300 hover:bg-gray-100 transition-colors shadow-sm">
      Back to Dashboard
    </button>
  </div>
);

// --- Dashboard Layout ---
const DashboardLayout = ({ currentPage, setCurrentPage, currentUserData, handleLogout, fetchUserReports, children }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const navItems = [
    { name: 'Homepage', page: 'dashboard', icon: Home },
    { name: 'Dashboard', page: 'dashboard', icon: LayoutDashboard },
    { name: 'My Records', page: 'records', icon: FileText },
    { name: 'Upload New', page: 'upload', icon: Upload },
    { name: 'Appointments', page: 'appointments', icon: Calendar },
    { name: 'Settings', page: 'settings', icon: Settings },
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gradient-to-br from-gray-50 to-gray-200 font-sans p-4 md:p-8">
      {/* Sidebar */}
      <div className="md:w-64 w-full bg-white/20 backdrop-blur-xl p-6 shadow-2xl rounded-3xl md:rounded-r-none md:mr-0 flex flex-col justify-between mb-4 md:mb-0">
        <div>
          <div className="flex items-center space-x-2 text-gray-800 font-bold mb-8">
            <img src="https://placehold.co/40x40/5b8a6a/fff" alt="Logo" className="rounded-full shadow-lg"/>
            <span className="text-lg text-white drop-shadow-md">MyHealth Records</span>
          </div>
          <nav className="space-y-4">
            {navItems.map((item) => (
              <button
                key={item.page}
                onClick={() => {
                  setCurrentPage(item.page);
                  if (item.page === 'records') fetchUserReports();
                }}
                className={`flex items-center w-full px-4 py-3 rounded-xl transition-colors ${currentPage === item.page ? 'bg-blue-100 text-blue-800 font-semibold shadow-md' : 'text-gray-600 hover:bg-gray-200'}`}
              >
                <item.icon size={20} className="mr-3" /> {item.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 rounded-3xl bg-white/20 backdrop-blur-xl shadow-2xl flex flex-col">
        <div className="flex items-center justify-between mb-8 flex-wrap">
          <div className="relative flex-1 min-w-48 mb-4 sm:mb-0 mr-4">
            <input
              type="text"
              placeholder="Search your records..."
              className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all"
            />
            <Search size={18} className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400" />
          </div>
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center bg-white px-4 py-2 rounded-full shadow-md hover:shadow-lg transition-all"
            >
              <User size={20} className="mr-2 text-gray-700" /> {currentUserData?.username || 'User'}
              <ChevronDown size={16} className="ml-2 text-gray-600" />
            </button>
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <button className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center"><Settings size={16} className="mr-2"/> Settings</button>
                <button className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center"><HelpCircle size={16} className="mr-2"/> Help</button>
                <button onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center text-red-600"><LogOut size={16} className="mr-2"/> Logout</button>
              </div>
            )}
          </div>
        </div>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
};

// --- Main App ---
const App = () => {
  // Firebase initialization
  const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_STORAGE_BUCKET",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID",
  };
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const storage = getStorage(app);

  // Auth state
  const { user, loading, login, register, logout } = useAuth(auth, db);
  const [currentPage, setCurrentPage] = useState('login');
  const [authError, setAuthError] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [currentUserData, setCurrentUserData] = useState(null);
  const [userReports, setUserReports] = useState([]);
  const [mockAppointments, setMockAppointments] = useState([
    { title: 'General Checkup', date: '2025-09-21 10:00 AM' },
    { title: 'Dental Cleaning', date: '2025-09-23 02:00 PM' },
  ]);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Fetch user data
  useEffect(() => {
    if (user) {
      getDoc(doc(db, 'users', user.uid)).then((docSnap) => {
        if (docSnap.exists()) setCurrentUserData(docSnap.data());
      });
    }
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await login(email, password);
      setCurrentPage('dashboard');
      setAuthError(null);
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      await register(email, password, username);
      setCurrentPage('dashboard');
      setAuthError(null);
    } catch (err) {
      setAuthError(err.message);
    }
  };

  const handleLogout = async () => {
    await logout();
    setCurrentPage('login');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const storageRef = ref(storage, `users/${user.uid}/${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed', 
      (snapshot) => {
        setUploadProgress((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
      }, 
      (error) => console.error(error),
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        await addDoc(collection(db, 'reports'), {
          filename: file.name,
          userId: user.uid,
          downloadURL,
          createdAt: new Date()
        });
        setUploadProgress(0);
        alert('File uploaded successfully!');
      }
    );
  };

  const fetchUserReports = async () => {
    const q = query(collection(db, 'reports'), where('userId', '==', user.uid));
    const snapshot = await getDocs(q);
    setUserReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  if (loading) return <p className="p-8">Loading...</p>;

  if (!user) {
    if (currentPage === 'login') {
      return <LoginPage {...{ handleLogin, setEmail, setPassword, setAuthError, authError, setCurrentPage }} />;
    } else {
      return <RegisterPage {...{ handleRegister, setUsername, setEmail, setPassword, setAuthError, authError, setCurrentPage }} />;
    }
  }

  return (
    <DashboardLayout {...{ currentPage, setCurrentPage, currentUserData, handleLogout, fetchUserReports }}>
      {currentPage === 'dashboard' && <MainDashboard {...{ currentUserData, mockAppointments, setCurrentPage, fetchUserReports }} />}
      {currentPage === 'upload' && <UploadRecordsPage {...{ handleFileUpload, uploadProgress, setCurrentPage }} />}
      {currentPage === 'records' && <ViewAllRecordsPage {...{ userReports, setCurrentPage }} />}
      {currentPage === 'appointments' && <AppointmentsPage {...{ mockAppointments, setCurrentPage }} />}
    </DashboardLayout>
  );
};

export default App;