import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useGoogleLogin } from '@react-oauth/google';
import { useAuthStore } from '../store/useAuthStore';
import { useGoogleStore } from '../store/useGoogleStore';

export default function Register() {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    // For Google Sign Up Flow
    const [googleToken, setGoogleToken] = useState<string | null>(null);
    const [showUsernameInput, setShowUsernameInput] = useState(false);

    const navigate = useNavigate();
    const setAuth = useAuthStore((state) => state.setAuth);
    const setGoogleStoreToken = useGoogleStore((state) => state.setAccessToken);
    const setAutoSync = useGoogleStore((state) => state.setAutoSyncEnabled);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            if (showUsernameInput && googleToken) {
                // Google Sign Up Step 2: Submit Username
                const res = await api.post('/auth/google', { token: googleToken, username });
                setAuth(res.data.access_token, res.data.user);

                // Also set google store token for calendar sync
                setGoogleStoreToken(googleToken);
                setAutoSync(true);

                navigate('/');
            } else {
                // Regular Email/Password Register
                await api.post('/auth/register', {
                    username,
                    email,
                    password,
                });
                navigate('/login');
            }
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.detail || 'Registration failed');
        }
    };

    const googleRegister = useGoogleLogin({
        scope: 'https://www.googleapis.com/auth/calendar.events',
        onSuccess: async (tokenResponse) => {
            setGoogleToken(tokenResponse.access_token);
            setShowUsernameInput(true);
            setError('');
            // We do not auto-submit here. We wait for user to enter username.
        },
        onError: () => setError('Google Sign-Up Failed')
    });

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
                <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
                    {showUsernameInput ? "Choose a Username" : "Create Account"}
                </h1>

                {error && (
                    <div className="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm">
                        {error}
                    </div>
                )}

                {/* Google Sign Up Button */}
                {!showUsernameInput && (
                    <>
                        <button
                            onClick={() => googleRegister()}
                            className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2.5 rounded-lg transition mb-6"
                        >
                            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
                            Sign up with Google
                        </button>
                        <div className="relative mb-6">
                            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
                            <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">Or using email</span></div>
                        </div>
                    </>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            required
                            placeholder="Choose a unique username"
                        />
                    </div>

                    {!showUsernameInput && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    required
                                />
                            </div>
                        </>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition font-medium"
                    >
                        {showUsernameInput ? "Complete Registration" : "Register"}
                    </button>

                    {showUsernameInput && (
                        <button
                            type="button"
                            onClick={() => { setShowUsernameInput(false); setGoogleToken(null); setUsername(''); }}
                            className="w-full text-gray-500 text-sm hover:underline mt-2"
                        >
                            Back to other options
                        </button>
                    )}
                </form>

                {!showUsernameInput && (
                    <p className="mt-4 text-center text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link to="/login" className="text-blue-600 hover:underline">
                            Sign In
                        </Link>
                    </p>
                )}
            </div>
        </div>
    );
}
