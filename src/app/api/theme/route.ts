import { NextResponse } from 'next/server';
import { query } from '@/lib/mysql';

export async function GET() {
  try {
    const settings: any = await query(
      'SELECT primary_color, secondary_color FROM company_settings WHERE id = 1 LIMIT 1'
    );

    let primaryColor = '#3B82F6';
    let secondaryColor = '#1F2937';

    if (settings && settings.length > 0) {
      primaryColor = settings[0].primary_color || primaryColor;
      secondaryColor = settings[0].secondary_color || secondaryColor;
    }

    // Generate CSS with custom properties
    const css = `
:root {
  --color-primary: ${primaryColor};
  --color-secondary: ${secondaryColor};
}

/* ========== PRIMARY COLOR ========== */
/* Navigation selectors and active states */
.bg-blue-100 {
  background-color: var(--color-primary) !important;
}

.bg-blue-50 {
  background-color: color-mix(in srgb, var(--color-primary) 10%, white) !important;
}

/* Icons - primary color */
.text-blue-600, .text-blue-500 {
  color: var(--color-primary) !important;
}

/* Only Sign In button - primary color */
button[type="submit"].bg-blue-600,
form button.bg-blue-600:not(.bg-gray-100):not(.bg-white) {
  background-color: var(--color-primary) !important;
}

button[type="submit"].bg-blue-600:hover,
form button.bg-blue-600:hover:not(.bg-gray-100):not(.bg-white) {
  background-color: color-mix(in srgb, var(--color-primary) 85%, black) !important;
}

/* Borders and rings */
.border-blue-600, .border-blue-500 {
  border-color: var(--color-primary) !important;
}

.ring-blue-500, .ring-blue-600 {
  --tw-ring-color: var(--color-primary) !important;
}

.focus\\:ring-blue-500:focus, .focus\\:ring-blue-600:focus {
  --tw-ring-color: var(--color-primary) !important;
}

/* Hover states */
.hover\\:text-blue-600:hover, .hover\\:text-blue-500:hover {
  color: var(--color-primary) !important;
}

.hover\\:bg-blue-50:hover {
  background-color: color-mix(in srgb, var(--color-primary) 10%, white) !important;
}

/* Green colors (alternative primary) */
.bg-green-600, .bg-green-500 {
  background-color: var(--color-primary) !important;
}

.bg-green-700 {
  background-color: color-mix(in srgb, var(--color-primary) 85%, black) !important;
}

.text-green-600, .text-green-500 {
  color: var(--color-primary) !important;
}

/* Red colors replaced with primary color */
.bg-red-600, .bg-red-500 {
  background-color: var(--color-primary) !important;
}

.bg-red-700 {
  background-color: color-mix(in srgb, var(--color-primary) 85%, black) !important;
}

.text-red-600, .text-red-700, .text-red-800, .text-red-900 {
  color: var(--color-primary) !important;
}

.bg-red-50, .bg-red-100 {
  background-color: color-mix(in srgb, var(--color-primary) 10%, white) !important;
}

.border-red-200, .border-red-300, .border-red-500 {
  border-color: var(--color-primary) !important;
}

.focus\\:border-red-500:focus,
.focus\\:ring-red-500:focus {
  border-color: var(--color-primary) !important;
  --tw-ring-color: var(--color-primary) !important;
}

.hover\\:bg-red-700:hover {
  background-color: color-mix(in srgb, var(--color-primary) 85%, black) !important;
}

.hover\\:bg-red-50:hover {
  background-color: color-mix(in srgb, var(--color-primary) 15%, white) !important;
}

.hover\\:text-red-800:hover {
  color: color-mix(in srgb, var(--color-primary) 85%, black) !important;
}

/* ========== SECONDARY COLOR ========== */
/* Menu texts and navigation labels */
nav a, nav button, nav span,
.text-gray-900, .text-gray-800, .text-gray-700 {
  color: var(--color-secondary) !important;
}

.bg-gray-900, .bg-gray-800 {
  background-color: var(--color-secondary) !important;
}

.border-gray-900, .border-gray-800 {
  border-color: var(--color-secondary) !important;
}

/* ========== BUTTON SPECIFIC COLORS ========== */
/* Edit buttons - Gray */
button:has(svg.lucide-edit),
button:has(svg.lucide-pencil),
button[aria-label*="Edit"],
button[title*="Edit"],
a:has(svg.lucide-edit),
a:has(svg.lucide-pencil) {
  background-color: #6B7280 !important;
  color: white !important;
}

button:has(svg.lucide-edit):hover,
button:has(svg.lucide-pencil):hover,
button[aria-label*="Edit"]:hover,
button[title*="Edit"]:hover,
a:has(svg.lucide-edit):hover,
a:has(svg.lucide-pencil):hover {
  background-color: #4B5563 !important;
}

/* Delete buttons - Keep red background with white text (override primary color) */
button.bg-red-600,
button.bg-red-700,
button:has(.lucide-trash),
button:has(.lucide-trash-2),
a.bg-red-600,
a.bg-red-700 {
  background-color: #DC2626 !important;
  color: white !important;
}

button.bg-red-600:hover,
button.bg-red-700:hover,
button.hover\\:bg-red-700:hover,
a.bg-red-600:hover,
a.bg-red-700:hover {
  background-color: #B91C1C !important;
  color: white !important;
}

/* Ensure all delete button content (icon and text) stays white */
button.bg-red-600 *,
button.bg-red-700 *,
button:has(.lucide-trash) *,
button:has(.lucide-trash-2) *,
a.bg-red-600 *,
a.bg-red-700 * {
  color: white !important;
}

/* Visible/View buttons - Green */
button:has(svg.lucide-eye),
button:has(svg.lucide-eye-off),
button[aria-label*="View"],
button[aria-label*="Visible"],
button[title*="View"],
button[title*="Visible"],
a:has(svg.lucide-eye),
a:has(svg.lucide-eye-off) {
  background-color: #16A34A !important;
  color: white !important;
}

button:has(svg.lucide-eye):hover,
button:has(svg.lucide-eye-off):hover,
button[aria-label*="View"]:hover,
button[aria-label*="Visible"]:hover,
button[title*="View"]:hover,
button[title*="Visible"]:hover,
a:has(svg.lucide-eye):hover,
a:has(svg.lucide-eye-off):hover {
  background-color: #15803D !important;
}

/* ========== KEEP BLACK ========== */
/* Input fields text should remain black */
input[type="text"],
input[type="email"],
input[type="password"],
input[type="number"],
input[type="tel"],
input[type="url"],
input[type="search"],
input[type="date"],
input[type="time"],
textarea,
select {
  color: #000000 !important;
}

/* Placeholder text */
input::placeholder,
textarea::placeholder {
  color: #9CA3AF !important;
}
    `.trim();

    return new NextResponse(css, {
      headers: {
        'Content-Type': 'text/css',
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400', // Cache for 1 hour, serve stale for 24 hours
      },
    });
  } catch (error: any) {
    console.error('Error fetching theme colors:', error);
    // Return default theme on error
    return new NextResponse(':root { --color-primary: #3B82F6; --color-secondary: #1F2937; }', {
      headers: {
        'Content-Type': 'text/css',
      },
    });
  }
}
