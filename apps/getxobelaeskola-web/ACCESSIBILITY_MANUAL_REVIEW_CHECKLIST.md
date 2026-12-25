# ACCESSIBILITY MANUAL REVIEW CHECKLIST

Automated `axe-core` scans cannot verify all WCAG 2.1 AA criteria. Complete the following manual checks before claiming compliance:

- [ ] **Keyboard-only navigation:** Complete all primary user journeys (course enrollment, login, contact form) using only `Tab`, `Shift+Tab`, `Enter`, `Space`, and `Escape`.
- [ ] **Focus visibility:** Verify a visible focus indicator on every interactive element across all themes/backgrounds.
- [ ] **Screen reader testing:** Test with NVDA/JAWS (Windows) or VoiceOver (macOS) for meaningful announcements, live regions (`aria-live`), and error messages.
- [ ] **Color & contrast:** Verify contrast on dynamic/overlay/video backgrounds and non-text UI components (3:1).
- [ ] **Zoom & reflow:** Test at 200% browser zoom and 320px viewport width without horizontal scrolling or clipped content.
- [ ] **Media alternatives:** Verify captions/transcripts for video/audio and meaningful `alt` text for images.
