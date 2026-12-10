export default function PersonIcon({ className = '' }) {
    return (
        <svg
            className={className}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
        >
            <circle cx="12" cy="8" r="3.4" />
            <path d="M4.6 20.4c.9-3.5 3.9-5.6 7.4-5.6s6.5 2.1 7.4 5.6" />
        </svg>
    );
}
