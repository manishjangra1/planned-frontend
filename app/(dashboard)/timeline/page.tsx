'use client';

import {
  Calendar, Clock, Edit, Plus, Save, Search, Trash, X, Sparkles,
  Star, TrendingUp, ArrowUpDown, Trophy,
} from 'lucide-react';
import React from 'react';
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

// ── Shared style tokens ───────────────────────────────────────────────────
const inputClass =
  'w-full px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg border border-gray-200 bg-white focus:border-[#425586] focus:ring-2 focus:ring-[#425586]/20 focus:outline-none transition duration-200 text-sm placeholder:text-gray-400';
const labelClass = 'block text-xs sm:text-sm font-semibold text-gray-700 mb-1';
const charCountClass = 'text-[10px] text-gray-400 mt-0.5 text-right';

const Page = () => {
  const tl = useTimeline();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 p-3 sm:p-5 md:p-6">
      <div className="max-w-4xl mx-auto">

        {/* ── Header ──────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 mb-4 sm:mb-5 shadow-lg border border-gray-100"
        >
          <div className="flex items-start sm:items-center justify-between gap-4 mb-4">
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent leading-tight">
                Life Timeline
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
                Document and celebrate your life&apos;s most meaningful moments
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => (tl.showForm ? tl.closeCreateForm() : tl.setShowForm(true))}
              className="flex-shrink-0 px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg font-semibold flex items-center gap-2 shadow-lg hover:shadow-xl transition duration-300 text-sm"
            >
              {tl.showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span className="hidden sm:inline">{tl.showForm ? 'Close' : 'Add Milestone'}</span>
            </motion.button>
          </div>

          {/* Inline Stats */}
          <StatRow data={tl.filteredAndSortedData} stats={tl.stats} />
        </motion.div>

        {/* ── Search & Filter ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.35 }}
          className="bg-white rounded-xl sm:rounded-2xl shadow-md border border-gray-100 p-4 sm:p-5 mb-4 sm:mb-5"
        >
          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center">
            <div className="flex-1 min-w-0 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search milestones..."
                value={tl.searchTerm}
                onChange={(e) => tl.setSearchTerm(e.target.value)}
                className={`${inputClass} !pl-9`}
              />
            </div>

            <div className="flex gap-2 sm:gap-2.5">
              <select
                value={tl.filterCategory}
                onChange={(e) => tl.setFilterCategory(e.target.value)}
                className={`${inputClass} !w-auto min-w-[120px] sm:min-w-[140px]`}
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>

              <select
                value={tl.filterYear}
                onChange={(e) => tl.setFilterYear(e.target.value)}
                className={`${inputClass} !w-auto min-w-[80px] sm:min-w-[100px]`}
              >
                <option value="all">Year</option>
                {tl.availableYears.map(year => (
                  <option key={year} value={year.toString()}>{year}</option>
                ))}
              </select>

              <button
                onClick={() => tl.setSortOrder(tl.sortOrder === 'asc' ? 'desc' : 'asc')}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-medium text-gray-600 transition-colors duration-200 whitespace-nowrap"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                {tl.sortOrder === 'asc' ? 'Oldest' : 'Newest'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* ── Create Form ─────────────────────────────────────────────── */}
        <AnimatePresence>
          {tl.showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 sm:mb-5 overflow-hidden"
            >
              <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-gray-100 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent">
                    Add New Milestone
                  </h2>
                  <button
                    onClick={tl.closeCreateForm}
                    className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>

                <form className="space-y-3.5 sm:space-y-4" onSubmit={tl.handleSubmit}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className={labelClass}>Milestone Title *</label>
                      <input
                        type="text"
                        placeholder="e.g., Graduated from University"
                        value={tl.formData.heading}
                        onChange={(e) => {
                          if (e.target.value.length <= MAX_HEADING_LENGTH)
                            tl.setFormData(prev => ({ ...prev, heading: e.target.value }));
                        }}
                        className={inputClass}
                      />
                      <p className={charCountClass}>{MAX_HEADING_LENGTH - tl.formData.heading.length}</p>
                    </div>
                    <div>
                      <label className={labelClass}>Month & Year *</label>
                      <input
                        type="month"
                        value={tl.selectedDate}
                        onChange={tl.handleDateChange}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Short Title *</label>
                    <input
                      type="text"
                      placeholder="e.g., Bachelor's Degree in Computer Science"
                      value={tl.formData.title}
                      onChange={(e) => {
                        if (e.target.value.length <= MAX_TITLE_LENGTH)
                          tl.setFormData(prev => ({ ...prev, title: e.target.value }));
                      }}
                      className={inputClass}
                    />
                    <p className={charCountClass}>{MAX_TITLE_LENGTH - tl.formData.title.length}</p>
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      placeholder="Share more details about this milestone..."
                      value={tl.formData.description}
                      onChange={(e) => {
                        if (e.target.value.length <= MAX_DESCRIPTION_LENGTH)
                          tl.setFormData(prev => ({ ...prev, description: e.target.value }));
                      }}
                      rows={3}
                      className={`${inputClass} resize-none`}
                    />
                    <p className={charCountClass}>{MAX_DESCRIPTION_LENGTH - tl.formData.description.length}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className={labelClass}>Category</label>
                      <select
                        value={tl.formData.category}
                        onChange={(e) => tl.setFormData(prev => ({ ...prev, category: e.target.value }))}
                        className={inputClass}
                      >
                        {CATEGORIES.map(cat => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center">
                      <label className="flex items-center gap-2.5 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={tl.formData.isHighlight}
                          onChange={(e) => tl.setFormData(prev => ({ ...prev, isHighlight: e.target.checked }))}
                          className="w-4 h-4 rounded border-gray-300 text-[#425586] focus:ring-[#425586]"
                        />
                        <span className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-[#425586] transition-colors">
                          Mark as highlight
                        </span>
                      </label>
                    </div>
                  </div>

                  <MediaUploadGrid
                    confirmedGalleryItems={tl.confirmedGalleryItems}
                    onRemoveGalleryItem={tl.removeConfirmedGalleryItem}
                    onOpenGallery={() => tl.setGalleryModalOpen(true)}
                    imagePreviews={tl.imagePreviews}
                    onRemoveImage={tl.removeImage}
                    onImageSelect={tl.handleImageSelect}
                    videoPreview={tl.videoPreview}
                    selectedVideo={tl.selectedVideo}
                    onRemoveVideo={tl.removeVideo}
                    onVideoSelect={tl.handleVideoSelect}
                    loading={tl.loading}
                  />

                  <div className="flex gap-2.5 pt-1">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={tl.loading}
                      className="flex-1 py-2 sm:py-2.5 px-4 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition duration-300 flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
                    >
                      {tl.loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Adding...
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          Add Milestone
                        </>
                      )}
                    </motion.button>
                    <button
                      type="button"
                      onClick={tl.closeCreateForm}
                      className="py-2 sm:py-2.5 px-4 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition duration-300 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Timeline Display ─────────────────────────────────────────── */}
        {tl.initialLoading ? (
          <div className="flex flex-col items-center py-20 gap-3">
            <div className="w-8 h-8 border-3 border-[#425586] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm text-gray-500">Loading your timeline...</p>
          </div>
        ) : tl.filteredAndSortedData.length > 0 ? (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Timeline summary */}
            <div className="flex items-center gap-3 mb-5 sm:mb-6 pl-11 sm:pl-14">
              <div className="h-px flex-1 bg-gradient-to-r from-[#425586]/30 to-transparent" />
              <p className="text-[10px] sm:text-xs text-gray-500 tracking-wide uppercase whitespace-nowrap font-medium">
                {tl.filteredAndSortedData.length} {tl.filteredAndSortedData.length === 1 ? 'moment' : 'moments'}
                {tl.stats.yearSpan > 0 && ` across ${tl.stats.yearSpan} years`}
              </p>
              <div className="h-px flex-1 bg-gradient-to-l from-[#425586]/30 to-transparent" />
            </div>

            {/* Timeline rail + events */}
            <div className="relative">
              {/* Continuous timeline rail */}
              <div
                className="absolute left-[11px] sm:left-[13px] top-0 bottom-16 w-0.5"
                style={{
                  background: 'linear-gradient(180deg, #425586 0%, #7B68EE 50%, #425586 100%)',
                  opacity: 0.25,
                }}
              />

              {/* Event cards */}
              {tl.filteredAndSortedData.map((item, idx) => (
                <TimelineEventCard
                  key={item._id}
                  item={item}
                  index={idx}
                  totalItems={tl.filteredAndSortedData.length}
                  category={getCategoryDetails(item.category || 'other')}
                  currentSlideIndex={Math.min(
                    tl.slideshowIndices.get(item._id) || 0,
                    Math.max(0, (item.images?.length || 0) + (item.media?.length || 0) + (item.video ? 1 : 0) - 1)
                  )}
                  onEdit={() => tl.openEditModal(item)}
                  onDelete={() => tl.openDeleteConfirm(item._id)}
                  onAddMedia={() => tl.openEditModal(item, true)}
                  onPrevSlide={tl.handlePrevSlide}
                  onNextSlide={tl.handleNextSlide}
                  onSetSlideIndex={tl.setSlideIndex}
                  onImageClick={tl.openFullscreenModal}
                />
              ))}

              {/* End node */}
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="relative pl-11 sm:pl-14 pt-1 pb-4"
              >
                <div className="absolute left-0 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-md">
                  <Trophy className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </div>
                <p className="text-xs text-gray-400 italic pt-0.5">
                  The story continues...
                </p>
              </motion.div>
            </div>
          </motion.div>
        ) : (
          <EmptyState
            hasFilters={!!tl.searchTerm || tl.filterCategory !== 'all'}
            onClearFilters={() => { tl.setSearchTerm(''); tl.setFilterCategory('all'); }}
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
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Update milestone"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              transition={{ duration: 0.25 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-[95vw] sm:max-w-2xl md:max-w-3xl max-h-[90vh] flex flex-col"
            >
              {/* Modal header */}
              <div className="p-4 sm:p-5 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-gray-100 flex-shrink-0 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-[#425586] to-[#7B68EE] bg-clip-text text-transparent">
                    Update Milestone
                  </h3>
                  <button
                    onClick={tl.closeEditModal}
                    className="p-1.5 hover:bg-white rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>

              {/* Modal body */}
              <div className="p-4 sm:p-5 md:p-6 overflow-y-auto flex-1 no-scrollbar">
                <form className="space-y-3.5 sm:space-y-4" onSubmit={tl.handleUpdateTimeline}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className={labelClass}>Milestone Title</label>
                      <input
                        type="text"
                        value={tl.editData.heading || ''}
                        onChange={(e) => {
                          if (e.target.value.length <= MAX_HEADING_LENGTH)
                            tl.setEditData({ ...tl.editData, heading: e.target.value });
                        }}
                        className={inputClass}
                      />
                      <p className={charCountClass}>{MAX_HEADING_LENGTH - (tl.editData.heading?.length || 0)}</p>
                    </div>
                    <div>
                      <label className={labelClass}>Year</label>
                      <input
                        type="number"
                        value={tl.editData.year || ''}
                        onChange={(e) => tl.setEditData({ ...tl.editData, year: parseInt(e.target.value) })}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Short Title</label>
                    <input
                      type="text"
                      value={tl.editData.title || ''}
                      onChange={(e) => {
                        if (e.target.value.length <= MAX_TITLE_LENGTH)
                          tl.setEditData({ ...tl.editData, title: e.target.value });
                      }}
                      className={inputClass}
                    />
                    <p className={charCountClass}>{MAX_TITLE_LENGTH - (tl.editData.title?.length || 0)}</p>
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      value={tl.editData.description || ''}
                      onChange={(e) => {
                        if (e.target.value.length <= MAX_DESCRIPTION_LENGTH)
                          tl.setEditData({ ...tl.editData, description: e.target.value });
                      }}
                      rows={3}
                      className={`${inputClass} resize-none`}
                    />
                    <p className={charCountClass}>{MAX_DESCRIPTION_LENGTH - (tl.editData.description?.length || 0)}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className={labelClass}>Category</label>
                      <select
                        value={tl.editData.category || 'other'}
                        onChange={(e) => tl.setEditData({ ...tl.editData, category: e.target.value })}
                        className={inputClass}
                      >
                        {CATEGORIES.map(cat => (
                          <option key={cat.value} value={cat.value}>{cat.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center">
                      <label className="flex items-center gap-2.5 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={tl.editData.isHighlight || false}
                          onChange={(e) => tl.setEditData({ ...tl.editData, isHighlight: e.target.checked })}
                          className="w-4 h-4 rounded border-gray-300 text-[#425586] focus:ring-[#425586]"
                        />
                        <span className="text-xs sm:text-sm font-semibold text-gray-700 group-hover:text-[#425586] transition-colors">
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
                      imagePreviews={tl.imagePreviews}
                      onRemoveImage={tl.removeImage}
                      onImageSelect={tl.handleImageSelect}
                      videoPreview={tl.videoPreview}
                      selectedVideo={tl.selectedVideo}
                      onRemoveVideo={tl.removeVideo}
                      onVideoSelect={tl.handleVideoSelect}
                      existingImages={tl.editData.images as any}
                      deletedImages={tl.deletedImages}
                      onRemoveExistingImage={tl.removeExistingImage}
                      existingVideo={tl.editData.video as any}
                      deleteVideoFlag={tl.deleteVideo}
                      onRemoveExistingVideo={tl.removeExistingVideo}
                      loading={tl.loading}
                    />
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={tl.loading}
                      className="flex-1 py-2 sm:py-2.5 px-4 bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg font-semibold shadow-lg hover:shadow-xl transition duration-300 flex items-center justify-center gap-2 disabled:opacity-50 text-sm"
                    >
                      {tl.loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          Update Milestone
                        </>
                      )}
                    </motion.button>
                    <button
                      type="button"
                      onClick={tl.closeEditModal}
                      className="py-2 sm:py-2.5 px-4 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 transition duration-300 text-sm"
                    >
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

// ── Stat Row ──────────────────────────────────────────────────────────────

function StatRow({ data, stats }: { data: any[]; stats: { yearSpan: number; highlights: number; categoryCount: number } }) {
  const items = [
    { label: 'Milestones', value: data.length, icon: Calendar, bgColor: 'bg-blue-50', color: 'text-blue-500' },
    { label: 'Year Span', value: stats.yearSpan || 0, icon: TrendingUp, bgColor: 'bg-green-50', color: 'text-green-500' },
    { label: 'Highlights', value: stats.highlights, icon: Star, bgColor: 'bg-yellow-50', color: 'text-yellow-500' },
    { label: 'Categories', value: stats.categoryCount, icon: Sparkles, bgColor: 'bg-purple-50', color: 'text-purple-500' },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {items.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 + 0.15 }}
          className="flex items-center gap-2.5 p-2.5 sm:p-3 rounded-xl border border-gray-100 hover:shadow-md transition-shadow duration-200"
        >
          <div className={`p-1.5 sm:p-2 rounded-lg ${stat.bgColor} flex-shrink-0`}>
            <stat.icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${stat.color}`} />
          </div>
          <div className="min-w-0">
            <p className="text-lg sm:text-xl font-bold text-gray-900 leading-none">{stat.value}</p>
            <p className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-wider leading-none mt-0.5">{stat.label}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ── Empty State ───────────────────────────────────────────────────────────

function EmptyState({ hasFilters, onClearFilters }: { hasFilters: boolean; onClearFilters: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-16"
    >
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-[#425586]/10 to-[#7B68EE]/10 border-2 border-dashed border-[#425586]/30 mb-4">
        <Plus className="w-6 h-6 text-[#425586]" />
      </div>
      <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-1.5">
        {hasFilters ? 'No Matches Found' : 'Start Your Timeline'}
      </h3>
      <p className="text-xs sm:text-sm text-gray-500 max-w-xs mx-auto mb-4">
        {hasFilters
          ? 'No milestones match your current filters'
          : 'Add your first milestone to begin documenting your journey'}
      </p>
      {hasFilters && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClearFilters}
          className="px-4 py-2 text-sm font-semibold bg-gradient-to-r from-[#425586] to-[#7B68EE] text-white rounded-lg shadow-lg hover:shadow-xl transition duration-300"
        >
          Clear Filters
        </motion.button>
      )}
    </motion.div>
  );
}

export default Page;
