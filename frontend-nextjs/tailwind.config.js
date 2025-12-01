/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#0B6BFF',
                    light: '#4B8FFF',
                    dark: '#0A5CD9',
                },
                accent: {
                    DEFAULT: '#FF6B35',
                    light: '#FF8A5B',
                    dark: '#E65528',
                },
                dark: {
                    DEFAULT: '#0F1724',
                    light: '#1A2332',
                    lighter: '#2A3444',
                },
                light: {
                    DEFAULT: '#F8FAFC',
                    dark: '#E1E8ED',
                },
            },
            fontFamily: {
                satoshi: ['var(--font-satoshi)', 'sans-serif'],
                inter: ['var(--font-inter)', 'sans-serif'],
            },
            spacing: {
                '4.5': '1.125rem',
            },
            animation: {
                'fade-in': 'fadeIn 0.3s ease-out',
                'slide-up': 'slideUp 0.3s ease-out',
                'bounce-subtle': 'bounceSubtle 2s ease-in-out infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                bounceSubtle: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
            },
        },
    },
    plugins: [],
}
