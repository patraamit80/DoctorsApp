const { useState, useEffect } = React;

const AuthComponent = () => {
    const [mode, setMode] = useState('login'); // 'login' or 'signup'
    const [showPassword, setShowPassword] = useState(false);
    
    // Form States
    const [loginId, setLoginId] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    
    const [name, setName] = useState('');
    const [signupId, setSignupId] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [adminCode, setAdminCode] = useState('');

    const toggleMode = (e) => {
        e.preventDefault();
        setMode(mode === 'login' ? 'signup' : 'login');
    };

    const handleLogin = (e) => {
        e.preventDefault();
        const users = JSON.parse(localStorage.getItem('ms_users') || '{}');
        const user = users[loginId];
        
        if (user && user.password === loginPassword) {
            window.setCurrentUser({ id: loginId, name: user.name });
            window.loadDashboard();
        } else {
            window.showToast('Invalid credentials! Please check your ID and password.');
        }
    };

    const handleSignup = (e) => {
        e.preventDefault();
        
        if (adminCode !== window.DOCTOR_REGISTRATION_KEY) {
            return window.showToast('Invalid Clinic Code. Registration denied.');
        }

        const users = JSON.parse(localStorage.getItem('ms_users') || '{}');
        if (users[signupId]) {
            return window.showToast('Doctor ID already exists!');
        }
        
        users[signupId] = { name, password: signupPassword };
        localStorage.setItem('ms_users', JSON.stringify(users));
        
        window.showToast('Account created! Please sign in.');
        setMode('login');
        setLoginId(signupId);
        setAdminCode('');
    };

    // Initialize Lucide icons
    useEffect(() => {
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }, [mode, showPassword]);

    const inputStyle = {
        position: 'relative',
        display: 'flex',
        alignItems: 'center'
    };

    const eyeIconStyle = {
        position: 'absolute',
        right: '12px',
        cursor: 'pointer',
        color: '#64748b',
        display: 'flex',
        alignItems: 'center',
        padding: '8px',
        transition: 'color 0.2s'
    };

    return (
        <div className="auth-card colorful-card" style={{ animation: 'fadeUpIn 0.5s ease' }}>
            <div className="top-nav">
                <button 
                    className="back-link btn-link" 
                    onClick={() => window.switchView('role')}
                >
                    &larr; Back
                </button>
            </div>

            {mode === 'login' ? (
                <form id="login-form" onSubmit={handleLogin} style={{ animation: 'fadeIn 0.3s ease' }}>
                    <h2 style={{ marginBottom: '0.5rem', color: 'var(--primary-color)' }}>Doctor Login</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
                        Access your medical dashboard
                    </p>
                    
                    <div className="input-group">
                        <label>Doctor ID</label>
                        <div style={inputStyle}>
                            <input 
                                type="text" 
                                value={loginId}
                                onChange={(e) => setLoginId(e.target.value)}
                                required 
                                placeholder="Enter your ID" 
                            />
                            <i data-lucide="user" style={{ position: 'absolute', right: '12px', width: '18px', opacity: 0.3 }}></i>
                        </div>
                        <small style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>
                            Hint: Use the ID provided during registration.
                        </small>
                    </div>

                    <div className="input-group">
                        <label>Password</label>
                        <div style={inputStyle}>
                            <input 
                                type={showPassword ? "text" : "password"} 
                                value={loginPassword}
                                onChange={(e) => setLoginPassword(e.target.value)}
                                required 
                                placeholder="••••••••" 
                            />
                            <div 
                                style={eyeIconStyle} 
                                onClick={() => setShowPassword(!showPassword)}
                                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary-color)'}
                                onMouseLeave={(e) => e.currentTarget.style.color = '#64748b'}
                            >
                                <i data-lucide={showPassword ? "eye-off" : "eye"} style={{ width: '20px' }}></i>
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary w-full shadow-effect" style={{ marginTop: '1rem' }}>
                        Sign In
                    </button>
                    
                    <p className="switch-auth">
                        New here? <a href="#" onClick={toggleMode}>Create an ID</a>
                    </p>
                </form>
            ) : (
                <form id="signup-form" onSubmit={handleSignup} style={{ animation: 'fadeIn 0.3s ease' }}>
                    <h2 style={{ marginBottom: '0.5rem', color: 'var(--secondary-color)' }}>Create Doctor ID</h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
                        Join the MS Clinic medical team
                    </p>

                    <div className="input-group">
                        <label>Full Name</label>
                        <input 
                            type="text" 
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required 
                            placeholder="Dr. John Doe" 
                        />
                    </div>

                    <div className="input-group">
                        <label>Choose an ID (Username)</label>
                        <input 
                            type="text" 
                            value={signupId}
                            onChange={(e) => setSignupId(e.target.value)}
                            required 
                            placeholder="johndoe123" 
                        />
                    </div>

                    <div className="input-group">
                        <label>Create Password</label>
                        <div style={inputStyle}>
                            <input 
                                type={showPassword ? "text" : "password"} 
                                value={signupPassword}
                                onChange={(e) => setSignupPassword(e.target.value)}
                                required 
                                placeholder="••••••••" 
                            />
                            <div style={eyeIconStyle} onClick={() => setShowPassword(!showPassword)}>
                                <i data-lucide={showPassword ? "eye-off" : "eye"} style={{ width: '20px' }}></i>
                            </div>
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Clinic Code</label>
                        <div style={inputStyle}>
                            <input 
                                type="password" 
                                value={adminCode}
                                onChange={(e) => setAdminCode(e.target.value)}
                                required 
                                placeholder="Enter secret code" 
                            />
                            <i data-lucide="lock" style={{ position: 'absolute', right: '12px', width: '18px', opacity: 0.3 }}></i>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-secondary w-full shadow-effect" style={{ marginTop: '1rem' }}>
                        Create ID
                    </button>
                    
                    <p className="switch-auth">
                        Already have an ID? <a href="#" onClick={toggleMode}>Sign In</a>
                    </p>
                </form>
            )}
            
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: scale(0.98); }
                    to { opacity: 1; transform: scale(1); }
                }
                .auth-card input {
                    transition: all 0.2s ease;
                }
                .auth-card input:focus {
                    transform: translateY(-1px);
                }
            `}</style>
        </div>
    );
}

const root = ReactDOM.createRoot(document.getElementById('auth-root'));
root.render(<AuthComponent />);
