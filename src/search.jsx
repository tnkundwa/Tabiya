import { useEffect, useState } from "react";
import occupationalGroups from "./dataset/occupation_groups"
import occupations from "./dataset/occupations"
import { useSearchStore } from "./store"

function Search (){
    const { setQuery, query, groupsToView, setGroupsToView } = useSearchStore();
    const [input, setInput] = useState("");
    const [selectedView, setSelectedView] = useState([])

    const occAndGroupArray = [...occupationalGroups,...occupations]
    
    const inputChange = (e) => setInput(e.target.value)
    const searchClick = () =>  {
        setQuery(`${input.split(' ').slice(-1)}`);
        setInput("")
    }
    const checkClick  =(e)=> {
        let name = e.target.name
        if(e.target.checked && !selectedView.includes(name)) setSelectedView([...selectedView, name])
        if(!e.target.checked && selectedView.includes(name)) setSelectedView([...selectedView].filter(a => a !== name))

    }
    const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault(); // Prevent form submission if inside a form
      searchClick();      // Call searchClick on Enter
    }
  };
    return (
        <div className="" >
            
            <div className=" block">
                <input list="search-list" className="w-60 bg-white p-2 border-1 border-gray-300 rounded-lg" onChange={inputChange} onKeyDown={handleKeyDown} placeholder="🔍 Search here" value={input}/>
                <datalist id="search-list" className="border-3 border-white">
                    {
                        [...occAndGroupArray].map(a =><option key={a.ID} value={a.OCCUPATIONTYPE?`${a.PREFERREDLABEL} ${a.CODE}`:`${a.PREFERREDLABEL} ${a.CODE}` }/>)
                    }
                </datalist>
                {/* <button type="submit" onClick={searchClick} className="w-20 h-10 rounded-2xl bg-blue-400">Search</button> */}
            </div>
            
        </div>
    )
}
export default Search