import { Network } from 'lucide-react';
import Search from './search';
export function Header() {
  return (
    <header className="border-b px-6 flex justify-between items-center ">
      <div className="flex items-center gap-4 cursor-pointer">
        <img src="src/assets/connect.png" className='w-20' />
        <div>
          <h1 className="text-3xl text-[#2A746B] font-bold">
            Graph Navigator
          </h1>
          <p className="text-sm text-[#2A746B] mt-1">
            Where professionals meet professions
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