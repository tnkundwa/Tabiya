import { Network } from 'lucide-react';
import Search from './search';
export function Header() {
  return (
    <header className="border-b px-6 py-4 flex justify-between">
      <div className="flex items-center gap-4 ">
        <Network className="h-8 w-8 " />
        <div>
          <h1 className="text-2xl font-medium">
            Network of Occupations and Skills
          </h1>
          <p className="text-sm mt-1">
            An interactive graph exploring how skills connect different careers
          </p>
        </div>
      </div>
        <div>
          <Search/>
        </div>  
        {/* <div className=""></div> */}
    </header>
  );
}