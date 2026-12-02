export default function Loader({ fullScreen = false, text = "" }) {
  return (
    <div
      className={`flex flex-col items-center justify-center ${
        fullScreen
          ? "fixed inset-0 z-50 bg-white/85 backdrop-blur-sm"
          : "h-[70vh]"
      }`}
    >
      <div className="relative h-15 w-15">
        {/* Static track */}
        <div className="absolute inset-0 rounded-full border-[3px] border-gray-100" />

        {/* Animated progress ring */}
        <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-blue-900 border-r-orange-400 animate-[spin_1.5s_ease-in-out_infinite]" />

        {/* Logo */}
        <div className="absolute inset-0 flex items-center justify-center">
          <img
            src="/icon.png"
            alt="StayLuxe"
            className="h-6 w-6 object-contain"
          />
        </div>
      </div>

      {text && (
        <div className="mt-5 text-center">
          <p className="text-sm font-medium tracking-wide text-gray-600">
            {text}
          </p>

          {/* <div className="mt-2 flex justify-center gap-1">
            <span className="h-1 w-1 rounded-full bg-blue-900 animate-pulse" />
            <span className="h-1 w-1 rounded-full bg-blue-900 animate-pulse [animation-delay:150ms]" />
            <span className="h-1 w-1 rounded-full bg-orange-400 animate-pulse [animation-delay:300ms]" />
          </div> */}
        </div>
      )}
    </div>
  );
}