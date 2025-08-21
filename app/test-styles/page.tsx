'use client';

export default function TestStyles() {
  return (
    <div className="min-h-screen p-8">
      <h1 className="text-4xl font-bold text-blue-600 mb-8">Tailwind CSS Test Page</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-red-500 text-white p-4 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold">Red Box</h2>
          <p>Testing bg-red-500</p>
        </div>
        
        <div className="bg-green-500 text-white p-4 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold">Green Box</h2>
          <p>Testing bg-green-500</p>
        </div>
        
        <div className="bg-blue-500 text-white p-4 rounded-lg shadow-lg">
          <h2 className="text-xl font-semibold">Blue Box</h2>
          <p>Testing bg-blue-500</p>
        </div>
      </div>
      
      <div className="bg-gray-100 p-6 rounded-xl border-2 border-gray-300">
        <h2 className="text-2xl font-bold mb-4">Tailwind Status</h2>
        <ul className="space-y-2">
          <li className="flex items-center">
            <span className="w-4 h-4 bg-green-500 rounded-full mr-2"></span>
            If you see colored boxes above, Tailwind is working
          </li>
          <li className="flex items-center">
            <span className="w-4 h-4 bg-yellow-500 rounded-full mr-2"></span>
            Check browser console for any CSS errors
          </li>
          <li className="flex items-center">
            <span className="w-4 h-4 bg-blue-500 rounded-full mr-2"></span>
            This uses standard Tailwind classes
          </li>
        </ul>
      </div>
      
      <div className="mt-8 p-4 bg-[#425586] text-white rounded">
        <p>Custom color test: bg-[#425586]</p>
      </div>
    </div>
  );
}