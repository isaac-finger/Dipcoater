export default function SetupScreen() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-slate-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-8 space-y-6">
        <div className="text-center">
          <div className="text-5xl mb-3">🔬</div>
          <h1 className="text-2xl font-bold text-gray-900">Dipcoater Lab Notebook</h1>
          <p className="text-gray-500 mt-1 text-sm">AI-powered experimental design assistant</p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
          <p className="font-semibold mb-2">API key not configured</p>
          <p>
            Create a <code className="bg-amber-100 px-1 rounded font-mono text-xs">.env</code> file
            in the <code className="bg-amber-100 px-1 rounded font-mono text-xs">lab-notebook/</code>{' '}
            directory with your Anthropic API key:
          </p>
        </div>

        <div className="bg-gray-900 rounded-lg p-4 font-mono text-sm text-green-400">
          <span className="text-gray-500"># lab-notebook/.env</span>
          <br />
          <span>VITE_ANTHROPIC_API_KEY=sk-ant-...</span>
        </div>

        <ol className="text-sm text-gray-600 space-y-2 list-decimal list-inside">
          <li>
            Get your API key from{' '}
            <span className="font-medium text-indigo-600">console.anthropic.com</span>
          </li>
          <li>
            Copy <code className="bg-gray-100 px-1 rounded font-mono text-xs">.env.example</code> to{' '}
            <code className="bg-gray-100 px-1 rounded font-mono text-xs">.env</code>
          </li>
          <li>Paste your key and restart the dev server</li>
        </ol>

        <div className="text-center text-xs text-gray-400">
          <code className="bg-gray-100 px-2 py-1 rounded">npm run dev</code>
        </div>
      </div>
    </div>
  );
}
