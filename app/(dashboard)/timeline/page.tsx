'use client';

import {
  Calendar, Clock, Edit, Plus, Save, Search, Trash, X, Sparkles,
  Star, TrendingUp, ArrowUpDown, Trophy, Filter,
} from 'lucide-react';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AlertDialog from '@/app/components/popups/AlertDialog';

import { useTimeline } from './useTimeline';
import {
  CATEGORIES,
  MAX_HEADING_LENGTH,
  MAX_TITLE_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  containerVariants,
  getCategoryDetails,
} from './timeline.types';

import TimelineEventCard from './components/TimelineEventCard';
import FullscreenModal from './components/FullscreenModal';
import GallerySelectionModal from './components/GallerySelectionModal';
import MediaUploadGrid from './components/MediaUploadGrid';

// ── Shared style tokens (project color pattern from globals.css) ─────────
const inputClass =
  'w-full px-3 py-2.5 rounded-lg border border-[var(--color-bg-mist)] bg-white focus:border-[var(--color-primary-lavender)] focus:ring-2 focus:ring-[var(--color-primary-lavender)]/20 focus:outline-none transition duration-200 text-sm placeholder:text-[var(--color-text-light)]';
const labelClass = 'block text-xs font-semibold text-[var(--color-text-secondary)] mb-1';
const charCountClass = 'text-[10px] text-[var(--color-text-light)] mt-0.5 text-right';

const Page = () => {
  const tl = useTimeline();
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [activeYearJump, setActiveYearJump] = useState<number | null>(null);

  // Group items by year for the year nav
  const yearGroups = useMemo(() => {
    const groups: Record<number, number> = {};
    tl.filteredAndSortedData.forEach(item => {
      groups[item.year] = (groups[item.year] || 0) + 1;
    });
    return Object.entries(groups)
      .map(([year, count]) => ({ year: parseInt(year), count }))
      .sort((a, b) => a.year - b.year);
  }, [tl.filteredAndSortedData]);

  // Track which year is in view
  useEffect(() => {
    if (tl.filteredAndSortedData.length === 0) return;
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const year = parseInt(entry.target.getAttribute('data-year') || '0');
            if (year) setActiveYearJump(year);
          }
        });
      },
      { threshold: 0.5, rootMargin: '-80px 0px' }
    );
    const yearEls = document.querySelectorAll('[data-year]');
    yearEls.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [tl.filteredAndSortedData]);

  const scrollToYear = (year: number) => {
    const el = document.querySelector(`[data-year="${year}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const hasActiveFilters = tl.searchTerm || tl.filterCategory !== 'all' || tl.filterYear !== 'all';

  return (
    <div className="min-h-screen p-4 sm:p-6" style={{ backgroundColor: 'var(--color-bg-mist)' }}>
      <div className="max-w-5xl mx-auto">

        {/* ── Header + Stats ──────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white rounded-2xl p-5 sm:p-6 mb-4 shadow-md border border-gray-100"
        >
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent leading-tight">
                Life Timeline
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                Your story, one milestone at a time
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => (tl.showForm ? tl.closeCreateForm() : tl.setShowForm(true))}
              className="flex-shrink-0 px-4 py-2.5 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-xl font-semibold flex items-center gap-2 shadow-md hover:shadow-lg transition-all duration-300 text-sm"
            >
              {tl.showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span className="hidden sm:inline">{tl.showForm ? 'Close' : 'Add Milestone'}</span>
            </motion.button>
          </div>

          {/* Stats */}
          <CompactStats data={tl.filteredAndSortedData} stats={tl.stats} />
        </motion.div>

        {/* ── Filter Bar ───────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.3 }}
          className="bg-white rounded-xl shadow-sm border border-gray-100 px-4 py-3 mb-4"
        >
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Search */}
            <div className="flex-1 min-w-[160px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search milestones..."
                value={tl.searchTerm}
                onChange={(e) => tl.setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-gray-50 border border-gray-200 focus:border-[#425586] focus:ring-1 focus:ring-[#425586]/20 focus:outline-none text-sm text-gray-700 placeholder:text-gray-400 transition"
              />
            </div>

            {/* Category pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                onClick={() => tl.setFilterCategory('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  tl.filterCategory === 'all'
                    ? 'bg-[#425586] text-white shadow-sm'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                All
              </button>
              {CATEGORIES.slice(0, 5).map(cat => (
                <button
                  key={cat.value}
                  onClick={() => tl.setFilterCategory(tl.filterCategory === cat.value ? 'all' : cat.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                    tl.filterCategory === cat.value
                      ? 'bg-[#425586] text-white shadow-sm'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
              <button
                onClick={() => setShowMoreFilters(!showMoreFilters)}
                className={`px-2.5 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1 ${
                  showMoreFilters ? 'bg-[#425586] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">More</span>
              </button>
            </div>

            {/* Sort */}
            <button
              onClick={() => tl.setSortOrder(tl.sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-medium text-gray-500 flex items-center gap-1.5 whitespace-nowrap transition"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              {tl.sortOrder === 'asc' ? 'Oldest' : 'Newest'}
            </button>
          </div>

          {/* Extended filters */}
          <AnimatePresence>
            {showMoreFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-gray-100">
                  {CATEGORIES.slice(5).map(cat => (
                    <button
                      key={cat.value}
                      onClick={() => tl.setFilterCategory(tl.filterCategory === cat.value ? 'all' : cat.value)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                        tl.filterCategory === cat.value
                          ? 'bg-[#425586] text-white shadow-sm'
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                  <select
                    value={tl.filterYear}
                    onChange={(e) => tl.setFilterYear(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-gray-100 text-xs font-medium text-gray-600 border-0 focus:ring-1 focus:ring-[#425586]/20 cursor-pointer"
                  >
                    <option value="all">All Years</option>
                    {tl.availableYears.map(year => (
                      <option key={year} value={year.toString()}>{year}</option>
                    ))}
                  </select>
                  {hasActiveFilters && (
                    <button
                      onClick={() => { tl.setSearchTerm(''); tl.setFilterCategory('all'); tl.setFilterYear('all'); }}
                      className="px-3 py-1.5 rounded-full text-xs font-medium text-red-500 bg-red-50 hover:bg-red-100 transition-all"
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Create Form ─────────────────────────────────────────── */}
        <AnimatePresence>
          {tl.showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 overflow-hidden"
            >
              <div className="rounded-2xl p-5 sm:p-6 border border-[var(--color-bg-mist)]" style={{ backgroundColor: 'var(--color-bg-soft-white)', boxShadow: 'var(--shadow-medium)' }}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg sm:text-xl font-bold leading-tight bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent">
                    Add New Milestone
                  </h2>
                  <button onClick={tl.closeCreateForm} className="p-1.5 rounded-lg transition-colors hover:opacity-80" style={{ color: 'var(--color-text-light)' }}>
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form className="space-y-4" onSubmit={tl.handleSubmit}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Milestone Title *</label>
                      <input type="text" placeholder="e.g., Graduated from University" value={tl.formData.heading}
                        onChange={(e) => { if (e.target.value.length <= MAX_HEADING_LENGTH) tl.setFormData(prev => ({ ...prev, heading: e.target.value })); }}
                        className={inputClass} />
                      <p className={charCountClass}>{MAX_HEADING_LENGTH - tl.formData.heading.length}</p>
                    </div>
                    <div>
                      <label className={labelClass}>Month & Year *</label>
                      <input type="month" value={tl.selectedDate} onChange={tl.handleDateChange} className={inputClass} />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Short Title *</label>
                    <input type="text" placeholder="e.g., Bachelor's Degree in Computer Science" value={tl.formData.title}
                      onChange={(e) => { if (e.target.value.length <= MAX_TITLE_LENGTH) tl.setFormData(prev => ({ ...prev, title: e.target.value })); }}
                      className={inputClass} />
                    <p className={charCountClass}>{MAX_TITLE_LENGTH - tl.formData.title.length}</p>
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea placeholder="Share more details about this milestone..." value={tl.formData.description}
                      onChange={(e) => { if (e.target.value.length <= MAX_DESCRIPTION_LENGTH) tl.setFormData(prev => ({ ...prev, description: e.target.value })); }}
                      rows={3} className={`${inputClass} resize-none`} />
                    <p className={charCountClass}>{MAX_DESCRIPTION_LENGTH - tl.formData.description.length}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Category</label>
                      <select value={tl.formData.category}
                        onChange={(e) => tl.setFormData(prev => ({ ...prev, category: e.target.value }))}
                        className={inputClass}>
                        {CATEGORIES.map(cat => (<option key={cat.value} value={cat.value}>{cat.label}</option>))}
                      </select>
                    </div>
                    <div className="flex items-center">
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" checked={tl.formData.isHighlight}
                          onChange={(e) => tl.setFormData(prev => ({ ...prev, isHighlight: e.target.checked }))}
                          className="w-4 h-4 rounded border-[var(--color-bg-mist)] focus:ring-[#425586]/30"
                          style={{ accentColor: '#425586' }}
                        />
                        <span className="text-sm font-medium transition-colors group-hover:opacity-80" style={{ color: 'var(--color-text-secondary)' }}>
                          Mark as highlight
                        </span>
                      </label>
                    </div>
                  </div>

                  <MediaUploadGrid
                    confirmedGalleryItems={tl.confirmedGalleryItems}
                    onRemoveGalleryItem={tl.removeConfirmedGalleryItem}
                    onOpenGallery={() => tl.setGalleryModalOpen(true)}
                    loading={tl.loading}
                  />

                  <div className="flex gap-3 pt-1">
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      type="submit" disabled={tl.loading}
                      className="flex-1 py-2.5 px-5 text-white rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
                      style={{ backgroundColor: '#425586', boxShadow: 'var(--shadow-soft)' }}>
                      {tl.loading ? (<><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Adding...</>)
                        : (<><Plus className="w-4 h-4" />Add Milestone</>)}
                    </motion.button>
                    <button type="button" onClick={tl.closeCreateForm}
                      className="py-2.5 px-5 border rounded-xl font-semibold transition text-sm hover:opacity-90"
                      style={{ borderColor: 'var(--color-bg-mist)', color: 'var(--color-text-secondary)' }}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Timeline Display ─────────────────────────────────────── */}
        {tl.initialLoading ? (
          <div className="flex flex-col items-center py-16 gap-3">
            <div className="w-7 h-7 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#425586', borderTopColor: 'transparent' }} />
            <p className="text-xs" style={{ color: 'var(--color-text-light)' }}>Loading your timeline...</p>
          </div>
        ) : tl.filteredAndSortedData.length > 0 ? (
          <div className="flex gap-4 relative">

            {/* ── Year Navigation Sidebar ────────────────────────── */}
            {yearGroups.length > 1 && (
              <div className="hidden lg:flex flex-col items-center sticky top-20 self-start pt-3">
                <div className="rounded-xl border py-2 px-1.5 backdrop-blur-sm border-[var(--color-bg-mist)]" style={{ backgroundColor: 'rgba(255, 248, 243, 0.9)', boxShadow: 'var(--shadow-soft)' }}>
                  {yearGroups.map(({ year }) => (
                    <button
                      key={year}
                      onClick={() => scrollToYear(year)}
                      className={`block w-full text-center py-1 px-2.5 rounded-lg text-[11px] font-semibold transition-all mb-0.5 ${
                        activeYearJump === year ? 'text-white' : 'hover:opacity-90'
                      }`}
                      style={activeYearJump === year ? { backgroundColor: '#425586', boxShadow: 'var(--shadow-soft)' } : { color: 'var(--color-text-light)' }}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Timeline Content ──────────────────────────────── */}
            <div className="flex-1 min-w-0">
              <motion.div variants={containerVariants} initial="hidden" animate="visible">
                {/* Summary line */}
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-px flex-1 opacity-60" style={{ background: 'linear-gradient(to right, transparent, #425586)' }} />
                  <p className="text-[11px] tracking-wide uppercase font-medium whitespace-nowrap text-gray-500">
                    {tl.filteredAndSortedData.length} {tl.filteredAndSortedData.length === 1 ? 'moment' : 'moments'}
                    {tl.stats.yearSpan > 0 && ` across ${tl.stats.yearSpan} years`}
                  </p>
                  <div className="h-px flex-1 opacity-60" style={{ background: 'linear-gradient(to left, #425586, transparent)' }} />
                </div>

                {/* Timeline: straight center path + alternating left/right cards */}
                <div className="relative">
                  {/* Straight vertical path: center line from top to bottom (all viewports) */}
                  <div
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-full z-0 pointer-events-none rounded-full"
                    style={{
                      background: 'linear-gradient(180deg, #425586, #7B68EE)',
                      boxShadow: '0 0 6px rgba(66, 85, 134, 0.35)',
                    }}
                    aria-hidden
                  />

                  {/* Rows: alternating left | node | right */}
                  {tl.filteredAndSortedData.map((item, idx) => (
                    <div
                      key={item._id}
                      data-year={item.year}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_56px_1fr] gap-0 items-center sm:gap-1.5 sm:h-[180px]"
                    >
                      {/* Left column: card when even, empty when odd */}
                      <div className="flex w-full sm:justify-end sm:pr-1 order-2 sm:order-1 min-w-0 min-h-0">
                        {idx % 2 === 0 ? (
                          <div className="w-full sm:max-w-[calc(100%-2rem)]">
                            <TimelineEventCard
                              item={item}
                              index={idx}
                              totalItems={tl.filteredAndSortedData.length}
                              category={getCategoryDetails(item.category || 'other')}
                              currentSlideIndex={0}
                              align="left"
                              hideNode
                              onEdit={() => tl.openEditModal(item)}
                              onDelete={() => tl.openDeleteConfirm(item._id)}
                              onAddMedia={() => tl.openEditModal(item, true)}
                              onPrevSlide={tl.handlePrevSlide}
                              onNextSlide={tl.handleNextSlide}
                              onSetSlideIndex={tl.setSlideIndex}
                              onImageClick={tl.openFullscreenModal}
                            />
                          </div>
                        ) : <div className="hidden sm:block" aria-hidden />}
                      </div>
                      {/* Center: node centered on the path */}
                      <div className="flex items-center justify-center z-10 order-1 sm:order-2 shrink-0">
                        <TimelineNode item={item} index={idx} category={getCategoryDetails(item.category || 'other')} />
                      </div>
                      {/* Right column: card when odd, empty when even */}
                      <div className="flex w-full sm:justify-start sm:pl-1 order-3 min-w-0 min-h-0">
                        {idx % 2 === 1 ? (
                          <div className="w-full sm:max-w-[calc(100%-2rem)]">
                            <TimelineEventCard
                              item={item}
                              index={idx}
                              totalItems={tl.filteredAndSortedData.length}
                              category={getCategoryDetails(item.category || 'other')}
                              currentSlideIndex={0}
                              align="right"
                              hideNode
                              onEdit={() => tl.openEditModal(item)}
                              onDelete={() => tl.openDeleteConfirm(item._id)}
                              onAddMedia={() => tl.openEditModal(item, true)}
                              onPrevSlide={tl.handlePrevSlide}
                              onNextSlide={tl.handleNextSlide}
                              onSetSlideIndex={tl.setSlideIndex}
                              onImageClick={tl.openFullscreenModal}
                            />
                          </div>
                        ) : <div className="hidden sm:block" aria-hidden />}
                      </div>
                    </div>
                  ))}

                  {/* End node */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="flex justify-center pt-4 pb-6"
                  >
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: '#425586', boxShadow: 'var(--shadow-soft)' }}>
                      <Trophy className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-xs italic pt-1 text-center" style={{ color: 'var(--color-text-light)' }}>The story continues...</p>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>
        ) : (
          <EmptyState
            hasFilters={!!tl.searchTerm || tl.filterCategory !== 'all'}
            onClearFilters={() => { tl.setSearchTerm(''); tl.setFilterCategory('all'); }}
            onAddFirst={() => tl.setShowForm(true)}
          />
        )}
      </div>

      {/* ── Delete Confirmation ─────────────────────────────────────── */}
      <AlertDialog
        open={tl.openDeleteDialog}
        handleClose={() => tl.setOpenDeleteDialog(false)}
        title="Delete Milestone"
        handleConfirm={tl.handleDeleteTimeline}
        confirmText="Delete"
        cancelText="Cancel"
        description="Are you sure you want to delete this milestone? This action cannot be undone."
        isLoading={tl.loading}
      />

      {/* ── Update Modal ───────────────────────────────────────────── */}
      <AnimatePresence>
        {tl.updateOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6"
            role="dialog" aria-modal="true" aria-label="Update milestone"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              transition={{ duration: 0.25 }}
              className="rounded-2xl w-full max-w-[95vw] sm:max-w-2xl md:max-w-3xl max-h-[90vh] flex flex-col border border-[var(--color-bg-mist)]"
              style={{ backgroundColor: 'var(--color-bg-soft-white)', boxShadow: 'var(--shadow-large)' }}
            >
              {/* Modal header */}
              <div className="p-5 sm:p-6 border-b flex-shrink-0 rounded-t-2xl border-[var(--color-bg-mist)]" style={{ background: 'var(--gradient-warm)' }}>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg sm:text-xl font-bold leading-tight bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent">
                    Update Milestone
                  </h3>
                  <button onClick={tl.closeEditModal} className="p-1.5 rounded-lg transition-colors hover:opacity-80" style={{ color: 'var(--color-text-secondary)' }}>
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal body */}
              <div className="p-5 sm:p-6 overflow-y-auto flex-1 no-scrollbar">
                <form className="space-y-4" onSubmit={tl.handleUpdateTimeline}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Milestone Title</label>
                      <input type="text" value={tl.editData.heading || ''}
                        onChange={(e) => { if (e.target.value.length <= MAX_HEADING_LENGTH) tl.setEditData({ ...tl.editData, heading: e.target.value }); }}
                        className={inputClass} />
                      <p className={charCountClass}>{MAX_HEADING_LENGTH - (tl.editData.heading?.length || 0)}</p>
                    </div>
                    <div>
                      <label className={labelClass}>Year</label>
                      <input type="number" value={tl.editData.year || ''}
                        onChange={(e) => tl.setEditData({ ...tl.editData, year: parseInt(e.target.value) })}
                        className={inputClass} />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Short Title</label>
                    <input type="text" value={tl.editData.title || ''}
                      onChange={(e) => { if (e.target.value.length <= MAX_TITLE_LENGTH) tl.setEditData({ ...tl.editData, title: e.target.value }); }}
                      className={inputClass} />
                    <p className={charCountClass}>{MAX_TITLE_LENGTH - (tl.editData.title?.length || 0)}</p>
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea value={tl.editData.description || ''}
                      onChange={(e) => { if (e.target.value.length <= MAX_DESCRIPTION_LENGTH) tl.setEditData({ ...tl.editData, description: e.target.value }); }}
                      rows={3} className={`${inputClass} resize-none`} />
                    <p className={charCountClass}>{MAX_DESCRIPTION_LENGTH - (tl.editData.description?.length || 0)}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Category</label>
                      <select value={tl.editData.category || 'other'}
                        onChange={(e) => tl.setEditData({ ...tl.editData, category: e.target.value })}
                        className={inputClass}>
                        {CATEGORIES.map(cat => (<option key={cat.value} value={cat.value}>{cat.label}</option>))}
                      </select>
                    </div>
                    <div className="flex items-center">
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" checked={tl.editData.isHighlight || false}
                          onChange={(e) => tl.setEditData({ ...tl.editData, isHighlight: e.target.checked })}
                          className="w-4 h-4 rounded border-[var(--color-bg-mist)] focus:ring-[#425586]/30"
                          style={{ accentColor: '#425586' }}
                        />
                        <span className="text-sm font-medium transition-colors group-hover:opacity-80" style={{ color: 'var(--color-text-secondary)' }}>
                          Mark as highlight
                        </span>
                      </label>
                    </div>
                  </div>

                  <div ref={tl.mediaSectionRef}>
                    <MediaUploadGrid
                      confirmedGalleryItems={tl.confirmedGalleryItems}
                      onRemoveGalleryItem={tl.removeConfirmedGalleryItem}
                      onOpenGallery={() => tl.setGalleryModalOpen(true)}
                      existingImages={tl.editData.images as any}
                      deletedImages={tl.deletedImages}
                      onRemoveExistingImage={tl.removeExistingImage}
                      existingVideo={tl.editData.video as any}
                      deleteVideoFlag={tl.deleteVideo}
                      onRemoveExistingVideo={tl.removeExistingVideo}
                      loading={tl.loading}
                    />
                  </div>

                  <div className="flex gap-3 pt-1">
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      type="submit" disabled={tl.loading}
                      className="flex-1 py-2.5 px-5 text-white rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
                      style={{ backgroundColor: '#425586', boxShadow: 'var(--shadow-soft)' }}>
                      {tl.loading ? (<><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Updating...</>)
                        : (<><Save className="w-4 h-4" />Update Milestone</>)}
                    </motion.button>
                    <button type="button" onClick={tl.closeEditModal}
                      className="py-2.5 px-5 border rounded-xl font-semibold transition text-sm hover:opacity-90"
                      style={{ borderColor: 'var(--color-bg-mist)', color: 'var(--color-text-secondary)' }}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Fullscreen Image Modal ──────────────────────────────────── */}
      <FullscreenModal
        isOpen={tl.isFullscreenModalOpen}
        images={tl.allTimelineImages}
        currentIndex={tl.fullscreenImageIndex}
        onClose={() => tl.setIsFullscreenModalOpen(false)}
        onSetIndex={tl.setFullscreenImageIndex}
      />

      {/* ── Gallery Selection Modal ─────────────────────────────────── */}
      <GallerySelectionModal
        open={tl.galleryModalOpen}
        onClose={() => tl.setGalleryModalOpen(false)}
        filteredMedia={tl.filteredMedia}
        selectedItems={tl.selectedGalleryItems}
        galleryPage={tl.galleryPage}
        setGalleryPage={tl.setGalleryPage}
        activeTab={tl.activeTab}
        setActiveTab={tl.setActiveTab}
        onToggleSelection={tl.handleGallerySelectionToggle}
        onConfirm={tl.confirmGallerySelection}
      />
    </div>
  );
};

// ── Timeline node (on the bent path) ─────────────────────────────────────
function TimelineNode({ item, index, category }: { item: { isHighlight?: boolean }; index: number; category: { icon: React.ComponentType<{ className?: string }>; iconColor: string } }) {
  const Icon = category.icon;
  const isHighlight = item.isHighlight;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="shrink-0"
    >
      {isHighlight ? (
        <div className="relative">
          <div className="absolute -inset-1.5 rounded-full opacity-50" style={{ backgroundColor: '#425586' }} />
          <div className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white" style={{ backgroundColor: '#425586', boxShadow: 'var(--shadow-soft)' }}>
            <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
          </div>
        </div>
      ) : (
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2" style={{ backgroundColor: 'var(--color-bg-soft-white)', borderColor: '#425586', boxShadow: 'var(--shadow-soft)', color: '#425586' }}>
          <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
        </div>
      )}
    </motion.div>
  );
}

// ── Stats Row ───────────────────────────────────────────────────────────

function CompactStats({ data, stats }: { data: any[]; stats: { yearSpan: number; highlights: number; categoryCount: number } }) {
  const items = [
    { label: 'Milestones', value: data.length, icon: Calendar, color: '#425586', bg: 'rgba(66, 85, 134, 0.12)' },
    { label: 'Year Span', value: stats.yearSpan || 0, icon: TrendingUp, color: '#425586', bg: 'rgba(66, 85, 134, 0.12)' },
    { label: 'Highlights', value: stats.highlights, icon: Star, color: '#425586', bg: 'rgba(66, 85, 134, 0.12)' },
    { label: 'Categories', value: stats.categoryCount, icon: Sparkles, color: '#425586', bg: 'rgba(66, 85, 134, 0.12)' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {items.map((stat) => (
        <div key={stat.label} className="flex items-center gap-3 py-2.5 px-3 rounded-xl" style={{ backgroundColor: 'var(--color-bg-mist)' }}>
          <div className="p-1.5 rounded-lg flex-shrink-0" style={{ backgroundColor: stat.bg }}>
            <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
          </div>
          <div className="min-w-0">
            <p className="text-lg font-bold leading-none" style={{ color: 'var(--color-text-primary)' }}>{stat.value}</p>
            <p className="text-[10px] uppercase tracking-wider leading-none mt-1" style={{ color: 'var(--color-text-light)' }}>{stat.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Empty State ───────────────────────────────────────────────────────────

function EmptyState({ hasFilters, onClearFilters, onAddFirst }: { hasFilters: boolean; onClearFilters: () => void; onAddFirst: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-20">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border-2 border-dashed mb-4" style={{ backgroundColor: 'rgba(66, 85, 134, 0.12)', borderColor: '#425586' }}>
        <Plus className="w-6 h-6" style={{ color: '#425586' }} />
      </div>
      <h3 className="text-xl font-bold mb-1.5" style={{ color: 'var(--color-text-primary)' }}>
        {hasFilters ? 'No Matches Found' : 'Start Your Timeline'}
      </h3>
      <p className="text-sm max-w-sm mx-auto mb-5" style={{ color: 'var(--color-text-secondary)' }}>
        {hasFilters ? 'No milestones match your current filters' : 'Add your first milestone to begin documenting your journey'}
      </p>
      {hasFilters ? (
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onClearFilters}
          className="px-5 py-2.5 text-sm font-semibold rounded-xl transition hover:opacity-90"
          style={{ backgroundColor: 'var(--color-bg-mist)', color: 'var(--color-text-secondary)' }}>
          Clear Filters
        </motion.button>
      ) : (
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onAddFirst}
          className="px-5 py-2.5 text-sm font-semibold text-white rounded-xl transition"
          style={{ backgroundColor: '#425586', boxShadow: 'var(--shadow-soft)' }}>
          Add Your First Milestone
        </motion.button>
      )}
    </motion.div>
  );
}

export default Page;
