# PlantCare AI - Frontend

Modern, nature-inspired React frontend for AI-powered plant disease diagnosis.

## 🎨 Design Features

- **Nature-Inspired Theme**: Beautiful emerald, teal, and cyan gradient color palette
- **Glass Morphism Effects**: Modern frosted glass UI components
- **Smooth Animations**: Float animations, pulse effects, and transitions
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Interactive Components**: Drag-and-drop image upload, animated loading states
- **Tab-Based Results**: Organized diagnosis, treatment, and prevention sections

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ installed
- Backend server running on `http://localhost:8000`

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   Navigate to `http://localhost:5173`

## 📦 Tech Stack

- **React 19** - Modern React with hooks
- **Vite** - Lightning-fast build tool
- **Tailwind CSS 4** - Utility-first CSS framework
- **Custom CSS** - Glass morphism and animations

## 🎯 Key Components

### `Header.jsx`
- Sticky header with glass effect
- Responsive navigation
- Logo and branding

### `UploadSection.jsx`
- Drag-and-drop image upload
- File validation
- Image preview
- Feature highlights

### `LoadingAnimation.jsx`
- Animated loading state
- Progress indicators
- Smooth transitions

### `ResultSection.jsx`
- Disease diagnosis display
- Confidence level visualization
- Tabbed content (Diagnosis, Treatment, Prevention)
- Alternative diagnoses
- Formatted text rendering

### `Footer.jsx`
- Links and information
- Social media icons
- Credits

## 🎨 Color Palette

```css
Primary: Emerald (#10b981, #059669)
Secondary: Teal (#14b8a6, #0d9488)
Accent: Cyan (#06b6d4, #0891b2)
Background: Soft gradients of emerald/teal/cyan at 50 opacity
```

## 🔧 Configuration

### API Endpoint

Update the API endpoint in `src/App.jsx` if your backend runs on a different port:

```javascript
const response = await fetch('http://localhost:8000/api/diagnose', {
  method: 'POST',
  body: formData,
})
```

### CORS

Ensure your backend has CORS enabled for `http://localhost:5173` (or your frontend URL).

## 📱 Features

1. **Image Upload**
   - Drag and drop support
   - Click to browse
   - File type validation
   - Size limit (10MB)

2. **AI Analysis**
   - Real-time processing
   - Loading animations
   - Error handling

3. **Results Display**
   - Primary diagnosis with confidence
   - Alternative possibilities
   - Detailed information tabs
   - Treatment recommendations
   - Prevention strategies

4. **User Experience**
   - Smooth animations
   - Responsive design
   - Clear visual feedback
   - Easy navigation
   - Reset and analyze again

## 🏗️ Build for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

## 🎭 Screenshots

The app features:
- Beautiful gradient backgrounds with floating orbs
- Glass-morphism cards
- Smooth hover effects and transitions
- Professional typography
- Clear information hierarchy
- Intuitive user flow

## 📝 License

Part of the Plant Disease Classification System project.
