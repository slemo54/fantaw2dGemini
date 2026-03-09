import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { jwtDecode } from 'jwt-decode';
import { LogOut, AlertCircle, ShieldCheck, KeyRound } from 'lucide-react';

interface JwtPayload {
  email: string;
  name: string;
  picture: string;
  hd?: string; // Hosted domain
}

export default function App() {
  const [user, setUser] = useState<JwtPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const isConfigured = Boolean(clientId && clientId.trim() !== '');

  const handleSuccess = (credentialResponse: any) => {
    if (credentialResponse.credential) {
      try {
        const decoded = jwtDecode<JwtPayload>(credentialResponse.credential);
        
        // Verify the domain is mammajumboshrimp.com
        if (
          decoded.email.endsWith('@mammajumboshrimp.com') || 
          decoded.hd === 'mammajumboshrimp.com'
        ) {
          setUser(decoded);
          setError(null);
        } else {
          setError('Access denied. Only @mammajumboshrimp.com accounts are allowed.');
          setUser(null);
        }
      } catch (err) {
        setError('Failed to decode authentication token.');
      }
    }
  };

  const handleError = () => {
    setError('Authentication failed. Please try again.');
  };

  const handleLogout = () => {
    setUser(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Mamma Jumbo Shrimp</h1>
          <p className="text-slate-500 mb-8">Internal employee portal</p>

          {!isConfigured ? (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl text-sm text-left flex flex-col gap-3">
              <div className="flex items-center gap-2 font-semibold text-amber-900">
                <KeyRound size={18} />
                <span>Configuration Required</span>
              </div>
              <p>
                Google Authentication is not configured. Please add your Google Client ID to the environment variables.
              </p>
              <code className="bg-amber-100 px-2 py-1 rounded text-xs font-mono">
                VITE_GOOGLE_CLIENT_ID="your-client-id"
              </code>
            </div>
          ) : !user ? (
            <div className="flex flex-col items-center space-y-4">
              <div className="w-full flex justify-center">
                <GoogleLogin
                  onSuccess={handleSuccess}
                  onError={handleError}
                  hosted_domain="mammajumboshrimp.com"
                  useOneTap
                  theme="outline"
                  size="large"
                  text="signin_with"
                  shape="rectangular"
                />
              </div>
              
              {error && (
                <div className="flex items-start space-x-2 text-red-600 bg-red-50 p-3 rounded-lg text-sm w-full text-left border border-red-100">
                  <AlertCircle size={16} className="mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="relative">
                <img 
                  src={user.picture} 
                  alt={user.name} 
                  className="w-24 h-24 rounded-full border-4 border-emerald-50 shadow-md" 
                  referrerPolicy="no-referrer" 
                />
                <div className="absolute bottom-0 right-0 w-6 h-6 bg-emerald-500 border-2 border-white rounded-full"></div>
              </div>
              
              <div>
                <h2 className="text-xl font-semibold text-slate-900">{user.name}</h2>
                <p className="text-slate-500 text-sm">{user.email}</p>
              </div>
              
              <div className="bg-emerald-50 text-emerald-700 px-4 py-2.5 rounded-xl text-sm font-medium w-full border border-emerald-100">
                Successfully authenticated
              </div>
              
              <button
                onClick={handleLogout}
                className="flex items-center justify-center space-x-2 w-full px-4 py-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors font-medium"
              >
                <LogOut size={18} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
        
        <div className="bg-slate-50 p-4 text-center text-xs text-slate-400 border-t border-slate-100">
          Restricted to @mammajumboshrimp.com accounts only
        </div>
      </div>
    </div>
  );
}
