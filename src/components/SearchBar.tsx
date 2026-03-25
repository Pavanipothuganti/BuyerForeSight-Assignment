import React from 'react';
import { Search, Users, X } from 'lucide-react';

interface SearchBarProps {
    value: string;
    onChange: (value: string) => void;
    count: number;
    total: number;
}

const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, count, total }) => {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
            {/* Search Input Container */}
            <div className="relative flex-1 max-w-xl w-full">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-slate-400" />
                </div>
                <input
                    type="text"
                    className="input-field pl-12 pr-10"
                    placeholder="Search by name or email address..."
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                />
                {/* Clear Button */}
                {value && (
                    <button
                        onClick={() => onChange('')}
                        className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                    >
                        <X size={18} />
                    </button>
                )}
            </div>

            {/* Results Count Badge */}
            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200">
                <div className="flex items-center gap-2">
                    <Users size={16} className="text-primary-500" />
                    <span className="text-sm font-medium text-slate-600">
                        Showing
                    </span>
                </div>
                <span className="inline-flex items-center justify-center min-w-[3rem] px-2 py-0.5 rounded-lg bg-white text-primary-700 font-bold text-sm border border-primary-100 shadow-sm">
                    {count}
                </span>
                <span className="text-sm text-slate-500 font-medium">
                    {count === 1 ? 'user' : 'users'}
                </span>
                {count !== total && (
                    <span className="text-xs text-slate-400 ml-1">
                        (of {total} total)
                    </span>
                )}
            </div>
        </div>
    );
};

export default SearchBar;
