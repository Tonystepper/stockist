# Wholesale Distribution Platform

A modern, responsive web application built with Next.js for wholesale distributors to browse and order products online at wholesale prices.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or later)
- npm or yarn

### Installation & Setup
1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Access the application:
   - **Primary:** http://localhost:3001
   - **Alternative:** http://localhost:3000
   - **Network:** http://192.168.0.103:3001

### Entry Points
- **`index.php`** - PHP entry point with auto-detection and setup instructions
- **`index.html`** - Static HTML entry point with auto-redirect
- **Direct access:** http://localhost:3001

## ✨ Key Features

### User Flow & Navigation
- **Persistent, collapsible navigation menu** available on all pages
- **No more than 3 clicks** to reach any product from the homepage
- **Mobile-responsive design** with bottom navigation for mobile devices
- **Sticky navigation** that remains accessible while scrolling

### Powerful Search & Filtering
- **Auto-suggest search bar** with real-time suggestions for product names and SKUs
- **Advanced filtering system** with persistent side-by-side filters:
  - Category and Subcategory filters
  - Price Range slider
  - In Stock status toggle
  - Brand filtering
- **Multiple filter application** - apply several filters simultaneously
- **Keyboard navigation** support for search suggestions (Arrow keys, Enter, Escape)

### Mobile-Responsive Design
- **Mobile-first approach** optimized for screens from 320px to 768px wide
- **Touch-friendly interface** with easily tappable buttons and form fields
- **Responsive product grid** that adapts to screen size
- **Collapsible mobile filters** in overlay format
- **Bottom navigation** for mobile devices

### Product Management
- **Comprehensive product catalog** with detailed product information
- **Product image galleries** with hover effects
- **Stock quantity display** and availability status
- **Wholesale pricing** with savings calculations
- **Product ratings and reviews**
- **Quick add to cart** functionality with quantity selection

### User Experience
- **Dashboard overview** with quick stats and recent orders
- **Featured categories** for easy browsing
- **Recent orders tracking** with status updates
- **Favorites system** for bookmarking products
- **Shopping cart** with persistent item count

## Technology Stack

- **Frontend**: Next.js 15.5.4 with React 18
- **Styling**: Tailwind CSS with custom component classes
- **Typography**: Inter font from Google Fonts
- **Icons**: Heroicons for consistent iconography
- **Development**: TypeScript for type safety
- **Build Tool**: Next.js with Webpack
- **Linting**: ESLint with Next.js configuration

## Getting Started

### Prerequisites
- Node.js 18 or later
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd wholesale-online-web
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

### Available Scripts

- `npm run dev` - Starts the development server
- `npm run build` - Creates an optimized production build
- `npm run start` - Starts the production server
- `npm run lint` - Runs ESLint for code quality checks

## Project Structure

```
src/
├── app/                     # Next.js App Router pages
│   ├── globals.css         # Global styles and Tailwind imports
│   ├── layout.tsx          # Root layout component
│   ├── page.tsx            # Homepage
│   └── products/
│       └── page.tsx        # Product catalog page
├── components/
│   ├── home/               # Homepage-specific components
│   │   ├── FeaturedCategories.tsx
│   │   ├── QuickStats.tsx
│   │   └── RecentOrders.tsx
│   ├── layout/             # Layout components
│   │   ├── Navbar.tsx      # Top navigation bar
│   │   └── Sidebar.tsx     # Collapsible sidebar navigation
│   ├── products/           # Product-related components
│   │   ├── ProductFilters.tsx  # Advanced filtering system
│   │   ├── ProductGrid.tsx     # Product display grid
│   │   └── ProductSort.tsx     # Sorting controls
│   └── search/
│       └── SearchBar.tsx   # Auto-suggest search component
```

## Key Features Implementation

### Navigation System
The navigation system consists of:
- **Top navbar** with logo, search, cart, and user account
- **Collapsible sidebar** for desktop with category navigation
- **Bottom navigation** for mobile devices
- **Hamburger menu** for mobile navigation overlay

### Search & Filtering
- **Real-time search** with auto-suggestions
- **Persistent filters** that remain visible during browsing
- **Category hierarchy** with main categories and subcategories
- **Price range filtering** with min/max inputs
- **Brand filtering** with product counts
- **Stock availability** toggle

### Responsive Design
- **Breakpoint system**:
  - Mobile: 320px - 767px
  - Tablet: 768px - 1023px
  - Desktop: 1024px+
- **Grid layouts** that adapt to screen size
- **Touch targets** minimum 44px for mobile usability
- **Readable typography** with appropriate line heights

### Performance Optimizations
- **Component lazy loading** for better initial page load
- **Image optimization** ready for Next.js Image component
- **Efficient state management** with React hooks
- **Optimized bundle** with Next.js automatic code splitting

## Customization

### Styling
The project uses Tailwind CSS with custom component classes defined in `globals.css`:
- `.btn-primary` - Primary button styling
- `.btn-secondary` - Secondary button styling
- `.card` - Card container styling
- `.input-field` - Form input styling

### Colors
Custom color palette defined in `tailwind.config.js`:
- **Primary**: Blue color scheme for main actions
- **Secondary**: Gray color scheme for secondary elements

### Adding New Features
1. Create components in the appropriate directory under `src/components/`
2. Add new pages in `src/app/` following Next.js App Router conventions
3. Update navigation components if new routes are added
4. Maintain responsive design principles

## Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing
1. Follow the existing code style and component structure
2. Ensure responsive design for all new components
3. Test on multiple screen sizes (320px, 768px, 1024px+)
4. Run linting before committing: `npm run lint`

## License
This project is proprietary software for wholesale distribution purposes.