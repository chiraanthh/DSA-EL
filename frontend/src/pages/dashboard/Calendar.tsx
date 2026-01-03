import { useAuthStore } from '../../store/useAuthStore';
import { ExternalLink } from 'lucide-react';

export default function Calendar() {
    const { user } = useAuthStore();

    // Construct Google Calendar Embed URL
    // We use the user's email to try and load their primary calendar
    // Note: This relies on the browser session being logged into Google.
    const calendarUrl = `https://calendar.google.com/calendar/embed?src=${encodeURIComponent(user?.email || '')}&ctz=USER_TIMEZONE`;

    return (
        <div className="h-[calc(100vh-8rem)] flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Calendar</h1>
                    <p className="text-gray-500 mt-1">View your synchronized Google Calendar events.</p>
                </div>
                <a
                    href="https://calendar.google.com"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                >
                    Open in Google Calendar <ExternalLink className="h-4 w-4" />
                </a>
            </div>

            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden relative">
                {user?.email ? (
                    <iframe
                        src={calendarUrl}
                        style={{ border: 0 }}
                        width="100%"
                        height="100%"
                        frameBorder="0"
                        scrolling="no"
                        title="Google Calendar"
                    ></iframe>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        Please log in to view calendar
                    </div>
                )}

                {/* Overlay hint if iframe refuses to load (common with cross-origin policies sometimes) */}
                <div className="absolute inset-0 -z-10 flex items-center justify-center text-gray-400 bg-gray-50">
                    Loading Calendar...
                </div>
            </div>
        </div>
    );
}
