# My Life – My Story — Project Documentation

This document describes **what** the project is, **why** it exists, **how** it is used, lists **all user-side components** (frontend) and related backend APIs, and explains **how things work** (architecture, request flow, auth, file uploads, notifications, and data flow) in **Section 8**.

---

## 1. What Is This Project?

**My Life – My Story** is a **digital legacy and memorial platform**. It lets users:

- Create and manage **multimedia memorial content**: videos, audio, text, photo slideshows, and obituaries (trifold, booklet, voice, video).
- Store **sensitive documents** in an **encrypted digital vault** (bank details, property, insurance, healthcare directives, legal/financial info).
- Invite **trusted contacts** and **financial advisors** with configurable permissions and release triggers (date-based, event-based, or manual).
- Publish **public memorial pages** with unique URLs/QR codes for sharing.
- Subscribe to **plans** (Stripe) that unlock features (gallery, slideshow, timeline, obituary types, memorial page, etc.).

The system has two main parts:

| Part | Tech | Purpose |
|------|------|---------|
| **Backend** | Node.js, Express 5, MongoDB, MinIO, Stripe, Socket.io | REST API, auth, file storage, billing, real-time notifications |
| **Frontend** | Next.js 15 (App Router), React 19, Redux, Tailwind, MUI | Web app for legacy creators, trusted contacts, financial advisors, and admins |

---

## 2. Why Is It Used?

- **Legacy creators**: Preserve and share their life story (media, obituaries, timeline) and securely pass on important documents to chosen people after a defined trigger (e.g. date or “after I’m gone”).
- **Trusted contacts**: Receive access to selected content and/or vault data when the creator decides (e.g. after death or a specific date).
- **Financial advisors**: Get controlled access to a legacy creator’s vault to help with estate/financial matters, per invitation and permissions.
- **Admins**: Manage users, content, plans, templates, campaigns (mass mail), reports, and compliance.

---

## 3. How Is It Used?

### 3.1 User Roles

| Role | Who | Main use |
|------|-----|----------|
| **legacy_creator** | Primary account holder | Create memorial content, obituaries, timeline, gallery, slideshow; manage vault; invite trusted contacts and financial advisors; subscribe to plans. |
| **trusted_contact** | Person invited by a legacy creator | View legacy creators’ shared content; accept/reject invitations; limited sidebar (Legacy Creators, Requests, Support, Financial Advisors, Settings). |
| **financial_advisor** | Invited professional | Access a legacy creator’s vault (per invitation) to view financial/legal documents; manage invitations. |
| **admin** / **sub_admin** | Platform staff | Content moderation, user/plan/template management, reports, mass mail, support tickets, compliance. |

### 3.2 High-Level Flows

1. **Legacy creator**: Sign up → Choose plan → Add profile, gallery, timeline, slideshow, obituaries → Invite trusted contacts / financial advisors → Store documents in vault → (Optional) Publish public memorial page.
2. **Trusted contact**: Receive invite → Register/login → Accept/decline → View shared legacy creators and their content.
3. **Financial advisor**: Receive invite → Register/login → Accept → Access vault for the specific legacy creator (per permissions).
4. **Public visitor**: Open public memorial URL (or scan QR) → View public memorial page (no login).

### 3.3 Access Control

- **Auth**: JWT in cookies; middleware validates token and role; some routes require an **active subscription** (e.g. gallery, slideshow, timeline, obituary).
- **Features**: Gated by plan (e.g. `memorial_page`, `photo_slideshow`, `timeline`, `trifold_obituary`, `booklet_obituary`, `voice_obituary`, `video_obituary`). Frontend uses `usePackageFeatures()` / `canUse(feature)`; backend uses `requirePackageFeature(feature)`.

---

## 4. Backend Overview (API)

- **Base path**: `/api/v1`
- **Pattern**: Controllers use `responseOnSuccess` / `responseOnFailure`; responses have `{ success, message, data, error }`.
- **Auth**: `Authorization: Bearer <token>`; middleware: `protect`, `restrictToRoles`, `restrictToPermissions`, `optionalAuth`.
- **File uploads**: Multer → MinIO/S3; limits (e.g. images 10MB, videos 500MB, audio 50MB, documents 10MB).

### 4.1 Main API Route Groups

| Route prefix | Purpose |
|--------------|---------|
| `/auth` | Login, register, password reset, token refresh, email verification, Google/Facebook login |
| `/profile` | User profile CRUD |
| `/content` | Legacy content CRUD, approval workflow |
| `/file-manager` | File/folder operations |
| `/timeline` | Life events with media |
| `/obituaries` | Trifold and booklet obituaries |
| `/trusted-contacts` | Trusted contact invitations and management |
| `/invite-financial-advisor` | Financial advisor invitations and handling |
| `/plans` | Stripe subscriptions, billing, webhook |
| `/transactions` | Payment history |
| `/notifications` | Notifications (Socket.io + CRUD) |
| `/public` | Public memorial pages (no auth) |
| `/admin` | Admin operations (users, content, plans, etc.) |
| `/reports` | Admin analytics |
| `/mass-mail` | Scheduled email campaigns (Agenda) |
| `/memorial-messages` | Public condolences |
| `/tributes` | Tributes/memorial |
| `/templates` | Predefined templates |
| `/custom-templates` | User-created templates |
| `/template-graphics` | Template image library |
| `/pages` | Static CMS (about, terms, privacy, FAQs) |
| `/public-receipts` | PDF receipt downloads |
| `/vault/*` | Bank details, property, insurance, healthcare, legal-financial, password, access control (encrypted) |
| `/packages`, `/subscription` | Package/subscription APIs |

---

## 5. Frontend Overview

- **Framework**: Next.js 15 App Router, React 19.
- **State**: Redux Toolkit; only `lifeReducer` (userinfo, role, userPlan) is persisted (localStorage).
- **API**: All calls via `AppServices` (e.g. `app/services/AppServices.ts`); Axios interceptor injects JWT, 30s timeout, 401 clears session and redirects.
- **Protection**: `middleware.ts` (JWT, plan, role); client hooks: `usePageAccess()`, `useFeatureAccess()`, `usePackageFeatures()`.

### 5.1 Route Groups (App Router)

| Route group | Purpose |
|-------------|---------|
| `(auth)` | Login, signup, password reset |
| `(dashboard)` | Protected app: dashboard, profile, gallery, vault, slideshow, timeline, obituary, trusted contacts, financial advisors, plans, transactions, support, etc. |
| `(dashboard)/(admin)` | Admin: content-manage, users, plans, feature-management, reports, mass-mail, manage-templates, compliance-dashboard, manage-subadmins, etc. |
| `(dashboard)/(trustee)` | Trustee: legacy-creators list, request (invitations) |
| `(previews)` | Private and public memorial previews (my-preview, trustee-preview, admin-preview, public profiles/obituary) |
| `(public-pages)` | Marketing: about-us, pricing, how-it-works, faqs, contact-us, terms-and-conditions, privacy-policy |
| `payment` | success / cancel (Stripe) |
| `memorial/[id]` | Public memorial page by ID |

---

## 6. User-Side Components (Frontend)

Below are **user-facing components** grouped by feature. Paths are under `my-life-my-story/my-life-my-story/app/`.

### 6.1 Layout & Navigation

| Component | Path | Use |
|-----------|------|-----|
| **Sidebar** | `components/sidebar/Sidebar.tsx` | Main app navigation (role-based items). |
| **SidebarHeader** | `components/sidebar/SidebarHeader.tsx` | Logo / branding in sidebar. |
| **SidebarItems** | `components/sidebar/SidebarItems.tsx` | Renders sidebar menu items. |
| **SidebarNavigation** | `components/sidebar/SidebarNavigation.tsx` | Navigation links and sub-items. |
| **Dashboard layout** | `(dashboard)/layout.tsx` | Wraps dashboard with sidebar, top bar, notification bell, preview link. |

Sidebar content is driven by **`app/config/sidebar.config.ts`**: `legacyCreatorItems`, `adminItems`, `trustedContactItems`, and `clientRouteRoles` for role-based visibility.

---

### 6.2 Auth & Onboarding

| Component | Path | Use |
|-----------|------|-----|
| Login page | `(auth)/(loginsingup)/login/page.tsx` | Email/password and social login. |
| Signup page | `(auth)/(loginsingup)/signup/page.tsx` | Registration. |
| **LogoutDialog** | `components/popups/LogoutDialog.tsx` | Confirm logout. |

---

### 6.3 Dashboard (Legacy Creator)

| Component | Path | Use |
|-----------|------|-----|
| Dashboard page | `(dashboard)/dashboard/page.tsx` | Stats, recent activity, quick actions (gallery, trusted contacts, obituary, timeline, vault). |

---

### 6.4 Profile

| Component | Path | Use |
|-----------|------|-----|
| Profile settings page | `(dashboard)/profile-settings/page.tsx` | Edit profile. |
| **ProfilePictureSection** | `components/profile/ProfilePictureSection.tsx` | Profile photo upload/display. |
| **ProfileFormFields** | `components/profile/ProfileFormFields.tsx` | Profile form fields. |
| **BannerImageSection** | `components/profile/BannerImageSection.tsx` | Banner image for profile. |
| **GalleryDialog** (profile) | `components/profile/GalleryDialog.tsx` | Pick images from gallery for profile. |

---

### 6.5 Gallery

| Component | Path | Use |
|-----------|------|-----|
| Gallery page | `(dashboard)/gallery/page.tsx` | Media library (images, video, audio, text). |
| **MediaGallery** | `components/gallery/MediaGallery.tsx` | Main gallery view and grid. |
| **ImageCard** | `components/gallery/ImageCard.tsx` | Single image card. |
| **VideoCard** | `components/gallery/VideoCard.tsx` | Video card. |
| **AudioCard** | `components/gallery/AudioCard.tsx` | Audio card. |
| **TextCard** | `components/gallery/TextCard.tsx` | Text content card. |
| **SearchAndFilter** | `components/gallery/SearchAndFilter.tsx` | Search and filters. |
| **Pagination** | `components/gallery/Pagination.tsx` | Pagination. |
| **AudioPreviewPlayer** | `components/gallery/AudioPreviewPlayer.tsx` | In-gallery audio preview. |

---

### 6.6 Slideshow

| Component | Path | Use |
|-----------|------|-----|
| Slideshow page | `(dashboard)/slideshow/page.tsx` | List and manage slideshows. |
| **SlideViewer** | `components/slideshow/SlideViewer.tsx` | View/edit slideshow (large component). |
| **CreateSlideshowModal** | `components/slideshow/CreateSlideshowModal.tsx` | Create new slideshow. |
| **EditSlideShowModal** | `components/slideshow/EditSlideShowModal.tsx` | Edit slideshow metadata. |
| **PreviewSlideshowModal** | `components/slideshow/PreviewSlideshowModal.tsx` | Preview slideshow. |
| **GalleryDialog** (slideshow) | `components/slideshow/GalleryDialog.tsx` | Pick media for slides. |
| **SlideCanvas** | `components/slideshow/canvas/SlideCanvas.tsx` | Canvas for slide layout. |
| **CanvasElement** | `components/slideshow/canvas/CanvasElement.tsx` | Generic canvas element. |
| **CanvasTextElement** | `components/slideshow/canvas/CanvasTextElement.tsx` | Text on slide. |
| **DraggableGraphic** | `components/slideshow/canvas/DraggableGraphic.tsx` | Draggable graphic. |
| **SlideTemplatePicker** | `components/slideshow/templates/SlideTemplatePicker.tsx` | Choose slide template. |
| **TemplatePreviewThumbnail** | `components/slideshow/templates/TemplatePreviewThumbnail.tsx` | Template thumb. |
| **AudioPlayer** | `components/slideshow/AudioPlayer.tsx` | Audio in slideshow. |
| **MediaRenderer** | `components/slideshow/MediaRenderer.tsx` | Renders media in slide. |
| **CustomTabs** | `components/slideshow/CustomTabs.tsx` | Tabs in slideshow UI. |
| **DeleteConfirmationDialog** | `components/slideshow/DeleteConfirmationDialog.tsx` | Confirm delete. |

---

### 6.7 Timeline

| Component | Path | Use |
|-----------|------|-----|
| Timeline page | `(dashboard)/timeline/page.tsx` | Life events with media. |

---

### 6.8 Obituary (Trifold, Booklet, Voice, Video)

| Component | Path | Use |
|-----------|------|-----|
| Trifold list | `(dashboard)/obituary/trifold/page.tsx` | List trifold obituaries. |
| Trifold edit | `(dashboard)/obituary/trifold/edit/page.tsx` | Edit trifold. |
| Select template | `(dashboard)/obituary/trifold/select-template/page.tsx` | Choose trifold template. |
| Booklet page | `(dashboard)/obituary/booklet/page.tsx` | Booklet obituaries. |
| Voice obituary page | `(dashboard)/obituary/voice/page.tsx` | Voice obituary. |
| Video obituary page | `(dashboard)/obituary/video/page.tsx` | Video obituary. |
| **TrifoldObituary** | `components/obituary/TrifoldObituary.tsx` | Trifold obituary UI. |
| **BookletObituary** | `components/obituary/BookletObituary.tsx` | Booklet editor (large). |
| **BookletView** | `components/obituary/BookletView.tsx` | Read-only booklet view. |
| **VoiceObituary** | `components/obituary/VoiceObituary.tsx` | Record/manage voice obituary. |
| **VideoObituary** | `components/obituary/VideoObituary.tsx` | Video obituary. |
| **VideoTimelineEditor** | `components/obituary/VideoTimelineEditor.tsx` | Timeline for video. |
| **VideoEditorInterface** | `components/obituary/VideoEditorInterface.tsx` | Video editing UI. |
| **ObituaryEditorShell** | `components/obituary/editor/ObituaryEditorShell.tsx` | Wrapper for obituary editor. |
| **EditorHeaderBar** | `components/obituary/editor/EditorHeaderBar.tsx` | Editor header. |
| **UnifiedToolbar** | `components/obituary/editor/UnifiedToolbar.tsx` | Editor toolbar. |
| **SaveIndicator** | `components/obituary/editor/SaveIndicator.tsx` | Save status. |
| **TrifoldTemplateRenderer** | `components/obituary/templates/TrifoldTemplateRenderer.tsx` | Renders trifold template. |
| **EditableTrifoldTemplate** | `components/obituary/templates/EditableTrifoldTemplate.tsx` | Editable trifold. |
| **EditableCustomTemplate** | `components/obituary/templates/EditableCustomTemplate.tsx` | Custom template edit. |
| **CustomTemplateRenderer** | `components/obituary/templates/CustomTemplateRenderer.tsx` | Renders custom template. |
| **FloatingToolbar** | `components/obituary/templates/FloatingToolbar.tsx` | Floating edit toolbar (trifold). |
| **EditableField** | `components/obituary/templates/EditableField.tsx` | Single editable field. |
| **EditableImage** | `components/obituary/templates/EditableImage.tsx` | Editable image. |
| **DraggableField** | `components/obituary/templates/DraggableField.tsx` | Draggable field. |
| **FormattingToolbar** | `components/obituary/templates/FormattingToolbar.tsx` | Text formatting (e.g. TipTap). |
| **EditableBookletTemplate** | `components/obituary/templates/booklet/EditableBookletTemplate.tsx` | Editable booklet. |
| **PageManager** | `components/obituary/templates/booklet/PageManager.tsx` | Booklet pages. |
| **BookletFloatingToolbar** | `components/obituary/templates/booklet/BookletFloatingToolbar.tsx` | Booklet toolbar. |
| **GraphicsLibrary** | `components/obituary/templates/booklet/GraphicsLibrary.tsx` | Graphics for booklet. |
| **EditToolsSidebar** | `components/obituary/templates/EditToolsSidebar.tsx` | Edit tools sidebar. |
| **SimpleImageSelector** | `components/obituary/SimpleImageSelector.tsx` | Simple image picker. |
| **AllMediaDialog** | `components/obituary/AllMediaDialog.tsx` | Pick any media. |
| **TrifoldWelcomeGuide** | `components/obituary/TrifoldWelcomeGuide.tsx` | Onboarding for trifold. |
| **TrifoldTips** | `components/obituary/TrifoldTips.tsx` | Tips. |
| **TrifoldHelpPanel** | `components/obituary/TrifoldHelpPanel.tsx` | Help panel. |
| **TrifoldChecklist** | `components/obituary/TrifoldChecklist.tsx` | Checklist. |
| **TrifoldPanelLabels** | `components/obituary/TrifoldPanelLabels.tsx` | Panel labels. |
| **BookletWelcomeGuide** | `components/obituary/BookletWelcomeGuide.tsx` | Booklet onboarding. |
| **BookletTips** | `components/obituary/BookletTips.tsx` | Booklet tips. |
| **BookletHelpPanel** | `components/obituary/BookletHelpPanel.tsx` | Booklet help. |
| **TributeSection** | `components/obituary/TributeSection.tsx` | Tribute block. |

**Trifold layout variants** (under `components/obituary/templates/layouts/`): ClassicLayout, EditableClassicLayout, ModernLayout, ElegantLayout, TraditionalLayout, ReligiousLayout, RedLayout, PinkLayout, MinimalistLayout, LightGoldLayout, PatternLayout, FloralLayout, PhotoCentricLayout.

---

### 6.9 Vault (Encrypted Storage)

| Component | Path | Use |
|-----------|------|-----|
| Vault page | `(dashboard)/vault/page.tsx` | Vault home and section list. |
| Access control | `(dashboard)/vault/access-control/page.tsx` | Who can access vault. |
| View bank | `(dashboard)/vault/view/bank/[id]/page.tsx` | View bank detail. |
| View insurance | `(dashboard)/vault/view/insurance/[id]/page.tsx` | View insurance. |
| View healthcare | `(dashboard)/vault/view/healthcare/[id]/page.tsx` | View healthcare directive. |
| View legal | `(dashboard)/vault/view/legal/[id]/page.tsx` | View legal/financial. |
| View property | `(dashboard)/vault/view/property/[id]/page.tsx` | View property document. |
| **VaultHeader** | `components/vault/VaultHeader.tsx` | Vault header. |
| **VaultSection** | `components/vault/sections/VaultSection.tsx` | One vault section (e.g. bank, insurance). |
| **SectionContent** | `components/vault/sections/SectionContent.tsx` | Section content. |
| **BankDetailsSection** | `components/vault/sections/BankDetailsSection.tsx` | Bank details list/cards. |
| **BankDetailsModal** | `components/vault/modals/BankDetailsModal.tsx` | Add/edit bank. |
| **InsurancePolicyModal** | `components/vault/modals/InsurancePolicyModal.tsx` | Add/edit insurance. |
| **HealthcareDirectiveModal** | `components/vault/modals/HealthcareDirectiveModal.tsx` | Add/edit healthcare. |
| **LegalFinancialInfoModal** | `components/vault/modals/LegalFinancialInfoModal.tsx` | Add/edit legal/financial. |
| **PropertyDocumentModal** | `components/vault/modals/PropertyDocumentModal.tsx` | Add/edit property. |
| **UnlockDialog** | `components/vault/dialogs/UnlockDialog.tsx` | Unlock vault with password. |
| **SetPasswordDialog** | `components/vault/dialogs/SetPasswordDialog.tsx` | Set vault password. |
| **ResetVaultPasswordDialog** | `components/vault/dialogs/ResetVaultPasswordDialog.tsx` | Reset vault password. |
| **VaultStats** | `components/vault/VaultStats.tsx` | Summary counts. |
| **VaultSearch** | `components/vault/VaultSearch.tsx` | Search in vault. |
| **VaultErrorBoundary** | `components/vault/VaultErrorBoundary.tsx` | Error boundary. |
| **VaultDeleteConfirmationDialog** | `components/vault/VaultDeleteConfirmationDialog.tsx` | Confirm delete. |
| **SkeletonLoader** | `components/vault/SkeletonLoader.tsx` | Loading skeleton. |

---

### 6.10 Trusted Contacts & Financial Advisors

| Component | Path | Use |
|-----------|------|-----|
| Trusted contacts page | `(dashboard)/trusted-contacts/page.tsx` | Invite and manage trusted contacts. |
| Invite financial advisor | `(dashboard)/invite-financial-advisor/page.tsx` | Invite financial advisor. |
| Financial advisors list | `(dashboard)/financial-advisors/page.tsx` | List advisors. |
| Financial advisor requests | `(dashboard)/financial-advisor-requests/page.tsx` | Incoming/outgoing invitations. |
| Advisor vault access | `(dashboard)/financial-advisor-requests/vault/[legacyCreatorId]/page.tsx` | Advisor view of creator’s vault. |
| Trustee request page | `(dashboard)/(trustee)/request/page.tsx` | Trustee: accept/decline invites. |
| Legacy creators (trustee) | `(dashboard)/(trustee)/legacy-creators/page.tsx` | List legacy creators. |
| Legacy creator detail (trustee) | `(dashboard)/(trustee)/legacy-creators/[id]/page.tsx` | One creator’s content. |
| **LeagcyListing** | `components/trusted/LeagcyListing.tsx` | List legacy creators (trustee). |
| **TrustedContactGuidance** | `components/trusted/TrustedContactGuidance.tsx` | Guidance for trusted contacts. |
| **FinancialAdvisorGuidance** | `components/trusted/FinancialAdvisorGuidance.tsx` | Guidance for financial advisors. |
| **DeathNotification** | `components/trustedContacts/DeathNotification.tsx` | Death notification flow. |

---

### 6.11 Plans & Payments

| Component | Path | Use |
|-----------|------|-----|
| Plans page | `(dashboard)/plans/page.tsx` | View/change subscription. |
| User transactions | `(dashboard)/user-transactions/page.tsx` | Payment history. |
| Payment success | `app/payment/success/page.tsx` | Post-Stripe success. |
| Payment cancel | `app/payment/cancel/page.tsx` | Post-Stripe cancel. |
| **FeatureGate** | `components/packages/FeatureGate.tsx` | Hides/blocks UI when feature not in plan. |
| **CurrentPlanBadge** | `components/shared/CurrentPlanBadge.tsx` | Shows current plan. |

---

### 6.12 Memorial (Public & Preview)

| Component | Path | Use |
|-----------|------|-----|
| My preview | `(previews)/(private)/my-preview/page.tsx` | Legacy creator’s own preview. |
| Trustee preview | `(previews)/(private)/trustee-preview/[id]/page.tsx` | Trustee preview of a creator. |
| Admin preview | `(previews)/(private)/admin-preview/[id]/page.tsx` | Admin preview. |
| Public profile | `(previews)/public/profiles/[id]/page.tsx` | Public memorial profile. |
| Public obituary list | `(previews)/public/obituary/page.tsx` | Public obituary listing. |
| Public obituary detail | `(previews)/public/obituary/[id]/page.tsx` | Public obituary page. |
| Memorial by ID | `memorial/[id]/page.tsx` | Public memorial page. |
| **MemorialView** | `components/memorial/MemorialView.tsx` | Main memorial view. |
| **MemorialHero** | `components/memorial/MemorialHero.tsx` | Hero section. |
| **PreviewBar** | `components/memorial/PreviewBar.tsx` | Bar for private preview. |
| **PublicBar** | `components/memorial/PublicBar.tsx` | Bar for public view. |
| **ObituarySection** | `components/memorial/sections/ObituarySection.tsx` | Obituary section. |
| **TimelineSection** | `components/memorial/sections/TimelineSection.tsx` | Timeline section. |
| **ImagesSection** | `components/memorial/sections/ImagesSection.tsx` | Images section. |
| **AudioSection** | `components/memorial/sections/AudioSection.tsx` | Audio section. |
| **VideosSection** | `components/memorial/sections/VideosSection.tsx` | Videos section. |
| **SlideshowSection** | `components/memorial/sections/SlideshowSection.tsx` | Slideshow section. |
| **TributesSection** | `components/memorial/sections/TributesSection.tsx` | Tributes section. |
| **ObituaryCard** | `components/memorial/ui/ObituaryCard.tsx` | Obituary card. |
| **PostCard** | `components/memorial/ui/PostCard.tsx` | Post/card. |
| **AudioCard** | `components/memorial/ui/AudioCard.tsx` | Audio card. |
| **VideoPlayer** | `components/memorial/ui/VideoPlayer.tsx` | Video player. |
| **TimelineSlideshow** | `components/memorial/ui/TimelineSlideshow.tsx` | Timeline slideshow. |
| **MediaPopup** | `components/memorial/ui/MediaPopup.tsx` | Media popup. |
| **TabButton** | `components/memorial/ui/TabButton.tsx` | Tab button. |
| **DateInfo** | `components/memorial/ui/DateInfo.tsx` | Date display. |
| **EnhancedBooklet** (preview) | `(previews)/(private)/my-preview/obituary/EnhancedBooklet.tsx` | Booklet in preview. |
| **SlideShowPreview** | `(previews)/(private)/my-preview/SlideShowPreview.tsx` | Slideshow in preview. |

---

### 6.13 Shared / Reusable UI

| Component | Path | Use |
|-----------|------|-----|
| **Button** | `components/ui/Button.tsx` | Primary button. |
| **InputWithLabel** | `components/ui/InputWithLabel.tsx` | Labeled input. |
| **NotificationBell** | `components/shared/NotificationBell.tsx` | Notifications in header. |
| **ProfilePublicationCard** | `components/shared/ProfilePublicationCard.tsx` | Profile publish card. |
| **CreatorProfileCard** | `components/shared/CreatorProfileCard.tsx` | Creator card. |
| **LazyQRCode** | `components/shared/LazyQRCode.tsx` | Lazy-loaded QR code. |
| **LazyImg** | `components/shared/LazyImg.tsx` | Lazy image. |
| **VideoRecorderEnhanced** | `components/shared/VideoRecorderEnhanced.tsx` | Video recording. |
| **CameraPhoto** | `components/shared/CameraPhoto.tsx` | Camera capture (photo). |
| **CameraVideo** | `components/shared/CameraVideo.tsx` | Camera capture (video). |
| **TopbarPortal** | `components/shared/TopbarPortal.tsx` | Portal for top bar. |
| **SelectContentDialogEnhanced** | `components/popups/SelectContentDialogEnhanced.tsx` | Select content (e.g. for release). |
| **MediaCaptureDialog** | `components/popups/MediaCaptureDialog.tsx` | Record/capture media. |
| **SupportTicketDialog** | `components/popups/SupportTicketDialog.tsx` | Create support ticket. |
| **MediaPicker** | `components/media/MediaPicker.tsx` | Pick media from library. |
| **ServiceWorkerRegister** | `components/ServiceWorkerRegister.tsx` | PWA service worker registration. |

---

### 6.14 Public Marketing & Static Pages

| Component | Path | Use |
|-----------|------|-----|
| **Home** | `components/home/Home.tsx` | Landing page. |
| **header** | `components/frontend/header.tsx` | Site header. |
| **footer** | `components/frontend/footer.tsx` | Site footer. |
| **HeroBanner** | `components/frontend/common-components/HeroBanner.tsx` | Hero. |
| **HeroSectionModern** | `components/frontend/common-components/HeroSectionModern.tsx` | Modern hero. |
| **AboutSectionEnhanced** | `components/frontend/common-components/AboutSectionEnhanced.tsx` | About. |
| **WhyChooseUsEnhanced** | `components/frontend/common-components/WhyChooseUsEnhanced.tsx` | Why choose us. |
| **ServicesEnhanced** | `components/frontend/common-components/ServicesEnhanced.tsx` | Services. |
| **HowItsWorkEnhanced** | `components/frontend/common-components/HowItsWorkEnhanced.tsx` | How it works. |
| **HowItsWorkAccordian** | `components/frontend/common-components/HowItsWorkAccordian.tsx` | Accordion. |
| **LeagacyPlansEnhanced** | `components/frontend/common-components/LeagacyPlansEnhanced.tsx` | Plans. |
| **MyLifeMyStorySectionEnhanced** | `components/frontend/common-components/MyLifeMyStorySectionEnhanced.tsx` | Story section. |
| **TimelineSectionEnhanced** | `components/frontend/common-components/TimelineSectionEnhanced.tsx` | Timeline. |
| **ClientStories** / **ClientStoriesEnhanced** | `components/frontend/common-components/` | Testimonials. |
| **FAQsEnhanced** | `components/frontend/common-components/FAQsEnhanced.tsx` | FAQs. |
| **ContactUsEnhanced** | `components/frontend/common-components/ContactUsEnhanced.tsx` | Contact. |
| **CommunityEnhanced** | `components/frontend/common-components/CommunityEnhanced.tsx` | Community. |
| **Footer** / **FooterEnhanced** | `components/frontend/common-components/` | Footer variants. |
| **ScrollToTop** | `components/frontend/ScrollToTop.tsx` | Scroll to top. |

Static routes: about-us, pricing, how-it-works, faqs, contact-us, terms-and-conditions, privacy-policy (under `(public-pages)/`).

---

### 6.15 Admin

| Component | Path | Use |
|-----------|------|-----|
| Content manage | `(dashboard)/(admin)/content-manage/page.tsx` | Moderate content. |
| Users | `(dashboard)/(admin)/users/page.tsx` | Manage users. |
| Trustees | `(dashboard)/(admin)/trustees/page.tsx` | Trustees. |
| Manage plan | `(dashboard)/(admin)/manage-plan/page.tsx` | Plans. |
| Feature management | `(dashboard)/(admin)/feature-management/page.tsx` | Feature flags. |
| Reports | `(dashboard)/(admin)/reports/page.tsx` | Reports. |
| Mass mail | `(dashboard)/(admin)/mass-mail/page.tsx` | Email campaigns. |
| Manage templates | `(dashboard)/(admin)/manage-templates/page.tsx` | Templates. |
| Compliance dashboard | `(dashboard)/(admin)/compliance-dashboard/page.tsx` | Compliance. |
| Manage subadmins | `(dashboard)/(admin)/manage-subadmins/page.tsx` | Sub-admins. |
| **ProfileListing** | `components/admin/ProfileListing.tsx` | List profiles. |
| **HomeContent** | `components/content-manage/HomeContent.tsx` | Edit home CMS. |
| **FaqContent** | `components/content-manage/FaqContent.tsx` | Edit FAQ CMS. |
| **EnhancedFormComponents** | `components/content-manage/EnhancedFormComponents.tsx` | Form components. |
| **AdminMediaDialog** | `components/content-manage/AdminMediaDialog.tsx` | Admin media picker. |
| **TemplateBuilder** | `components/admin/TemplateBuilder/TemplateBuilder.tsx` | Template builder. |
| **TemplateBuilderContext** | `components/admin/TemplateBuilder/TemplateBuilderContext.tsx` | Context for builder. |
| Panels (Canvas, Elements, Color, Font, etc.) | `components/admin/TemplateBuilder/panels/` | Builder panels. |

---

### 6.16 Settings & Support

| Component | Path | Use |
|-----------|------|-----|
| Update password | `(dashboard)/update-password/page.tsx` | Change password. |
| Support tickets | `(dashboard)/support-tickets/page.tsx` | View/create tickets. |

---

## 7. Quick Reference: Sidebar vs Role

- **Legacy creator**: Dashboard, Profile, Gallery, Vault, SlideShow, Timeline, Plans, Transactions, Support, Obituary (Trifold, Booklet, Voice, Video), Financial Advisors, Trusted Contacts, Settings (Update Password).
- **Trusted contact**: Legacy Creators, Requests, Support, Financial Advisors, Settings.
- **Admin**: Content Management, Compliance, Manage Templates, Gallery, All Legacy Creators, Manage Plans, Feature Management, All Transactions, Reports, Campaigns, Support, Settings (Password, Manage Sub-Admins).

---

## 8. How Things Work (Architecture & Flows)

This section describes **how** the system works end-to-end: request flow, authentication, file handling, real-time notifications, and data flow between frontend and backend.

### 8.1 Request Flow (Frontend → Backend)

1. **User action** in the UI (e.g. click “Save”, open gallery) triggers a call to `AppServices` (e.g. `AppServices.getGallery()`, `AppServices.updateProfile()`).
2. **AppServices** uses a shared Axios instance (`app/services/interceptor.ts`) with:
   - `baseURL`: `NEXT_PUBLIC_API_URL` or `${NEXT_PUBLIC_BASE_URL}/api/v1`
   - **Request interceptor**: reads JWT from cookie `token` and sets `Authorization: Bearer <token>`
   - **Timeout**: 30 seconds
   - **Upload progress**: tracked for `FormData` requests
3. **Response interceptor**: On **401**, clears cookies (`token`, `role`, `expiryTime`), clears `localStorage` and `persist:root`, then redirects to `/login` (only if the request was not a login attempt or public endpoint).
4. **Backend** receives the request at `/api/v1/<route>` (e.g. `/api/v1/profile`, `/api/v1/file-manager/...`).
5. **Route-specific middleware** runs in order: e.g. `protect` (JWT check) → `restrictToRoles(...)` or `restrictToPermissions(...)` → optional `requirePackageFeature(...)` or `requireActiveSubscription`.
6. **Controller** runs business logic, uses Mongoose models, calls helpers (e.g. MinIO, Stripe, notification service).
7. **Controller** responds with `responseOnSuccess(res, statusCode, message, data)` or `responseOnFailure(res, statusCode, message, error)`.
8. **Response shape** is always `{ success, message, data, error }`. Frontend reads `data` and often updates Redux (e.g. `setUserInfo`) or local state.

### 8.2 Backend Startup Sequence

When the backend starts (`node server.js` or `npm run dev`):

1. **Dotenv** loads `.env`.
2. **Express app** is created; middleware is applied in order:
   - Static files (`/storage`, `/static`)
   - Helmet (security, CSP)
   - CORS (origin: `FRONTEND_URL`, credentials: true)
   - **Stripe webhook** route uses `express.raw()` for signature verification (must be before `express.json()`).
   - `express.json({ limit: '500mb' })`, `express.urlencoded()`, `cookieParser()`
   - Morgan (logging), session
3. **Routes** are mounted: `/health`, `/api/vault`, `/api/v1/temp`, `/api/v1` (main router).
4. **Global error handler** catches errors and returns `responseOnFailure`.
5. **startServer()** runs:
   - **Vault** login (optional in dev, required in prod); then get MongoDB URI from Vault or env.
   - **MongoDB** connect (`src/config/db.js`).
   - **MinIO** bucket ensured (`ensureBucketExists()`).
   - **HTTP server** created from Express app; **Socket.io** attached with same CORS as frontend.
   - **Notification service** gets the Socket.io instance (`notificationService.setIo(io)`).
   - On **connection**, client can emit `join` with `userId`; server joins the socket to room `user_${userId}` for targeted notifications.
   - Server listens on `PORT`.

Agenda (background jobs) is wired in `agendaSetup.js` and initializes after MongoDB connects (e.g. send invitation emails, mass mail, vault-status-monitor).

### 8.3 Authentication Flow

- **Login**: User submits email/phone + password. Backend (`authController.login`) finds user, checks password with bcrypt, loads role and permissions, generates access + refresh JWT, optionally creates audit log. Response includes user + token. Frontend stores token in a cookie and user/role in Redux (persisted via `lifeReducer`).
- **Token**: Access token is in JWT payload (e.g. `id`, `email`, `role`, `permissions`). It is sent as `Authorization: Bearer <token>` on every API request.
- **Protected routes**: Backend uses `protect` middleware: reads Bearer token, checks **BlockedToken** (logout blacklist), verifies JWT, loads **User** with role and permissions, sets `req.user`. Then `restrictToRoles('legacy_creator', ...)` or `restrictToPermissions('create_video', ...)` can run. Admin bypasses permission checks; sub_admin uses only direct user permissions.
- **Frontend route protection**: `middleware.ts` (Next.js) runs on each request: reads token from cookie, validates JWT (and optionally refreshes before expiry). For protected paths it checks role (legacy_creator / trusted_contact / admin) and, for plan-required routes, calls backend `/auth/me` and `/subscription` (with caching) to ensure user has an active plan; otherwise redirects to `/plans` or login.
- **Logout**: Backend can blacklist the token (BlockedToken). Frontend on 401 clears cookies and storage and redirects to login.

### 8.4 File Upload Flow

- **Frontend**: User selects or records media; component builds `FormData` and calls something like `AppServices.uploadMedia(file)` or gallery/obituary-specific upload APIs. Optional progress is available via Axios.
- **Backend**: Route uses `upload.single('file')` (or `.array()`) from `multerService.js`. Multer uses **memory storage** (no disk write). File type and size are validated (images 10MB, video 500MB, audio 50MB, documents 10MB, etc.). After multer, `multerErrorHandler` runs.
- **Storage**: Controller uses **MinIO** (S3-compatible) via `minioService.js`: uploads buffer to the configured bucket, gets key/URL. Presigned URLs (e.g. 7-day expiry) are used for secure client-side access.
- **Database**: Metadata (e.g. `Media` or content-specific model) is saved with user ref, type, key/URL, and any folder/association. Global media routes (`globalMediaRoutes`) are mounted at `/` under `/api/v1` and must be registered before `/file-manager` so that media endpoints take precedence where overlapping.

### 8.5 Real-Time Notifications (Socket.io)

- **Server**: Socket.io is attached to the same HTTP server as Express. When a client connects and emits `join` with `userId`, the server joins that socket to the room `user_${userId}`.
- **Notification service** (`notificationService.js`): When a system event occurs (e.g. legacy request, financial advisor request, support ticket), the rule engine maps the event to one or more notifications. For each notification it can:
  - Create a **Notification** document for the user.
  - Emit to Socket.io room `user_${recipientId}` so the client gets it in real time.
  - Optionally send an email via `emailService`.
- **Frontend**: Client connects to the same backend URL (or Socket.io path), then emits `join` with the current user id so it receives only its own notifications. The UI (e.g. NotificationBell) subscribes to these events and updates list/badge.

### 8.6 Subscription & Plan Gating

- **Backend**: User’s plan/subscription is stored (e.g. linked to Stripe). Middleware `requirePackageFeature(feature)` checks that the user’s active subscription includes the given feature (e.g. `memorial_page`, `photo_slideshow`); it may bypass the check for deceased users. `requireActiveSubscription` only enforces that a subscription exists and is active.
- **Frontend**: After login, user (and optionally plan) are in Redux (`lifeReducer`). Hooks like `usePackageFeatures()` expose `canUse(feature)`. Pages or components use `useFeatureAccess()` / `usePageAccess()` or wrap UI in `FeatureGate` to hide or block features the user’s plan doesn’t include. Middleware also blocks access to plan-required routes (e.g. `/gallery`, `/obituary/*`) when the user has no active plan and redirects to `/plans`.

### 8.7 Vault (Encrypted Storage) Flow

- **Unlock**: User enters vault password. Backend checks it against **VaultPassword** (bcrypt). After 5 failed attempts, vault is locked for a period (e.g. 30 minutes). On success, a temporary unlock state or token can be used for subsequent vault requests in the session.
- **Vault middleware**: `vaultVerifyMiddleware` ensures the user has unlocked the vault (e.g. session or token) before allowing access to bank details, property, insurance, healthcare, legal-financial.
- **Data**: All sensitive fields in vault models are encrypted with **vaultEncryption.js** (field-level; format like `{ iv, content }`). Keys can come from env or HashiCorp Vault in production. Reads decrypt before sending to client; writes encrypt before saving.

### 8.8 Data Flow Summary (Frontend)

- **Auth state**: Stored in Redux `lifeReducer` (userinfo, role, userPlan), persisted to localStorage. Updated on login and when the app refetches `/auth/me` or subscription.
- **API calls**: All go through the Axios instance used by AppServices; JWT is attached from cookies. Responses are parsed and either update Redux (e.g. `dispatch(setUserInfo(data))`) or local component state.
- **Pages**: Next.js App Router. Dashboard and feature pages are under `(dashboard)`; middleware ensures only allowed roles and plans can reach plan-required routes. Admin routes under `(dashboard)/(admin)`; trustee routes under `(dashboard)/(trustee)`.

---

## 9. Where to Run Things

- **Backend**: `my-life-my-story-backend` — `npm run dev` (Nodemon) or `npm start`; health: `GET /health`.
- **Frontend**: `my-life-my-story/my-life-my-story` — `npm run dev` (port 3000), `npm run build`, `npm start`.
- **Env**: Backend uses `.env` (see backend CLAUDE.md); frontend uses `NEXT_PUBLIC_*` (see frontend CLAUDE.md).

This document is the single place for **what** the project is, **why** it’s used, **how** it’s used, and **all user-side components** in one place.
