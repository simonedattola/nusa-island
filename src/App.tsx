import { Island } from './components/Island';

export default function App() {
  const demo = new URLSearchParams(window.location.search).has('demo');
  return (
    <div
      className={`w-full h-full flex items-start justify-center ${
        demo ? 'bg-[#1a1a1c] pt-6' : 'bg-transparent'
      }`}
    >
      <Island />
    </div>
  );
}
