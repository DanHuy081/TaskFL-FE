import { useState } from "react";
import { Smartphone, Tablet, Monitor, RotateCw } from "lucide-react";

interface DeviceSize {
  name: string;
  width: number;
  height: number;
  icon: any;
}

const DEVICE_SIZES: DeviceSize[] = [
  { name: "iPhone SE", width: 375, height: 667, icon: Smartphone },
  { name: "iPhone 12 Pro", width: 390, height: 844, icon: Smartphone },
  { name: "iPad Mini", width: 768, height: 1024, icon: Tablet },
  { name: "iPad Pro", width: 1024, height: 1366, icon: Tablet },
  { name: "Desktop", width: 1920, height: 1080, icon: Monitor },
];

export function MobilePreview() {
  const [selectedDevice, setSelectedDevice] = useState<DeviceSize>(DEVICE_SIZES[1]);
  const [isLandscape, setIsLandscape] = useState(false);

  const getDeviceSize = () => {
    if (isLandscape) {
      return { width: selectedDevice.height, height: selectedDevice.width };
    }
    return { width: selectedDevice.width, height: selectedDevice.height };
  };

  const { width, height } = getDeviceSize();
  const scale = Math.min(
    (window.innerWidth - 100) / width,
    (window.innerHeight - 200) / height,
    1
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-blue-900 p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-white mb-2">📱 Mobile Preview Testing</h1>
              <p className="text-white/70 text-sm">
                Test responsive design across different devices
              </p>
            </div>

            {/* Device Selector */}
            <div className="flex items-center gap-3 flex-wrap">
              {DEVICE_SIZES.map((device) => {
                const Icon = device.icon;
                const isSelected = selectedDevice.name === device.name;
                return (
                  <button
                    key={device.name}
                    onClick={() => setSelectedDevice(device)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg border-2 transition-all ${
                      isSelected
                        ? "bg-white text-purple-600 border-white shadow-lg scale-105"
                        : "bg-white/10 text-white border-white/20 hover:bg-white/20"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm">{device.name}</span>
                  </button>
                );
              })}

              {/* Rotate Button */}
              <button
                onClick={() => setIsLandscape(!isLandscape)}
                className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-all shadow-lg"
              >
                <RotateCw className="w-4 h-4" />
                <span className="text-sm">
                  {isLandscape ? "Portrait" : "Landscape"}
                </span>
              </button>
            </div>
          </div>

          {/* Device Info */}
          <div className="mt-4 flex items-center gap-6 text-sm text-white/80">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
              <span>
                {width}x{height}px
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
              <span>Scale: {(scale * 100).toFixed(0)}%</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
              <span>
                Breakpoint:{" "}
                {width < 640
                  ? "Mobile"
                  : width < 768
                  ? "SM"
                  : width < 1024
                  ? "MD"
                  : width < 1280
                  ? "LG"
                  : "XL"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Device Frame */}
      <div className="flex items-center justify-center">
        <div
          className="bg-black rounded-[3rem] p-4 shadow-2xl relative"
          style={{
            width: `${width + 32}px`,
            height: `${height + 32}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top center",
          }}
        >
          {/* Notch (for iPhone) */}
          {selectedDevice.name.includes("iPhone") && !isLandscape && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-3xl z-50 shadow-lg" />
          )}

          {/* Screen */}
          <div
            className="bg-white rounded-[2.5rem] overflow-hidden relative"
            style={{ width: `${width}px`, height: `${height}px` }}
          >
            {/* Status Bar */}
            <div className="absolute top-0 left-0 right-0 h-12 bg-white z-40 flex items-center justify-between px-6">
              <span className="text-xs">9:41</span>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 border border-gray-400 rounded-sm" />
                <div className="w-6 h-3 border border-gray-400 rounded-sm relative">
                  <div className="absolute inset-1 bg-gray-400" />
                </div>
              </div>
            </div>

            {/* Content - Your App */}
            <iframe
              src="/test-permissions-mobile"
              className="w-full h-full border-0"
              title="Mobile Preview"
            />
          </div>

          {/* Home Indicator (iOS) */}
          {selectedDevice.name.includes("iPhone") && (
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/30 rounded-full" />
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="max-w-4xl mx-auto mt-8">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h3 className="text-white mb-4">📝 Testing Checklist</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h4 className="text-white/80 text-sm">Mobile (< 640px)</h4>
              <ul className="text-white/60 text-xs space-y-1">
                <li>✅ Bottom sheet slides from bottom</li>
                <li>✅ Drag handle visible</li>
                <li>✅ Groups collapsible</li>
                <li>✅ Large touch targets</li>
                <li>✅ Full-width buttons</li>
              </ul>
            </div>
            <div className="space-y-2">
              <h4 className="text-white/80 text-sm">Tablet (640px+)</h4>
              <ul className="text-white/60 text-xs space-y-1">
                <li>✅ Modal centered</li>
                <li>✅ Mixed layouts</li>
                <li>✅ Medium touch targets</li>
                <li>✅ Inline buttons</li>
                <li>✅ Hover states work</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
