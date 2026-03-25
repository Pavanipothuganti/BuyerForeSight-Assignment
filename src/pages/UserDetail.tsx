import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchUserDetail } from '../services/userService';
import { 
    ArrowLeft, Mail, Phone, Globe, MapPin, Building2, User as UserIcon, 
    AlertCircle, ExternalLink, Briefcase, WifiOff, Copy, Check, 
    Mailbox, PhoneCall, Globe2, MapPinned
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { User } from '../types/user';

// ============================================================================
// REUSABLE COMPONENTS
// ============================================================================

// Avatar Component with initials
const Avatar: React.FC<{ name: string; size?: 'sm' | 'md' | 'lg' | 'xl' }> = ({ name, size = 'md' }) => {
    const colors = [
        'from-rose-500 to-pink-500',
        'from-amber-500 to-orange-500',
        'from-emerald-500 to-teal-500',
        'from-cyan-500 to-blue-500',
        'from-indigo-500 to-violet-500',
        'from-purple-500 to-fuchsia-500',
    ];
    
    const colorIndex = name.charCodeAt(0) % colors.length;
    
    const sizeClasses = {
        sm: 'h-10 w-10 text-sm',
        md: 'h-14 w-14 text-lg',
        lg: 'h-20 w-20 text-xl',
        xl: 'h-32 w-32 text-4xl',
    };
    
    return (
        <div className={`flex-shrink-0 rounded-full bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center text-white font-bold shadow-lg ${sizeClasses[size]}`}>
            {name.charAt(0).toUpperCase()}
        </div>
    );
};

// Copyable Text Component
const CopyableText: React.FC<{ text: string; icon: React.ReactNode }> = ({ text, icon }) => {
    const [copied, setCopied] = useState(false);
    
    const handleCopy = async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    
    return (
        <div className="flex items-center gap-2 group">
            <span className="text-slate-400 group-hover:text-primary-500 transition-colors">{icon}</span>
            <span className="text-sm font-medium text-slate-700 flex-1">{text}</span>
            <button
                onClick={handleCopy}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-all"
            >
                {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
            </button>
        </div>
    );
};

// Section Card Component
const SectionCard: React.FC<{
    title: string;
    icon: React.ReactNode;
    iconColor?: string;
    iconBg?: string;
    children: React.ReactNode;
    delay?: number;
}> = ({ title, icon, iconColor = 'text-indigo-600', iconBg = 'bg-indigo-50', children, delay = 0 }) => (
    <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.4 }}
        className="card p-6 md:p-8 hover:shadow-lg transition-shadow duration-300"
    >
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100">
            <div className={`h-10 w-10 ${iconBg} ${iconColor} rounded-xl flex items-center justify-center shadow-sm`}>
                {icon}
            </div>
            <h3 className="text-xl font-bold text-slate-900">{title}</h3>
        </div>
        {children}
    </motion.section>
);

// Info Row Component
const InfoRow: React.FC<{ label: string; value: string | React.ReactNode; icon?: React.ReactNode }> = ({ label, value, icon }) => (
    <div className="group py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50/50 -mx-2 px-2 rounded-lg transition-colors">
        <div className="flex items-start gap-3">
            {icon && <div className="mt-0.5 text-slate-400 group-hover:text-primary-500 transition-colors">{icon}</div>}
            <div className="flex-1 min-w-0">
                <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-1">{label}</p>
                {typeof value === 'string' ? (
                    <p className="text-base font-semibold text-slate-800 truncate">{value}</p>
                ) : (
                    value
                )}
            </div>
        </div>
    </div>
);

// ============================================================================
// LOADING STATE
// ============================================================================

const LoadingSpinner: React.FC = () => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/20 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
            <div className="relative">
                <div className="w-12 h-12 border-4 border-slate-200 border-t-primary-600 rounded-full animate-spin" />
            </div>
            <p className="text-slate-500 font-medium animate-pulse">Loading profile...</p>
        </div>
    </div>
);

// ============================================================================
// ERROR STATE
// ============================================================================

const ErrorState: React.FC<{ error: string | null; onBack: () => void }> = ({ error, onBack }) => (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/20 flex items-center justify-center px-4">
        <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-md w-full text-center"
        >
            <div className="card p-10">
                <div className="h-16 w-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 ring-4 ring-red-50">
                    <WifiOff size={32} />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">{error || 'Profile Not Found'}</h2>
                <p className="text-slate-500 mb-8">The user you're looking for doesn't exist or there was a system error.</p>
                <button onClick={onBack} className="btn-primary w-full justify-center">
                    <ArrowLeft size={18} className="mr-2" /> Return to Directory
                </button>
            </div>
        </motion.div>
    </div>
);

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const UserDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadUser = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const data = await fetchUserDetail(id);
                setUser(data);
                setError(null);
            } catch (err) {
                setError('Failed to fetch user details. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        loadUser();
    }, [id]);

    if (loading) return <LoadingSpinner />;
    if (error || !user) return <ErrorState error={error} onBack={() => navigate('/')} />;

    return (
        <div className="min-h-screen pb-20">
            {/* Navbar */}
            <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200/50 sticky top-0 z-50 shadow-sm">
                <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 flex items-center h-16">
                    <motion.button
                        onClick={() => navigate('/')}
                        whileHover={{ x: -2 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center gap-2 text-slate-600 hover:text-primary-600 font-medium transition-colors px-3 py-2 rounded-lg hover:bg-slate-50"
                    >
                        <ArrowLeft size={18} /> 
                        <span className="hidden sm:inline">Directory</span>
                    </motion.button>
                </div>
            </nav>

            <motion.main
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8"
            >
                {/* Profile Header Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="card mb-8 overflow-hidden"
                >
                    {/* Gradient Background */}
                    <div className="h-32 bg-gradient-to-r from-primary-500 via-indigo-500 to-purple-500 relative">
                        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
                    </div>
                    
                    {/* Profile Content */}
                    <div className="px-6 md:px-10 pb-8">
                        <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-16 relative z-10">
                            <Avatar name={user.name} size="xl" />
                            <div className="text-center sm:text-left flex-1">
                                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                                    {user.name}
                                </h1>
                                <p className="text-primary-600 font-semibold text-base mt-1">
                                    @{user.username}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-100">
                                    <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></span>
                                    Active
                                </span>
                            </div>
                        </div>

                        {/* Contact Info Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-100">
                            <motion.div 
                                whileHover={{ scale: 1.02 }}
                                className="p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-primary-200 hover:shadow-sm transition-all group"
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <Mail size={16} className="text-primary-500" />
                                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Email</span>
                                </div>
                                <CopyableText text={user.email} icon={<Mail size={14} />} />
                            </motion.div>
                            
                            <motion.div 
                                whileHover={{ scale: 1.02 }}
                                className="p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-primary-200 hover:shadow-sm transition-all group"
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <Phone size={16} className="text-primary-500" />
                                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Phone</span>
                                </div>
                                <CopyableText text={user.phone} icon={<Phone size={14} />} />
                            </motion.div>
                            
                            <motion.div 
                                whileHover={{ scale: 1.02 }}
                                className="p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-primary-200 hover:shadow-sm transition-all group"
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <Globe size={16} className="text-primary-500" />
                                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Website</span>
                                </div>
                                <a 
                                    href={`https://${user.website}`} 
                                    target="_blank" 
                                    rel="noreferrer" 
                                    className="text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1 group-hover:underline"
                                >
                                    {user.website} 
                                    <ExternalLink size={12} />
                                </a>
                            </motion.div>
                        </div>
                    </div>
                </motion.div>

                {/* Details Sections Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Company Info */}
                    <SectionCard
                        title="Employment Details"
                        icon={<Briefcase size={22} />}
                        iconColor="text-indigo-600"
                        iconBg="bg-indigo-50"
                        delay={0.1}
                    >
                        <div className="space-y-1">
                            <div className="flex items-center gap-2 mb-4">
                                <Building2 size={18} className="text-indigo-500" />
                                <h4 className="text-lg font-bold text-slate-800">{user.company.name}</h4>
                            </div>
                            <InfoRow 
                                label="Business Services" 
                                value={user.company.bs}
                                icon={<Briefcase size={14} />}
                            />
                            <InfoRow 
                                label="Corporate Catchphrase" 
                                value={`"${user.company.catchPhrase}"`}
                                icon={<span className="text-xs">💬</span>}
                            />
                        </div>
                    </SectionCard>

                    {/* Address Info */}
                    <SectionCard
                        title="Physical Location"
                        icon={<MapPin size={22} />}
                        iconColor="text-emerald-600"
                        iconBg="bg-emerald-50"
                        delay={0.2}
                    >
                        <div className="space-y-1">
                            <InfoRow 
                                label="Street Address" 
                                value={(
                                    <div>
                                        <p className="font-medium">{user.address.street}</p>
                                        <p className="text-slate-500 text-sm">{user.address.suite}</p>
                                    </div>
                                )}
                                icon={<MapPinned size={14} />}
                            />
                            <InfoRow 
                                label="City & Zipcode" 
                                value={(
                                    <div>
                                        <p className="font-medium">{user.address.city}</p>
                                        <p className="text-slate-500 text-sm">{user.address.zipcode}</p>
                                    </div>
                                )}
                                icon={<MapPin size={14} />}
                            />
                            <InfoRow 
                                label="Geolocation" 
                                value={(
                                    <div className="flex gap-2 mt-1">
                                        <span className="text-xs font-mono bg-white px-2 py-1 rounded border border-slate-200">
                                            Lat: {user.address.geo.lat}
                                        </span>
                                        <span className="text-xs font-mono bg-white px-2 py-1 rounded border border-slate-200">
                                            Lng: {user.address.geo.lng}
                                        </span>
                                    </div>
                                )}
                                icon={<Globe2 size={14} />}
                            />
                        </div>
                    </SectionCard>
                </div>

                {/* Back Button at Bottom */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="flex justify-center mt-10 pb-8"
                >
                    <button
                        onClick={() => navigate('/')}
                        className="btn-secondary"
                    >
                        <ArrowLeft size={18} className="mr-2" />
                        Back to Directory
                    </button>
                </motion.div>
            </motion.main>
        </div>
    );
};

export default UserDetail;
