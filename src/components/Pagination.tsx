import React from 'react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';

interface PaginationProps {
    currentPage: number;
    totalItems: number;
    itemsPerPage: number;
    onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ 
    currentPage, 
    totalItems, 
    itemsPerPage, 
    onPageChange 
}) => {
    const totalPages = Math.ceil(totalItems / itemsPerPage);

    if (totalPages <= 1) return null;

    // Generate page numbers to display
    const getPageNumbers = () => {
        const pages: (number | string)[] = [];
        const maxVisiblePages = 5;
        
        if (totalPages <= maxVisiblePages) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 4; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
            } else if (currentPage >= totalPages - 2) {
                pages.push(1);
                pages.push('...');
                for (let i = totalPages - 3; i <= totalPages; i++) {
                    pages.push(i);
                }
            } else {
                pages.push(1);
                pages.push('...');
                for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages);
            }
        }
        
        return pages;
    };

    const pageNumbers = getPageNumbers();

    return (
        <div className="bg-white border border-slate-200 border-t-0 rounded-b-2xl shadow-sm">
            {/* Mobile View: Simple Previous/Next */}
            <div className="flex items-center justify-between p-4 sm:hidden border-t border-slate-100">
                <button
                    onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
                    disabled={currentPage === 1}
                    className="btn-secondary text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <ChevronLeft size={18} className="mr-1" />
                    Previous
                </button>
                <span className="text-sm font-medium text-slate-600">
                    Page <span className="text-primary-700 font-bold">{currentPage}</span> of {totalPages}
                </span>
                <button
                    onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="btn-secondary text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Next
                    <ChevronRight size={18} className="ml-1" />
                </button>
            </div>

            {/* Desktop View: Full Pagination */}
            <div className="hidden sm:flex sm:items-center sm:justify-between px-6 py-4">
                {/* Results Info */}
                <div className="text-sm text-slate-500">
                    Showing page{' '}
                    <span className="font-semibold text-slate-900">{currentPage}</span> of{' '}
                    <span className="font-semibold text-slate-900">{totalPages}</span>
                </div>

                {/* Page Navigation */}
                <nav className="flex items-center gap-1" aria-label="Pagination">
                    {/* Previous Button */}
                    <button
                        onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
                        disabled={currentPage === 1}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-500 
                                 hover:bg-slate-100 hover:text-slate-700 
                                 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-500
                                 transition-all duration-200"
                        aria-label="Previous page"
                    >
                        <ChevronLeft size={20} />
                    </button>

                    {/* Page Numbers */}
                    <div className="flex items-center gap-1">
                        {pageNumbers.map((page, index) => {
                            if (page === '...') {
                                return (
                                    <span 
                                        key={`ellipsis-${index}`} 
                                        className="inline-flex items-center justify-center w-10 h-10 text-slate-400"
                                    >
                                        <MoreHorizontal size={16} />
                                    </span>
                                );
                            }

                            const pageNum = page as number;
                            const isActive = currentPage === pageNum;

                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => onPageChange(pageNum)}
                                    className={`
                                        inline-flex items-center justify-center w-10 h-10 text-sm font-semibold rounded-xl
                                        transition-all duration-200
                                        ${isActive 
                                            ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-md shadow-primary-500/25 hover:shadow-lg hover:shadow-primary-500/30' 
                                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                        }
                                    `}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}
                    </div>

                    {/* Next Button */}
                    <button
                        onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="inline-flex items-center justify-center w-10 h-10 rounded-xl text-slate-500 
                                 hover:bg-slate-100 hover:text-slate-700 
                                 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-slate-500
                                 transition-all duration-200"
                        aria-label="Next page"
                    >
                        <ChevronRight size={20} />
                    </button>
                </nav>
            </div>
        </div>
    );
};

export default Pagination;
