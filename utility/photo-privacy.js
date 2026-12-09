// Keep public sharing disabled until the photo privacy feature is enabled.
// Shared by the UI and API so hiding controls also closes public access.
export const PUBLIC_PROFILE_PHOTOS_ENABLED = false

export const effectivePhotoVisibility = record =>
  PUBLIC_PROFILE_PHOTOS_ENABLED && record?.visibility === 'public' ? 'public' : 'accepted'
