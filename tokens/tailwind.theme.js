/** TechCoreLabs theme — merge into tailwind.config.js (theme.extend) */
module.exports = {
  theme: {
    extend: {
      colors: {
        tcl: {
          navy: '#0F2251', red: '#CE3824', mist: '#CACEDC', muted: '#4A5573',
          ground: '#F6F7FA', cloud: '#ECEEF4', line: '#E1E6EB',
          darkSurface: '#1A2E63', darkBorder: '#2C4180', darkMuted: '#C3C9DC', reversedMist: '#384870'
        }
      },
      fontFamily: { display: ['Outfit', 'Inter', 'sans-serif'], sans: ['Inter', 'system-ui', 'sans-serif'] },
      borderRadius: { card: '16px' },
      boxShadow: { card: '0 12px 32px rgba(11,27,43,.08)', float: '0 20px 50px rgba(11,27,43,.12)' },
      transitionTimingFunction: { out3: 'cubic-bezier(0.33,1,0.68,1)', inout3: 'cubic-bezier(0.65,0,0.35,1)' }
    }
  }
};
