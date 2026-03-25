import React, { useState, useEffect, useMemo } from 'react';
import { fetchUsers } from '../services/userService';
import SearchBar from '../components/SearchBar';
import UserTable from '../components/UserTable';
import Pagination from '../components/Pagination';
import { Users, AlertCircle, RefreshCw, Search, UserX, WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { User } from '../types/user';
import { useDebounce } from '../hooks/useDebounce';
import { sortData, SortDirection } from '../utils/sortUtils';

// Skeleton loading component
const LoadingSkeleton: React.FC = () => (
    <div className="card rounded-b-none">
        {/* Table Header Skeleton */}
        <div className="hidden md:flex bg-slate-50 px-6 py-4 border-b border-slate-200 gap-4">
            <div className="h-4 bg-slate-200 rounded w-1/4"></div>
            <div className="h-4 bg-slate-200 rounded w-1/4"></div>
            <div className="h-4 bg-slate-200 rounded w-1/4"></div>
        </div>
        
        {/* Table Rows Skeleton */}
        {[...Array(5)].map((_, i) => (
            <div key={i} className="flex flex-col md:flex-row justify-between items-start md:items-center p-5 gap-5 md:gap-4 border-b border-slate-100">
                {/* User Info Skeleton */}
                <div className="flex gap-4 items-center w-full md:w-1/4">
                    <div className="h-10 w-10 rounded-full bg-slate-200"></div>
                    <div className="space-y-2 flex-1">
                        <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                        <div className="h-3 bg-slate-200 rounded w-1/3"></div>
                    </div>
                </div>
                
                {/* Contact Info Skeleton */}
                <div className="hidden md:block space-y-2 w-1/4">
                    <div className="h-3 bg-slate-200 rounded w-3/4"></div>
                    <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                </div>
                
                {/* Company Badge Skeleton */}
                <div className="hidden md:block h-6 bg-slate-200 rounded-full w-28"></div>
                
                {/* Action Button Skeleton */}
                <div className="h-10 bg-slate-200 rounded-xl w-full md:w-28 mt-2 md:mt-0"></div>
            </div>
        ))}
    </div>
);

// Empty state component
const EmptyState: React.FC<{ onClear: () => void; searchQuery: string }> = ({ onClear, searchQuery }) => (
    <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-16 text-center rounded-t-none border-t-0"
    >
        <div className="h-20 w-20 bg-slate-100 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-6">
            <UserX size={40} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">No users found</h3>
        <p className="text-slate-500 mb-2 max-w-sm mx-auto">
            {searchQuery 
                ? `We couldn't find any users matching "${searchQuery}".`
                : 'No users available in the directory.'
            }
        </p>
        {searchQuery && (
            <button
                onClick={onClear}
                className="btn-secondary mt-4"
            >
                Clear search filters
            </button>
        )}
    </motion.div>
);

// Error state component
const ErrorState: React.FC<{ onRetry: () => void; error: string }> = ({ onRetry, error }) => (
    <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="card p-12 text-center rounded-t-none border-t-0 border-red-100 bg-gradient-to-b from-white to-red-50/30"
    >
        <div className="h-16 w-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 ring-4 ring-red-50">
            <WifiOff size={32} />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">Unable to load users</h3>
        <p className="text-slate-500 mb-6 max-w-sm mx-auto">{error}</p>
        <button onClick={onRetry} className="btn-primary">
            <RefreshCw size={18} className="mr-2" /> 
            Try Again
        </button>
    </motion.div>
);

const Dashboard: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [search, setSearch] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: SortDirection }>({
        key: 'name',
        direction: 'asc'
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

    const debouncedSearch = useDebounce(search, 300);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const data = await fetchUsers();
            setUsers(data);
            setError(null);
        } catch (err) {
            setError('Failed to load users. Please check your connection and try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearch]);

    const filteredAndSortedUsers = useMemo(() => {
        let result = users.filter((user) =>
            user.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
            user.email.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
            user.company.name.toLowerCase().includes(debouncedSearch.toLowerCase())
        );

        return sortData(result, sortConfig.key, sortConfig.direction);
    }, [debouncedSearch, sortConfig, users]);

    const paginatedUsers = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredAndSortedUsers.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredAndSortedUsers, currentPage]);

    const handleSort = (key: string) => {
        setSortConfig((prev) => ({
            key,
            direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
        }));
    };

    return (
        <div className="min-h-screen pb-20">
            {/* Modern Navbar */}
            <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200/50 sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        {/* Logo Section */}
                        <div className="flex items-center gap-3">
                            <div className="bg-gradient-to-br from-primary-500 to-indigo-600 p-2.5 rounded-xl text-white shadow-lg shadow-primary-500/20">
                                <Users size={20} />
                            </div>
                            <span className="text-xl font-extrabold text-slate-900 tracking-tight">
                                BuyerForesight <span className="text-primary-600 font-semibold">Connect</span>
                            </span>
                        </div>
                        
                        {/* Status Badge */}
                        <div className="hidden sm:flex items-center gap-3">
                            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100">
                                <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></span>
                                <span className="text-xs font-semibold tracking-wide uppercase">Live</span>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                {/* Header Section */}
                <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-2 flex items-center gap-3">
                                <span className="bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
                                    User Directory
                                </span>
                            </h1>
                            <p className="text-slate-500 text-base md:text-lg max-w-2xl">
                                Manage team members, view contact details, and access company information in one place.
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* Search Bar Container */}
                <div className="card p-4 sm:p-5 rounded-b-none border-b-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                    <SearchBar
                        value={search}
                        onChange={setSearch}
                        count={filteredAndSortedUsers.length}
                        total={users.length}
                    />
                </div>

                {/* Content Area */}
                <AnimatePresence mode="wait">
                    {loading ? (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <LoadingSkeleton />
                        </motion.div>
                    ) : error ? (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <ErrorState onRetry={loadUsers} error={error} />
                        </motion.div>
                    ) : filteredAndSortedUsers.length === 0 ? (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            <EmptyState onClear={() => setSearch('')} searchQuery={debouncedSearch} />
                        </motion.div>
                    ) : (
                        <motion.div
                            key="content"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="rounded-b-2xl overflow-hidden">
                                <UserTable
                                    users={paginatedUsers}
                                    sortConfig={sortConfig}
                                    onSort={handleSort}
                                />
                                <Pagination
                                    currentPage={currentPage}
                                    totalItems={filteredAndSortedUsers.length}
                                    itemsPerPage={itemsPerPage}
                                    onPageChange={setCurrentPage}
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

export default Dashboard;
