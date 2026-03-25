import React from 'react';
import { Mail, Phone, Building2, ChevronRight, ArrowUp, ArrowDown, ArrowUpDown, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { User } from '../types/user';
import { SortDirection } from '../utils/sortUtils';

interface UserTableProps {
    users: User[];
    sortConfig: { key: string; direction: SortDirection };
    onSort: (key: string) => void;
}

// Avatar component with initials
const Avatar: React.FC<{ name: string; size?: 'sm' | 'md' | 'lg' }> = ({ name, size = 'md' }) => {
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
        sm: 'h-8 w-8 text-xs',
        md: 'h-10 w-10 text-sm',
        lg: 'h-12 w-12 text-base',
    };
    
    return (
        <div className={`flex-shrink-0 rounded-full bg-gradient-to-br ${colors[colorIndex]} flex items-center justify-center text-white font-bold shadow-inner ring-2 ring-white ${sizeClasses[size]}`}>
            {name.charAt(0).toUpperCase()}
        </div>
    );
};

// Sortable header cell component
const SortableHeader: React.FC<{
    column: string;
    label: string;
    sortConfig: { key: string; direction: SortDirection };
    onSort: (key: string) => void;
}> = ({ column, label, sortConfig, onSort }) => {
    const isActive = sortConfig.key === column;
    
    return (
        <th
            onClick={() => onSort(column)}
            className="th-cell cursor-pointer hover:bg-slate-100 transition-colors group select-none"
        >
            <div className="flex items-center gap-2">
                <span className={isActive ? 'text-primary-700' : ''}>{label}</span>
                <span className="transition-transform group-hover:scale-110">
                    {!isActive ? (
                        <ArrowUpDown size={14} className="text-slate-300 group-hover:text-slate-400" />
                    ) : sortConfig.direction === 'asc' ? (
                        <ArrowUp size={14} className="text-primary-600" />
                    ) : (
                        <ArrowDown size={14} className="text-primary-600" />
                    )}
                </span>
            </div>
        </th>
    );
};

const UserTable: React.FC<UserTableProps> = ({ users, sortConfig, onSort }) => {
    const navigate = useNavigate();

    // Mobile Card View
    const MobileCard: React.FC<{ user: User }> = ({ user }) => (
        <div
            onClick={() => navigate(`/user/${user.id}`)}
            className="p-4 flex flex-col gap-4 bg-white border-b border-slate-100 cursor-pointer hover:bg-slate-50/50 transition-colors"
        >
            {/* User Info Header */}
            <div className="flex items-start gap-3">
                <Avatar name={user.name} size="sm" />
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-slate-900 truncate">{user.name}</h3>
                    <span className="badge-primary mt-1">
                        <Building2 size={10} className="mr-1" />
                        {user.company.name}
                    </span>
                </div>
            </div>

            {/* Contact Info */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Mail size={14} className="text-slate-400 flex-shrink-0" />
                    <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone size={14} className="text-slate-400 flex-shrink-0" />
                    <span>{user.phone}</span>
                </div>
            </div>

            {/* View Button */}
            <button 
                className="btn-secondary w-full flex items-center justify-center gap-1.5"
                onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/user/${user.id}`);
                }}
            >
                <UserCheck size={16} />
                View Details
            </button>
        </div>
    );

    return (
        <div className="card overflow-hidden">
            {/* Mobile View: Stacked Cards */}
            <div className="block md:hidden">
                {users.map((user, index) => (
                    <MobileCard key={user.id} user={user} />
                ))}
            </div>

            {/* Desktop View: Modern Data Table */}
            <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50 sticky top-0 z-10">
                        <tr>
                            <SortableHeader column="name" label="User" sortConfig={sortConfig} onSort={onSort} />
                            <th className="th-cell">Contact Info</th>
                            <SortableHeader column="company.name" label="Company" sortConfig={sortConfig} onSort={onSort} />
                            <th className="th-cell text-right pr-8">Action</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-100">
                        {users.map((user, index) => (
                            <tr
                                key={user.id}
                                onClick={() => navigate(`/user/${user.id}`)}
                                className={`
                                    group cursor-pointer transition-all duration-200 
                                    hover:bg-primary-50/30 hover:shadow-sm
                                    ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}
                                `}
                            >
                                {/* Name Column */}
                                <td className="td-cell">
                                    <div className="flex items-center gap-4">
                                        <Avatar name={user.name} size="md" />
                                        <div>
                                            <div className="text-sm font-bold text-slate-900 group-hover:text-primary-700 transition-colors">
                                                {user.name}
                                            </div>
                                            <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                                                <span className="text-slate-400">@</span>{user.username}
                                            </div>
                                        </div>
                                    </div>
                                </td>

                                {/* Contact Info Column */}
                                <td className="td-cell">
                                    <div className="flex flex-col gap-1.5">
                                        <div className="flex items-center gap-2 text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                                            <Mail size={14} className="text-slate-400 group-hover:text-primary-500 transition-colors flex-shrink-0" />
                                            <span className="truncate">{user.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-600 group-hover:text-slate-900 transition-colors">
                                            <Phone size={14} className="text-slate-400 group-hover:text-primary-500 transition-colors flex-shrink-0" />
                                            <span>{user.phone}</span>
                                        </div>
                                    </div>
                                </td>

                                {/* Company Column */}
                                <td className="td-cell">
                                    <span className="badge-primary flex items-center w-fit">
                                        <Building2 size={12} className="mr-1.5 opacity-70" />
                                        {user.company.name}
                                    </span>
                                </td>

                                {/* Action Column */}
                                <td className="td-cell text-right pr-8">
                                    <button 
                                        className="btn-secondary inline-flex items-center gap-1.5 text-sm opacity-0 group-hover:opacity-100 transition-all duration-200 transform group-hover:translate-x-1"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/user/${user.id}`);
                                        }}
                                    >
                                        View Details
                                        <ChevronRight size={14} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserTable;
